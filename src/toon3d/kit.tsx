// Toon-3D kit: real 3D worlds drawn in our flat illustrated style (cel shading with 3 tones, black ink outlines
// via inverted hulls, SVG-painted textures) + "paper" characters: the 2D illustrated Person rendered every
// frame onto a cut-out card that lives in the 3D scene, is lit by the scene lights and casts a real shadow.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {continueRender, delayRender} from 'remotion';
import {Look, Person, Pose} from '../real/Person';

export type V3 = [number, number, number];
export const INK3 = '#17110f';

// ---------------------------------------------------------------- materials
let GRAD: THREE.DataTexture | null = null;
const gradient = () => {
	if (GRAD) return GRAD;
	const d = new Uint8Array([120, 120, 120, 255, 190, 190, 190, 255, 255, 255, 255, 255]);
	GRAD = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
	GRAD.minFilter = GRAD.magFilter = THREE.NearestFilter;
	GRAD.needsUpdate = true;
	return GRAD;
};
const MATS = new Map<string, THREE.Material>();
export const toon = (color: string, map?: THREE.Texture | null, emissive = 0) => {
	const key = `${color}|${map?.uuid ?? ''}|${emissive}`;
	if (!MATS.has(key)) {
		const m = new THREE.MeshToonMaterial({color, gradientMap: gradient(), map: map ?? null});
		if (emissive) {
			m.emissive = new THREE.Color(color);
			m.emissiveIntensity = emissive;
			if (map) m.emissiveMap = map;
		}
		MATS.set(key, m);
	}
	return MATS.get(key)!;
};
export const glow = (color: string) => {
	const key = `glow|${color}`;
	if (!MATS.has(key)) MATS.set(key, new THREE.MeshBasicMaterial({color, toneMapped: false}));
	return MATS.get(key)!;
};
const HULL = new THREE.MeshBasicMaterial({color: INK3, side: THREE.BackSide});

// ---------------------------------------------------------------- primitives (all with ink outlines)
type Common = {pos?: V3; rot?: V3; color?: string; map?: THREE.Texture | null; ol?: number; emissive?: number; shadow?: boolean; children?: React.ReactNode};
/** Box geometry whose UVs are in world metres / tile, so a repeating texture keeps the same scale on every face. */
const tiledBox = (size: V3, tile: number) => {
	const g = new THREE.BoxGeometry(...size);
	const uv = g.attributes.uv as THREE.BufferAttribute;
	const dims: [number, number][] = [[size[2], size[1]], [size[2], size[1]], [size[0], size[2]], [size[0], size[2]], [size[0], size[1]], [size[0], size[1]]];
	for (let face = 0; face < 6; face++) for (let v = 0; v < 4; v++) {
		const i = face * 4 + v;
		uv.setXY(i, (uv.getX(i) * dims[face][0]) / tile, (uv.getY(i) * dims[face][1]) / tile);
	}
	uv.needsUpdate = true;
	return g;
};
export const TBox: React.FC<Common & {size: V3; tile?: number}> = ({pos = [0, 0, 0], rot = [0, 0, 0], size, color = '#ccc', map, ol = 0.02, emissive = 0, shadow = true, tile, children}) => (
	<group position={pos} rotation={rot}>
		<mesh castShadow={shadow} receiveShadow material={toon(color, map, emissive)} geometry={tile ? tiledBox(size, tile) : undefined}>
			{!tile && <boxGeometry args={size} />}
		</mesh>
		{ol > 0 && (
			<mesh material={HULL}>
				<boxGeometry args={[size[0] + ol * 2, size[1] + ol * 2, size[2] + ol * 2]} />
			</mesh>
		)}
		{children}
	</group>
);
export const TCyl: React.FC<Common & {r: number; h: number; r2?: number; seg?: number}> = ({pos = [0, 0, 0], rot = [0, 0, 0], r, r2, h, seg = 20, color = '#ccc', map, ol = 0.02, emissive = 0, shadow = true}) => (
	<group position={pos} rotation={rot}>
		<mesh castShadow={shadow} receiveShadow material={toon(color, map, emissive)}>
			<cylinderGeometry args={[r2 ?? r, r, h, seg]} />
		</mesh>
		{ol > 0 && (
			<mesh material={HULL}>
				<cylinderGeometry args={[(r2 ?? r) + ol, r + ol, h + ol * 2, seg]} />
			</mesh>
		)}
	</group>
);
export const TSphere: React.FC<Common & {r: number}> = ({pos = [0, 0, 0], r, color = '#ccc', ol = 0.02, emissive = 0}) => (
	<group position={pos}>
		<mesh castShadow receiveShadow material={toon(color, null, emissive)}>
			<sphereGeometry args={[r, 20, 14]} />
		</mesh>
		{ol > 0 && (
			<mesh material={HULL}>
				<sphereGeometry args={[r + ol, 20, 14]} />
			</mesh>
		)}
	</group>
);
/** Flat textured panel (pictures, screens, window views); facing +z. */
const ALPHA = new Map<string, THREE.Material>();
const alphaMat = (map: THREE.Texture) => {
	if (!ALPHA.has(map.uuid)) ALPHA.set(map.uuid, new THREE.MeshToonMaterial({map, gradientMap: gradient(), transparent: true, alphaTest: 0.05, depthWrite: false}));
	return ALPHA.get(map.uuid)!;
};
export const TPanel: React.FC<{pos?: V3; rot?: V3; w: number; h: number; map: THREE.Texture; basic?: boolean; ol?: number; alpha?: boolean}> = ({pos = [0, 0, 0], rot = [0, 0, 0], w, h, map, basic, ol = 0, alpha}) => (
	<group position={pos} rotation={rot}>
		<mesh receiveShadow material={alpha ? alphaMat(map) : basic ? new THREE.MeshBasicMaterial({map, toneMapped: false}) : toon('#ffffff', map)}>
			<planeGeometry args={[w, h]} />
		</mesh>
		{ol > 0 && (
			<mesh position={[0, 0, -0.005]} material={glow(INK3)}>
				<planeGeometry args={[w + ol * 2, h + ol * 2]} />
			</mesh>
		)}
	</group>
);

// ---------------------------------------------------------------- SVG → texture
const svgUrl = (node: React.ReactElement, w: number, h: number, vb: string) =>
	'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(renderToStaticMarkup(React.createElement('svg', {xmlns: 'http://www.w3.org/2000/svg', width: w, height: h, viewBox: vb}, node)));
const TEX = new Map<string, THREE.CanvasTexture>();
export const svgTexture = (key: string, node: React.ReactElement, w: number, h: number, vb = `0 0 ${w} ${h}`, repeat?: [number, number]) =>
	new Promise<THREE.CanvasTexture>((res) => {
		if (TEX.has(key)) return res(TEX.get(key)!);
		const c = document.createElement('canvas');
		c.width = w;
		c.height = h;
		const img = new Image();
		img.onload = () => {
			c.getContext('2d')!.drawImage(img, 0, 0, w, h);
			const t = new THREE.CanvasTexture(c);
			t.colorSpace = THREE.SRGBColorSpace;
			t.anisotropy = 8;
			if (repeat) {
				t.wrapS = t.wrapT = THREE.RepeatWrapping;
				t.repeat.set(repeat[0], repeat[1]);
			}
			TEX.set(key, t);
			res(t);
		};
		img.src = svgUrl(node, w, h, vb);
	});
/** Load a set of SVG textures before the ThreeCanvas mounts. Returns null until ready. */
export const useSvgTextures = <K extends string>(defs: Record<K, () => Promise<THREE.CanvasTexture>>) => {
	const [h] = React.useState(() => delayRender('svg textures'));
	const [tex, setTex] = React.useState<Record<K, THREE.CanvasTexture> | null>(null);
	React.useEffect(() => {
		const keys = Object.keys(defs) as K[];
		Promise.all(keys.map((k) => defs[k]())).then((ts) => {
			const o = {} as Record<K, THREE.CanvasTexture>;
			keys.forEach((k, i) => (o[k] = ts[i]));
			setTex(o);
			continueRender(h);
		});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [h]);
	return tex;
};

// ---------------------------------------------------------------- paper characters
const PW = 920, PH = 1240, VB = '-460 -1180 920 1240';
/**
 * A 2D illustrated character as a cut-out card in the 3D world. `h` = world height of a 1000-unit person.
 * The card half-turns toward the camera (follow < 1) so the cardboard edge shows a little as the camera moves.
 */
export const PaperActor: React.FC<{look: Look; p: Pose; f: number; pos: V3; h?: number; follow?: number; light?: number; rim?: string; holdL?: React.ReactNode; holdR?: React.ReactNode; front?: React.ReactNode; glowAmt?: number}> = ({look, p, f, pos, h = 1.8, follow = 0.75, light = -0.6, rim, holdL, holdR, front, glowAmt = 0.22}) => {
	const k = h / 1000;
	const canvas = useMemo(() => {
		const c = document.createElement('canvas');
		c.width = PW;
		c.height = PH;
		return c;
	}, []);
	const tex = useMemo(() => {
		const t = new THREE.CanvasTexture(canvas);
		t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = 8;
		return t;
	}, [canvas]);
	const mats = useMemo(() => {
		const face = new THREE.MeshToonMaterial({map: tex, gradientMap: gradient(), alphaTest: 0.5, side: THREE.DoubleSide, emissive: new THREE.Color('#ffffff'), emissiveMap: tex, emissiveIntensity: glowAmt});
		const edge = new THREE.MeshBasicMaterial({map: tex, color: INK3, alphaTest: 0.5, side: THREE.DoubleSide});
		const depth = new THREE.MeshDepthMaterial({depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5});
		return {face, edge, depth};
	}, [tex, glowAmt]);
	const advance = useThree((s) => s.advance);
	const markup = svgUrl(<Person look={look} p={{...p, x: 0, y: 0, s: 1, flip: 1}} f={f} light={light} rim={rim} holdL={holdL} holdR={holdR} front={front} shadow={false} />, PW, PH, VB);
	useLayoutEffect(() => {
		const hd = delayRender('paper actor');
		const img = new Image();
		img.onload = () => {
			const ctx = canvas.getContext('2d')!;
			ctx.clearRect(0, 0, PW, PH);
			ctx.drawImage(img, 0, 0, PW, PH);
			tex.needsUpdate = true;
			advance(performance.now());
			continueRender(hd);
		};
		img.src = markup;
	}, [markup, canvas, tex, advance]);
	const ref = useRef<THREE.Group>(null);
	useFrame(({camera}) => {
		if (!ref.current) return;
		const a = Math.atan2(camera.position.x - pos[0], camera.position.z - pos[2]);
		ref.current.rotation.y = a * follow;
	});
	const w = PW * k, hh = PH * k;
	const cy = (PH / 2 - 60) * k; // plane centre above the feet
	return (
		<group ref={ref} position={pos} scale={[p.s * p.flip, p.s, 1]}>
			<group position={[p.x * k, cy - p.y * k, 0]}>
				<mesh castShadow receiveShadow material={mats.face} customDepthMaterial={mats.depth}>
					<planeGeometry args={[w, hh]} />
				</mesh>
				{/* cardboard thickness: a dark copy just behind, a touch larger */}
				<mesh position={[0, 0, -0.018]} scale={[1.008, 1.006, 1]} material={mats.edge}>
					<planeGeometry args={[w, hh]} />
				</mesh>
			</group>
		</group>
	);
};

// ---------------------------------------------------------------- camera
export type CamKey = {p: V3; t: V3; fov?: number};
export const ToonCam: React.FC<{a: CamKey; b?: CamKey; u?: number; roll?: number}> = ({a, b, u = 0, roll = 0}) => {
	const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
	const B = b ?? a;
	const m = (x: V3, y: V3) => x.map((v, i) => v + (y[i] - v) * u) as V3;
	camera.position.set(...m(a.p, B.p));
	camera.fov = (a.fov ?? 40) + ((B.fov ?? 40) - (a.fov ?? 40)) * u;
	camera.near = 0.05;
	camera.far = 400;
	camera.up.set(Math.sin(roll), Math.cos(roll), 0);
	camera.lookAt(...m(a.t, B.t));
	camera.updateProjectionMatrix();
	return null;
};
/** Key light with a crisp shadow (toon look: hard-ish edges). */
export const KeyLight: React.FC<{pos: V3; target?: V3; color?: string; i?: number; size?: number}> = ({pos, target = [0, 0, 0], color = '#fff1d8', i = 1.6, size = 12}) => {
	const ref = useRef<THREE.DirectionalLight>(null);
	useLayoutEffect(() => {
		if (!ref.current) return;
		ref.current.target.position.set(...target);
		ref.current.target.updateMatrixWorld();
	});
	return (
		<directionalLight ref={ref} position={pos} color={color} intensity={i} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02} shadow-camera-left={-size} shadow-camera-right={size} shadow-camera-top={size} shadow-camera-bottom={-size} shadow-camera-near={0.5} shadow-camera-far={80} />
	);
};
