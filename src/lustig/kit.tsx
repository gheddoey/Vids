import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {onTwos} from '../anim';
import {BlockText} from '../BlockText';
import {lambert, px, speckle, tex64} from '../ps1/ps1';
import {B, Cyl} from '../ps1/sets';
import {PI, V3, rnd, useTex} from '../dbcooper/kit';

// Victor Lustig production kit: Paris 1925 → Chicago → Alcatraz. One design language: Belle-Époque
// wrought iron (puddled-iron brown, rivets), cream limestone, zinc-grey mansards, brass + gilt, bottle
// green and burgundy. Six rules: boxes + low cylinders, 64-px code-painted textures, flat shading.

export {PI, rnd, useTex};
export type {V3};

// ---------- 64-px textures ----------
export const LX = {
	cobble: () =>
		tex64((g) => {
			px(g, '#3a3632', 0, 0, 64, 64);
			const r = rnd(5);
			for (let y = 0; y < 64; y += 6)
				for (let x = (y / 6) % 2 ? -4 : 0; x < 64; x += 8) {
					const c = ['#6a6258', '#5a544c', '#7a7064', '#625a50'][Math.floor(r() * 4)];
					px(g, c, x + 1, y + 1, 6, 4);
					px(g, '#ffffff14', x + 1, y + 1, 6, 1);
				}
			speckle(g, 64, 64, ['#00000020'], 60, 3);
		}),
	stone: (c = '#d8ccb0') => () =>
		tex64((g) => {
			// Haussmann ashlar: cream limestone courses with soot at the bottom of each block
			px(g, c, 0, 0, 64, 64);
			for (let y = 0; y < 64; y += 8) {
				px(g, '#00000022', 0, y, 64, 1);
				for (let x = (y / 8) % 2 ? 8 : 0; x < 64; x += 16) px(g, '#00000018', x, y, 1, 8);
				px(g, '#00000010', 0, y + 6, 64, 2);
			}
			speckle(g, 64, 64, ['#00000012', '#ffffff16', '#8a7a5a22'], 160, 11);
		}),
	zinc: () =>
		tex64((g) => {
			px(g, '#6a7078', 0, 0, 64, 64);
			for (let x = 0; x < 64; x += 6) (px(g, '#8a9098', x, 0, 1, 64), px(g, '#4a5058', x + 3, 0, 1, 64));
			speckle(g, 64, 64, ['#00000018', '#a8b0b822'], 80, 4);
		}),
	iron: (c = '#7a5638') => () =>
		tex64((g) => {
			// puddled iron: painted brown, rust blooms, rivet rows
			px(g, c, 0, 0, 64, 64);
			speckle(g, 64, 64, ['#8a4a22', '#5a3a26', '#a8683a55', '#00000020'], 220, 7);
			for (let y = 4; y < 64; y += 10) for (let x = 2; x < 64; x += 5) (px(g, '#00000040', x, y, 2, 2), px(g, '#ffffff22', x, y, 1, 1));
		}),
	rust: () =>
		tex64((g) => {
			px(g, '#7a4a2a', 0, 0, 64, 64);
			speckle(g, 64, 64, ['#a8582a', '#5a2e1a', '#c8783a', '#3a2216', '#8a6a4a'], 520, 19);
			for (let i = 0; i < 9; i++) px(g, '#b89a7a', (i * 23) % 60, (i * 37) % 60, 5, 3); // flaking paint
			for (let y = 6; y < 64; y += 14) for (let x = 3; x < 64; x += 6) (px(g, '#2a1a10', x, y, 2, 2), px(g, '#c8884a', x, y, 1, 1));
		}),
	parquet: (c = '#8a5a32') => () =>
		tex64((g) => {
			for (let y = 0; y < 64; y += 8)
				for (let x = 0; x < 64; x += 16) {
					const v = (x / 16 + y / 8) % 2;
					if (v) for (let k = 0; k < 4; k++) px(g, k % 2 ? c : '#7a4e2a', x, y + k * 2, 16, 2);
					else for (let k = 0; k < 4; k++) px(g, k % 2 ? c : '#9a6a3a', x + k * 4, y, 4, 8);
				}
			speckle(g, 64, 64, ['#00000016', '#ffffff10'], 90, 5);
		}),
	gilt: () =>
		tex64((g) => {
			// cream boiserie with gilt moulding panels
			px(g, '#e8dcc0', 0, 0, 64, 64);
			px(g, '#c8a24a', 6, 6, 52, 2);
			px(g, '#c8a24a', 6, 56, 52, 2);
			px(g, '#c8a24a', 6, 6, 2, 52);
			px(g, '#c8a24a', 56, 6, 2, 52);
			px(g, '#f2e8d0', 10, 10, 44, 44);
			px(g, '#d8b864', 28, 4, 8, 4);
			speckle(g, 64, 64, ['#00000010'], 40, 3);
		}),
	damask: (a = '#6a2a3a', b = '#7e3646') => () =>
		tex64((g) => {
			px(g, a, 0, 0, 64, 64);
			for (let y = 0; y < 64; y += 16)
				for (let x = (y / 16) % 2 ? 8 : 0; x < 64; x += 16) (px(g, b, x + 5, y + 2, 6, 12), px(g, b, x + 2, y + 5, 12, 6), px(g, '#c8a24a55', x + 7, y + 7, 2, 2));
			speckle(g, 64, 64, ['#00000018'], 60, 2);
		}),
	brick: () =>
		tex64((g) => {
			px(g, '#4a3a32', 0, 0, 64, 64);
			const r = rnd(8);
			for (let y = 0; y < 64; y += 6) for (let x = (y / 6) % 2 ? -6 : 0; x < 64; x += 12) px(g, ['#7a3a26', '#6a3222', '#8a4a32', '#5a2e20'][Math.floor(r() * 4)], x + 1, y + 1, 10, 4);
			speckle(g, 64, 64, ['#00000022', '#2a1a1440'], 120, 6);
		}),
	panelDark: () =>
		tex64((g) => {
			// Chicago office: dark walnut panels
			px(g, '#3a2418', 0, 0, 64, 64);
			for (let x = 0; x < 64; x += 32) (px(g, '#2a1810', x, 0, 2, 64), px(g, '#4a3020', x + 4, 4, 24, 56));
			for (let y = 0; y < 64; y += 3) px(g, '#00000012', 0, y, 64, 1);
		}),
	poster: (c: string) => () =>
		tex64((g) => {
			// generic period posters for the Morris column (no real brands)
			px(g, '#e8dcc0', 0, 0, 64, 64);
			px(g, c, 2, 2, 28, 40);
			px(g, '#1a1a1a', 4, 44, 24, 3);
			px(g, '#1a1a1a', 4, 49, 18, 2);
			px(g, '#c8302a', 34, 2, 28, 22);
			px(g, '#f2e8c8', 38, 6, 20, 4);
			px(g, '#2a4a6a', 34, 28, 28, 34);
			px(g, '#e8c84a', 40, 34, 16, 16);
			speckle(g, 64, 64, ['#00000016', '#ffffff14'], 80, 9);
		}),
	stripe: (a = '#2a5a3a', b = '#e8e0c8') => () => tex64((g) => {
		for (let x = 0; x < 64; x += 8) (px(g, a, x, 0, 4, 64), px(g, b, x + 4, 0, 4, 64));
		speckle(g, 64, 64, ['#00000014'], 40, 2);
	}),
	cell: () => tex64((g) => (px(g, '#8a8e86', 0, 0, 64, 64), speckle(g, 64, 64, ['#7a7e76', '#9a9e96', '#00000018'], 300, 3), px(g, '#6a6e66', 0, 40, 64, 24))),
	paper: () =>
		tex64((g) => {
			px(g, '#efe6cc', 0, 0, 64, 64);
			for (let y = 10; y < 60; y += 4) px(g, '#6a6458', 6, y, 40 + ((y * 7) % 12), 1);
			px(g, '#8a2a2a', 44, 6, 14, 10);
			speckle(g, 64, 64, ['#00000010'], 40, 3);
		}),
	rock: () => tex64((g) => (px(g, '#5a5650', 0, 0, 64, 64), speckle(g, 64, 64, ['#4a4640', '#6a665e', '#3a3832', '#7a7468', '#5a6a4a'], 600, 23))),
};

// ---------- instanced iron beams (the tower's lattice) ----------
type Beam = [V3, V3, number, number?]; // from, to, thickness, colour index
const BEAM_COLS = ['#6e4c32', '#7e5838', '#5e3e28', '#8a5a32'];
export const Beams: React.FC<{beams: Beam[]; glow?: number}> = ({beams}) => {
	const ref = useRef<THREE.InstancedMesh>(null);
	const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
	const mat = useMemo(() => lambert({color: '#ffffff'}), []);
	useLayoutEffect(() => {
		const m = new THREE.Matrix4();
		const q = new THREE.Quaternion();
		const up = new THREE.Vector3(0, 1, 0);
		const c = new THREE.Color();
		beams.forEach(([a, b, t, ci], i) => {
			const A = new THREE.Vector3(...a);
			const Bv = new THREE.Vector3(...b);
			const dir = Bv.clone().sub(A);
			const len = dir.length();
			q.setFromUnitVectors(up, dir.normalize());
			m.compose(A.clone().add(Bv).multiplyScalar(0.5), q, new THREE.Vector3(t, len, t));
			ref.current!.setMatrixAt(i, m);
			ref.current!.setColorAt(i, c.set(BEAM_COLS[(ci ?? i) % BEAM_COLS.length]));
		});
		ref.current!.instanceMatrix.needsUpdate = true;
		if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
	}, [beams]);
	return <instancedMesh ref={ref} args={[geo, mat, beams.length]} castShadow receiveShadow frustumCulled={false} />;
};

// ---------- the Eiffel Tower (original blocky interpretation, 100 units tall) ----------
// Profile: half-width w(y) narrows exponentially; four separate lattice legs below the 2nd platform,
// one lattice shaft above; decorative arches between the legs; three platforms; lit at dusk.
const W = (y: number) => 31 * Math.exp(-y / 26) + 1.6;
const towerBeams = (() => {
	const out: Beam[] = [];
	const ring = (pts: V3[], t: number, ci = 0) => pts.forEach((p, i) => out.push([p, pts[(i + 1) % 4], t, ci]));
	const box = (cx: number, cz: number, h: number, y: number): V3[] => [
		[cx - h, y, cz - h],
		[cx + h, y, cz - h],
		[cx + h, y, cz + h],
		[cx - h, y, cz + h],
	];
	// legs: y 0 → 38
	const levels = [0, 4, 8, 12, 16, 19, 23, 27, 31, 35, 38];
	for (const sx of [-1, 1])
		for (const sz of [-1, 1]) {
			const leg = (y: number) => {
				const w = W(y);
				const lw = w * (0.34 + 0.16 * Math.min(1, y / 38)) ;
				const c = w - lw;
				return box(sx * c, sz * c, lw, y);
			};
			for (let i = 0; i < levels.length - 1; i++) {
				const a = leg(levels[i]);
				const b = leg(levels[i + 1]);
				for (let k = 0; k < 4; k++) out.push([a[k], b[k], 0.9, 0]); // corner posts
				ring(b, 0.45, 2);
				for (let k = 0; k < 4; k++) (out.push([a[k], b[(k + 1) % 4], 0.3, 1]), out.push([a[(k + 1) % 4], b[k], 0.3, 1])); // X-bracing
			}
		}
	// shaft: y 38 → 92
	const sh = [38, 44, 50, 56, 62, 68, 74, 80, 86, 92];
	for (let i = 0; i < sh.length - 1; i++) {
		const a = box(0, 0, W(sh[i]) * 0.62, sh[i]);
		const b = box(0, 0, W(sh[i + 1]) * 0.62, sh[i + 1]);
		for (let k = 0; k < 4; k++) out.push([a[k], b[k], 0.75, 0]);
		ring(b, 0.35, 2);
		for (let k = 0; k < 4; k++) (out.push([a[k], b[(k + 1) % 4], 0.22, 1]), out.push([a[(k + 1) % 4], b[k], 0.22, 1]));
	}
	// arches between the legs (one per side), 12 segments each, plus spandrel lattice
	for (let side = 0; side < 4; side++) {
		const arc: V3[] = [];
		for (let k = 0; k <= 12; k++) {
			const a = (k / 12) * PI;
			const x = -Math.cos(a) * 17.5;
			const y = 5 + Math.sin(a) * 12;
			const z = W(y) - 0.5;
			arc.push(side === 0 ? [x, y, z] : side === 1 ? [x, y, -z] : side === 2 ? [z, y, x] : [-z, y, x]);
		}
		for (let k = 0; k < 12; k++) out.push([arc[k], arc[k + 1], 0.7, 3]);
		for (let k = 1; k < 12; k += 2) {
			const top: V3 = [arc[k][0], 19, arc[k][2]];
			out.push([arc[k], top, 0.18, 1]);
		}
	}
	return out;
})();

export const EiffelTower: React.FC<{pos?: V3; s?: number; lit?: number; rustLeg?: boolean}> = ({pos = [0, 0, 0], s = 1, lit = 1}) => {
	const deck = useTex(LX.iron('#6a4a30'), 4, 1);
	return (
		<group position={pos} scale={s}>
			<Beams beams={towerBeams} />
			{/* 1st platform: deep deck with arcaded frieze and corner pavilions */}
			<mesh material={deck} position={[0, 20, 0]} castShadow receiveShadow>
				<boxGeometry args={[W(20) * 2 + 1.5, 2.6, W(20) * 2 + 1.5]} />
			</mesh>
			{[0, 1, 2, 3].map((k) => (
				<group key={k} rotation={[0, (k * PI) / 2, 0]}>
					{Array.from({length: 9}, (_, i) => (
						<B key={i} size={[1.6, 1.6, 0.3]} pos={[-W(20) + 2 + i * ((W(20) * 2 - 4) / 8), 19.6, W(20) + 0.95]} color="#4a3020" shadow={false} />
					))}
					<B size={[W(20) * 2 + 2, 0.5, 0.6]} pos={[0, 21.5, W(20) + 0.8]} color="#8a6440" shadow={false} />
					<B size={[3.2, 3.4, 3.2]} pos={[W(20) - 0.6, 23.4, W(20) - 0.6]} color="#7a5a3e" />
					<B size={[3.6, 0.5, 3.6]} pos={[W(20) - 0.6, 25.3, W(20) - 0.6]} color="#4a3a2e" />
				</group>
			))}
			{/* 2nd platform */}
			<B size={[W(39) * 2 + 1.2, 1.8, W(39) * 2 + 1.2]} pos={[0, 39, 0]} color="#6a4a30" />
			<B size={[W(39) * 2 + 1.6, 0.4, W(39) * 2 + 1.6]} pos={[0, 40.1, 0]} color="#8a6440" shadow={false} />
			<B size={[W(39) * 1.2, 2.4, W(39) * 1.2]} pos={[0, 41.3, 0]} color="#7a5a3e" />
			{/* 3rd platform cabin, cupola, lantern and mast */}
			<B size={[7, 1.2, 7]} pos={[0, 92.4, 0]} color="#6a4a30" />
			<B size={[5, 3, 5]} pos={[0, 94.5, 0]} color="#7a5a3e" />
			<B size={[5.6, 0.4, 5.6]} pos={[0, 96.2, 0]} color="#4a3a2e" />
			<B size={[3, 1.6, 3]} pos={[0, 97.2, 0]} color="#6a4a30" />
			<B size={[1.6, 1.2, 1.6]} pos={[0, 98.6, 0]} color="#ffd890" glow={2.5 * lit} shadow={false} />
			<Cyl r={0.25} h={8} seg={6} pos={[0, 103, 0]} color="#5a4030" />
			{/* platform light strings (warm bulbs, dusk) */}
			{lit > 0
				? [20.9, 40.3].map((y, j) =>
						[0, 1, 2, 3].map((k) =>
							Array.from({length: 7}, (_, i) => {
								const w = W(y) + (j ? 0.9 : 1.1);
								const t = -w + 1 + (i * (w * 2 - 2)) / 6;
								const p: V3 = k === 0 ? [t, y, w] : k === 1 ? [t, y, -w] : k === 2 ? [w, y, t] : [-w, y, t];
								return <B key={`${j}${k}${i}`} size={[0.5, 0.5, 0.5]} pos={p} color="#ffcf7a" glow={4 * lit} shadow={false} />;
							}),
						),
					)
				: null}
			{lit > 0 ? <pointLight position={[0, 22, 0]} color="#ffc070" intensity={260 * lit} distance={70} decay={1.4} /> : null}
		</group>
	);
};

// ---------- the SOLD tag (3D, swinging off a cord) ----------
export const SoldTag: React.FC<{s?: number; swing?: number; text?: string}> = ({s = 1, swing = 0, text = 'SOLD'}) => (
	<group scale={s} rotation={[0, 0, swing]}>
		<B size={[0.12, 4, 0.12]} pos={[0, 2, 0]} color="#e8dcb8" shadow={false} />
		<group position={[0, -1.6, 0]}>
			{/* card tag: cream board with a punched brass eyelet and a red border */}
			<B size={[7.4, 3.4, 0.3]} color="#f2e8cc" />
			<B size={[7.8, 3.8, 0.24]} color="#b8281e" />
			<Cyl r={0.36} h={0.36} seg={8} pos={[0, 1.2, 0.05]} rot={[PI / 2, 0, 0]} color="#c8a23a" />
			<BlockText text={text} size={1.5} depth={0.3} color="#b8281e" side="#6a1410" position={[0, -0.7, 0.18]} />
		</group>
	</group>
);

// ---------- Paris street furniture ----------
// Haussmann block: 2-storey shopfront base, 4 stone floors, wrought-iron balconies on 2nd and 5th,
// zinc mansard with dormers, chimney stacks. Original generic design, no real signage.
export const Haussmann: React.FC<{pos: V3; rot?: number; w?: number; seed?: number; night?: number; shop?: string; awning?: string}> = ({pos, rot = 0, w = 16, seed = 1, night = 0, shop = '#2a4a3a', awning = '#8a2a2a'}) => {
	const stone = useTex(LX.stone(seed % 2 ? '#d8ccb0' : '#e0d4b8'), w / 8, 3);
	const zinc = useTex(LX.zinc, w / 6, 1);
	const aw = useTex(LX.stripe(awning, '#e8e0c8'), w / 6, 1);
	const r = rnd(seed * 31);
	const cols = Math.max(3, Math.floor(w / 3.2));
	const lit = Array.from({length: cols * 4}, () => r() < 0.45);
	return (
		<group position={pos} rotation={[0, rot, 0]}>
			<mesh material={stone} position={[0, 12, -4]} castShadow receiveShadow>
				<boxGeometry args={[w, 24, 8]} />
			</mesh>
			{/* shopfront: dark painted wood, big panes, awning */}
			<B size={[w - 0.6, 4.4, 0.4]} pos={[0, 2.4, 0.1]} color={shop} />
			{Array.from({length: Math.floor(w / 4)}, (_, i) => (
				<B key={i} size={[2.8, 3, 0.1]} pos={[-w / 2 + 2.2 + i * 4, 2.6, 0.35]} color={night ? '#ffd890' : '#2a3a44'} glow={night ? 1.4 : 0} shadow={false} />
			))}
			<mesh material={aw} position={[0, 5.0, 1.2]} rotation={[0.45, 0, 0]} castShadow>
				<boxGeometry args={[w - 1, 0.15, 3]} />
			</mesh>
			{/* windows with stone surrounds and shutters */}
			{Array.from({length: 4}, (_, fl) =>
				Array.from({length: cols}, (_, c) => {
					const x = -w / 2 + (c + 0.5) * (w / cols);
					const y = 8 + fl * 4;
					return (
						<group key={`${fl}${c}`} position={[x, y, 0.05]}>
							<B size={[1.7, 2.8, 0.12]} color="#c8bca0" shadow={false} />
							<B size={[1.3, 2.4, 0.14]} color={night && lit[fl * cols + c] ? '#ffcf86' : '#26303a'} glow={night && lit[fl * cols + c] ? 1.2 : 0} shadow={false} />
							<B size={[0.1, 2.4, 0.18]} color="#c8bca0" shadow={false} />
							<B size={[1.9, 0.3, 0.3]} pos={[0, 1.55, 0.08]} color="#d8ccb0" shadow={false} />
						</group>
					);
				}),
			)}
			{/* continuous wrought-iron balconies on the 2nd and 5th floors */}
			{[6.4, 18.4].map((y) => (
				<group key={y}>
					<B size={[w - 0.4, 0.25, 1.1]} pos={[0, y, 0.55]} color="#c8bca0" />
					<B size={[w - 0.4, 0.12, 0.08]} pos={[0, y + 1.0, 1.05]} color="#1a1a1c" shadow={false} />
					{Array.from({length: Math.floor(w * 1.5)}, (_, i) => (
						<B key={i} size={[0.06, 0.9, 0.06]} pos={[-w / 2 + 0.4 + i * 0.66, y + 0.55, 1.05]} color="#1a1a1c" shadow={false} />
					))}
				</group>
			))}
			{/* mansard roof with dormers and chimney stacks */}
			<mesh material={zinc} position={[0, 26, -4.6]} rotation={[0.35, 0, 0]} castShadow>
				<boxGeometry args={[w, 4.6, 7]} />
			</mesh>
			{Array.from({length: Math.max(2, Math.floor(w / 5))}, (_, i) => (
				<group key={i} position={[-w / 2 + 2.5 + i * 5, 26.2, -1.4]}>
					<B size={[1.6, 2.2, 1.2]} color="#e0d4b8" />
					<B size={[1.0, 1.4, 0.1]} pos={[0, -0.1, 0.62]} color={night ? '#ffcf86' : '#26303a'} glow={night ? 1 : 0} shadow={false} />
					<B size={[1.9, 0.4, 1.4]} pos={[0, 1.2, 0]} rot={[0.2, 0, 0]} color="#5a6068" />
				</group>
			))}
			{[-w / 2 + 2, w / 2 - 3].map((x, i) => (
				<group key={i} position={[x, 29.4, -5]}>
					<B size={[2.2, 2.6, 1.2]} color="#b89a7a" />
					{[-0.6, 0, 0.6].map((cx) => (
						<Cyl key={cx} r={0.18} h={0.6} seg={6} pos={[cx, 1.6, 0]} color="#a85a3a" />
					))}
				</group>
			))}
		</group>
	);
};

// Paris "candelabra" street lamp: fluted cast-iron post, crossbar, lantern
export const ParisLamp: React.FC<{pos: V3; on?: number}> = ({pos, on = 1}) => (
	<group position={pos}>
		<B size={[1, 0.6, 1]} pos={[0, 0.3, 0]} color="#1e2a26" />
		<Cyl r={0.32} r2={0.42} h={1.6} seg={8} pos={[0, 1.4, 0]} color="#22302a" />
		<Cyl r={0.16} r2={0.22} h={5} seg={6} pos={[0, 4.6, 0]} color="#22302a" />
		<B size={[1.4, 0.12, 0.12]} pos={[0, 6.3, 0]} color="#22302a" />
		<B size={[0.8, 0.2, 0.8]} pos={[0, 7.1, 0]} color="#22302a" />
		<B size={[0.62, 1.0, 0.62]} pos={[0, 7.7, 0]} color="#ffe0a0" glow={3.2 * on} shadow={false} />
		<B size={[0.9, 0.3, 0.9]} pos={[0, 8.35, 0]} rot={[0, PI / 4, 0]} color="#22302a" />
		<Cyl r={0.08} h={0.6} seg={6} pos={[0, 8.7, 0]} color="#22302a" />
		{on ? <pointLight position={[0, 7.4, 0]} color="#ffc878" intensity={22 * on} distance={18} decay={1.6} /> : null}
	</group>
);

// Plane tree: mottled trunk, three stacked canopy clusters
export const PlaneTree: React.FC<{pos: V3; s?: number; c?: string; f?: number}> = ({pos, s = 1, c = '#4a6a2a', f = 0}) => {
	const sw = Math.sin(onTwos(f) * 0.03 + pos[0]) * 0.04;
	return (
		<group position={pos} scale={s}>
			<B size={[0.9, 7, 0.9]} pos={[0, 3.5, 0]} color="#8a8268" />
			<B size={[0.5, 2.4, 0.5]} pos={[0.6, 6.4, 0]} rot={[0, 0, -0.5]} color="#7a7258" />
			<group rotation={[0, 0, sw]}>
				<B size={[5.6, 3.4, 5.2]} pos={[0, 8.6, 0]} color={c} />
				<B size={[4.2, 2.8, 4.4]} pos={[1.4, 10.4, 0.6]} rot={[0, 0.5, 0]} color="#5a7a32" />
				<B size={[3.6, 2.4, 3.6]} pos={[-1.2, 10.8, -0.6]} rot={[0, 0.3, 0]} color="#3e5a26" />
			</group>
		</group>
	);
};

// Morris column: green cast-iron advertising column with posters and a dome
export const MorrisColumn: React.FC<{pos: V3}> = ({pos}) => {
	const pa = useTex(LX.poster('#2a6a4a'), 3, 1);
	return (
		<group position={pos}>
			<Cyl r={1.4} h={0.6} seg={10} pos={[0, 0.3, 0]} color="#1e3a2a" />
			<mesh material={pa} position={[0, 3.6, 0]} castShadow>
				<cylinderGeometry args={[1.2, 1.2, 6, 10]} />
			</mesh>
			<Cyl r={1.45} h={0.4} seg={10} pos={[0, 6.8, 0]} color="#1e3a2a" />
			<Cyl r={0.5} r2={1.3} h={1.4} seg={10} pos={[0, 7.7, 0]} color="#2a4a36" />
			<Cyl r={0.12} h={1} seg={6} pos={[0, 8.8, 0]} color="#c8a23a" />
		</group>
	);
};

// Bistro table + bentwood chairs
export const BistroTable: React.FC<{pos: V3; rot?: number; chairs?: number}> = ({pos, rot = 0, chairs = 2}) => (
	<group position={pos} rotation={[0, rot, 0]}>
		<Cyl r={0.9} h={0.1} seg={10} pos={[0, 2.4, 0]} color="#d8d0c0" />
		<Cyl r={0.08} h={2.3} seg={6} pos={[0, 1.2, 0]} color="#2a2a2a" />
		<B size={[1.2, 0.08, 0.2]} pos={[0, 0.05, 0]} color="#2a2a2a" />
		<B size={[0.2, 0.08, 1.2]} pos={[0, 0.05, 0]} color="#2a2a2a" />
		{Array.from({length: chairs}, (_, i) => (
			<group key={i} rotation={[0, (i * 2 * PI) / chairs, 0]}>
				<group position={[0, 0, 1.7]}>
					<Cyl r={0.55} h={0.12} seg={8} pos={[0, 1.6, 0]} color="#8a5a32" />
					{[[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]].map(([x, z], k) => (
						<B key={k} size={[0.08, 1.6, 0.08]} pos={[x, 0.8, z]} color="#4a2e1a" />
					))}
					<B size={[0.9, 1.4, 0.08]} pos={[0, 2.4, 0.45]} color="#4a2e1a" />
					<B size={[0.7, 0.1, 0.1]} pos={[0, 2.6, 0.48]} color="#6a4428" />
				</group>
			</group>
		))}
	</group>
);

// 1920s town car: long bonnet, upright radiator, running boards, spoked wheels, spare
export const TownCar: React.FC<{pos: V3; rot?: number; c?: string; lights?: number}> = ({pos, rot = 0, c = '#1e2a3a', lights = 0}) => (
	<group position={pos} rotation={[0, rot, 0]}>
		<B size={[3.2, 1.4, 9]} pos={[0, 1.5, 0]} color={c} />
		<B size={[2.9, 1.6, 4.2]} pos={[0, 3.0, -1.2]} color={c} />
		<B size={[3.0, 0.15, 4.4]} pos={[0, 3.85, -1.2]} color="#141414" />
		{[-1, 1].map((sx) => (
			<group key={sx}>
				<B size={[0.06, 1.0, 1.6]} pos={[sx * 1.46, 3.0, -0.2]} color="#7a9ab0" shadow={false} />
				<B size={[0.06, 1.0, 1.6]} pos={[sx * 1.46, 3.0, -2.2]} color="#7a9ab0" shadow={false} />
				<B size={[0.7, 0.12, 6]} pos={[sx * 1.85, 0.75, 0]} color="#141414" />
				<B size={[0.8, 0.9, 2.2]} pos={[sx * 1.7, 1.2, 3.1]} rot={[0.3, 0, 0]} color={c} />
				<B size={[0.8, 0.9, 2.2]} pos={[sx * 1.7, 1.2, -3.2]} rot={[-0.3, 0, 0]} color={c} />
			</group>
		))}
		<B size={[2.2, 1.8, 0.3]} pos={[0, 1.9, 4.6]} color="#c8ccd0" />
		<B size={[1.8, 1.4, 0.1]} pos={[0, 1.9, 4.78]} color="#2a2a2a" />
		{[-0.9, 0.9].map((x) => (
			<group key={x}>
				<Cyl r={0.35} h={0.3} seg={8} pos={[x, 2.6, 4.7]} rot={[PI / 2, 0, 0]} color="#c8ccd0" />
				<B size={[0.4, 0.4, 0.05]} pos={[x, 2.6, 4.88]} color="#fff0c0" glow={lights ? 5 : 0.3} shadow={false} />
			</group>
		))}
		{[[-1.6, 3], [1.6, 3], [-1.6, -3], [1.6, -3]].map(([x, z], i) => (
			<group key={i} position={[x, 1.0, z]} rotation={[0, 0, PI / 2]}>
				<Cyl r={1.0} h={0.4} seg={10} color="#141414" />
				<Cyl r={0.7} h={0.44} seg={10} color="#c8b88a" />
				<Cyl r={0.2} h={0.5} seg={6} color="#3a3a3a" />
			</group>
		))}
		<group position={[0, 1.8, -4.9]} rotation={[PI / 2, 0, 0]}>
			<Cyl r={0.9} h={0.35} seg={10} color="#141414" />
		</group>
	</group>
);

// Antique props
export const Envelope: React.FC<{seal?: boolean; s?: number}> = ({seal = true, s = 1}) => (
	<group scale={s}>
		<B size={[1.6, 0.04, 1.0]} color="#efe6cc" shadow={false} />
		<B size={[1.1, 0.05, 0.5]} pos={[0, 0.01, -0.18]} rot={[0, 0, 0]} color="#e2d8bc" shadow={false} />
		{seal ? <Cyl r={0.15} h={0.06} seg={8} pos={[0, 0.04, 0.05]} color="#9a1e1a" /> : null}
	</group>
);
export const CashStack: React.FC<{n?: number; c?: string; c2?: string; band?: string}> = ({n = 6, c = '#5a7a4a', c2 = '#6a8a5a', band = '#e8dcb8'}) => (
	<group>
		{Array.from({length: n}, (_, i) => (
			<B key={i} size={[1.2, 0.08, 0.55]} pos={[Math.sin(i * 2.1) * 0.03, 0.04 + i * 0.085, Math.cos(i * 1.3) * 0.03]} color={i % 2 ? c : c2} shadow={false} />
		))}
		<B size={[0.22, n * 0.085 + 0.02, 0.58]} pos={[0, (n * 0.085) / 2, 0]} color={band} shadow={false} />
	</group>
);
export const Francs: React.FC<{n?: number}> = ({n = 6}) => <CashStack n={n} c="#34466a" c2="#4a3a6a" band="#c8b890" />;
export const Suitcase: React.FC<{open?: number; c?: string}> = ({open = 0, c = '#6a3a22'}) => (
	<group>
		<B size={[3, 1.0, 2]} pos={[0, 0.5, 0]} color={c} />
		<B size={[3.08, 0.12, 2.08]} pos={[0, 0.95, 0]} color="#c8a23a" />
		{[-1, 1].map((x) => (
			<B key={x} size={[0.3, 1.04, 2.04]} pos={[x * 1.0, 0.5, 0]} color="#3a2214" />
		))}
		<group position={[0, 1.0, -1]} rotation={[-open * 1.7, 0, 0]}>
			<B size={[3, 0.5, 2]} pos={[0, 0.25, 1]} color={c} />
			<B size={[0.8, 0.25, 0.2]} pos={[0, 0.3, 2.05]} color="#2a1a10" />
		</group>
		{open > 0 ? Array.from({length: 6}, (_, i) => <group key={i} position={[-0.9 + (i % 3) * 0.9, 0.8, -0.45 + Math.floor(i / 3) * 0.9]}><Francs n={3} /></group>) : null}
	</group>
);
export const Chandelier: React.FC<{pos: V3; on?: number; s?: number}> = ({pos, on = 1, s = 1}) => (
	<group position={pos} scale={s}>
		<B size={[0.12, 3, 0.12]} pos={[0, 1.5, 0]} color="#c8a23a" />
		<Cyl r={0.5} h={0.8} seg={8} pos={[0, -0.2, 0]} color="#c8a23a" />
		{[0, 1].map((t) =>
			Array.from({length: 8}, (_, i) => {
				const a = (i / 8) * PI * 2 + t * 0.4;
				const rr = t ? 1.3 : 2.1;
				return (
					<group key={`${t}${i}`} position={[Math.cos(a) * rr, -0.4 + t * 0.7, Math.sin(a) * rr]}>
						<B size={[0.1, 0.1, rr]} pos={[-Math.cos(a) * rr * 0.5, 0, -Math.sin(a) * rr * 0.5]} rot={[0, -a + PI / 2, 0]} color="#c8a23a" shadow={false} />
						<B size={[0.16, 0.4, 0.16]} pos={[0, 0.25, 0]} color="#fff4d8" glow={3 * on} shadow={false} />
						<B size={[0.08, 0.5, 0.08]} pos={[0, -0.35, 0]} color="#e8f0ff" glow={0.6 * on} shadow={false} />
					</group>
				);
			}),
		)}
		{on ? <pointLight position={[0, -0.4, 0]} color="#ffd8a0" intensity={40 * on} distance={30} decay={1.5} /> : null}
	</group>
);
export const MantelClock: React.FC<{pos: V3; f?: number}> = ({pos, f = 0}) => (
	<group position={pos}>
		<B size={[1.6, 0.25, 0.8]} pos={[0, 0.12, 0]} color="#3a2214" />
		<B size={[1.2, 1.4, 0.7]} pos={[0, 0.95, 0]} color="#5a3420" />
		<Cyl r={0.48} h={0.06} seg={12} pos={[0, 1.05, 0.36]} rot={[PI / 2, 0, 0]} color="#f2e8cc" />
		<B size={[0.04, 0.34, 0.04]} pos={[0, 1.16, 0.41]} color="#1a1a1a" shadow={false} />
		<group position={[0, 1.05, 0.42]} rotation={[0, 0, -onTwos(f) * 0.1]}>
			<B size={[0.03, 0.4, 0.03]} pos={[0, 0.18, 0]} color="#8a1a1a" shadow={false} />
		</group>
		<B size={[0.6, 0.3, 0.6]} pos={[0, 1.8, 0]} color="#c8a23a" />
	</group>
);
export const RubberStamp: React.FC<{pos: V3; down?: number}> = ({pos, down = 0}) => (
	<group position={[pos[0], pos[1] + (1 - down) * 0.6, pos[2]]}>
		<B size={[0.7, 0.18, 0.5]} pos={[0, 0.09, 0]} color="#3a2a20" />
		<B size={[0.66, 0.06, 0.46]} pos={[0, -0.02, 0]} color="#7a1a1a" />
		<Cyl r={0.12} h={0.6} seg={6} pos={[0, 0.48, 0]} color="#6a4428" />
		<Cyl r={0.26} h={0.3} seg={8} pos={[0, 0.9, 0]} color="#1a1a1a" />
	</group>
);
export const Inkwell: React.FC<{pos: V3}> = ({pos}) => (
	<group position={pos}>
		<B size={[0.6, 0.35, 0.6]} pos={[0, 0.17, 0]} color="#2a3a4a" />
		<Cyl r={0.15} h={0.15} seg={6} pos={[0, 0.42, 0]} color="#c8a23a" />
		<B size={[0.05, 1.2, 0.05]} pos={[0.2, 0.75, 0]} rot={[0, 0, -0.3]} color="#1a1a1a" />
		<B size={[0.08, 0.2, 0.08]} pos={[0.37, 1.32, 0]} rot={[0, 0, -0.3]} color="#c8a23a" />
	</group>
);
export const Candle: React.FC<{pos: V3; f?: number}> = ({pos, f = 0}) => (
	<group position={pos}>
		<Cyl r={0.3} h={0.1} seg={8} pos={[0, 0.05, 0]} color="#c8a23a" />
		<Cyl r={0.12} h={0.7} seg={6} pos={[0, 0.45, 0]} color="#e8dcc0" />
		<B size={[0.08, 0.2 + Math.sin(onTwos(f) * 0.7) * 0.03, 0.08]} pos={[0, 0.92, 0]} color="#ffb84a" glow={6} shadow={false} />
		<pointLight position={[0, 1.1, 0]} color="#ffb060" intensity={3} distance={5} />
	</group>
);
// Candlestick telephone (1920s)
export const CandlePhone: React.FC<{pos: V3; rot?: number}> = ({pos, rot = 0}) => (
	<group position={pos} rotation={[0, rot, 0]}>
		<Cyl r={0.35} r2={0.4} h={0.15} seg={8} pos={[0, 0.08, 0]} color="#1a1a1a" />
		<Cyl r={0.08} h={1.4} seg={6} pos={[0, 0.85, 0]} color="#1a1a1a" />
		<Cyl r={0.18} r2={0.12} h={0.25} seg={8} pos={[0, 1.6, 0.06]} rot={[0.4, 0, 0]} color="#1a1a1a" />
		<B size={[0.08, 0.5, 0.08]} pos={[0.25, 1.1, 0]} color="#1a1a1a" />
		<Cyl r={0.08} r2={0.12} h={0.45} seg={6} pos={[0.32, 1.1, 0]} color="#1a1a1a" />
	</group>
);
export const Decanter: React.FC<{pos: V3}> = ({pos}) => (
	<group position={pos}>
		<B size={[1.2, 0.08, 0.8]} pos={[0, 0.04, 0]} color="#c8a23a" />
		<Cyl r={0.32} r2={0.36} h={0.7} seg={8} pos={[-0.2, 0.43, 0]} color="#a8682a" />
		<Cyl r={0.1} h={0.3} seg={6} pos={[-0.2, 0.93, 0]} color="#d8e0e8" />
		<B size={[0.18, 0.18, 0.18]} pos={[-0.2, 1.13, 0]} color="#d8e0e8" />
		{[0.35, 0.6].map((x) => (
			<Cyl key={x} r={0.12} h={0.25} seg={6} pos={[x, 0.2, 0.1]} color="#c88a3a" />
		))}
	</group>
);
// Desk-height steamer trunk / luggage pile
export const Luggage: React.FC<{pos: V3; rot?: number}> = ({pos, rot = 0}) => (
	<group position={pos} rotation={[0, rot, 0]}>
		<B size={[3, 1.8, 1.8]} pos={[0, 0.9, 0]} color="#5a3a22" />
		<B size={[3.04, 0.12, 1.84]} pos={[0, 0.5, 0]} color="#c8a23a" />
		<B size={[3.04, 0.12, 1.84]} pos={[0, 1.4, 0]} color="#c8a23a" />
		<B size={[2.2, 1.2, 1.4]} pos={[0.2, 2.4, 0]} rot={[0, 0.2, 0]} color="#7a4a2a" />
		<B size={[0.6, 0.12, 0.2]} pos={[0.2, 3.05, 0]} rot={[0, 0.2, 0]} color="#2a1a10" />
		<B size={[1.4, 0.8, 1.0]} pos={[-0.4, 3.4, 0]} rot={[0, -0.3, 0]} color="#3a4a3a" />
	</group>
);
