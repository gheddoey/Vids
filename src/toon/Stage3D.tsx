// 2.5D multiplane stage: flat SVG cards placed in real 3D space with CSS perspective.
// World: x right, y down (ground = 0, up is negative), z toward the camera.
// The camera sits at (x, y, z) looking toward -z; objects P px in front of it appear at scale 1.
import React from 'react';
import {continueRender, delayRender, useCurrentFrame} from 'remotion';

/** CSS-3D layers rasterise asynchronously: hold each frame for a few animation frames so none are captured half-drawn. */
export const useSettle = (ticks = 4) => {
	const frame = useCurrentFrame();
	React.useLayoutEffect(() => {
		const h = delayRender('settle-3d');
		let n = 0;
		const step = () => (++n >= ticks ? continueRender(h) : requestAnimationFrame(step));
		requestAnimationFrame(step);
	}, [frame, ticks]);
};

export const P = 2000; // focal distance in px (vertical fov ≈ 51°)
export type Cam3 = {x: number; y: number; z: number; yaw?: number; pitch?: number; roll?: number; focus?: number; dof?: number};
const Ctx = React.createContext<Cam3>({x: 0, y: -500, z: 2000});
export const useCam3 = () => React.useContext(Ctx);

export const lerpCam = (a: Cam3, b: Cam3, t: number): Cam3 => {
	const l = (p: number | undefined, q: number | undefined, d = 0) => (p ?? d) + ((q ?? d) - (p ?? d)) * t;
	return {x: l(a.x, b.x), y: l(a.y, b.y), z: l(a.z, b.z), yaw: l(a.yaw, b.yaw), pitch: l(a.pitch, b.pitch), roll: l(a.roll, b.roll), focus: l(a.focus, b.focus, 2000), dof: l(a.dof, b.dof, 0)};
};

export const Stage3D: React.FC<{cam: Cam3; bg?: string; ground?: Poly[]; children: React.ReactNode}> = ({cam, bg = '#000', ground, children}) => (
	<div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: bg, perspective: `${P}px`, perspectiveOrigin: '540px 960px'}}>
		{ground && <ProjLayer cam={cam} polys={ground} />}
		<div
			style={{
				position: 'absolute',
				left: 540,
				top: 960,
				width: 0,
				height: 0,
				transformStyle: 'preserve-3d',
				transform: `translateZ(${P}px) rotateZ(${cam.roll ?? 0}deg) rotateX(${cam.pitch ?? 0}deg) rotateY(${cam.yaw ?? 0}deg) translate3d(${-cam.x}px, ${-cam.y}px, ${-cam.z}px)`,
			}}
		>
			<Ctx.Provider value={cam}>{children}</Ctx.Provider>
		</div>
	</div>
);

type CardProps = {
	x: number; y: number; z: number;
	/** viewBox of the SVG content: [x0, y0, w, h]; the card is w×h px at scale s. */
	vb: [number, number, number, number];
	/** which point of the card sits on (x, y, z), in 0..1 of the card. Default bottom-centre. */
	anchor?: [number, number];
	s?: number;
	rx?: number; ry?: number; rz?: number;
	billboard?: boolean;
	/** extra blur, or depth-of-field from the camera's focus. */
	blur?: number; noDof?: boolean;
	haze?: number; hazeColor?: string;
	opacity?: number;
	/** raster resolution factor for big planes (0.5 = a quarter of the pixels). */
	res?: number;
	children: React.ReactNode;
};
export const Card: React.FC<CardProps> = ({x, y, z, vb, anchor = [0.5, 1], s = 1, rx = 0, ry = 0, rz = 0, billboard, blur = 0, noDof, haze = 0, hazeColor = '#cfe2f0', opacity = 1, res = 1, children}) => {
	const cam = useCam3();
	const [x0, y0, w, h] = vb;
	const W = w * s * res, H = h * s * res;
	const yaw = billboard ? -(cam.yaw ?? 0) : 0;
	const dist = cam.z - z;
	const dofBlur = noDof ? 0 : Math.min(18, Math.abs(dist - (cam.focus ?? 2000)) * (cam.dof ?? 0) * 0.004);
	const b = blur + dofBlur;
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				top: 0,
				width: W,
				height: H,
				transformOrigin: `${anchor[0] * W}px ${anchor[1] * H}px`,
				transform: `translate3d(${x - anchor[0] * W}px, ${y - anchor[1] * H}px, ${z}px) rotateY(${ry + yaw}deg) rotateX(${rx}deg) rotateZ(${rz}deg) scale(${1 / res})`,
				filter: b > 0.3 ? `blur(${b.toFixed(1)}px)` : undefined,
				opacity,
				backfaceVisibility: 'visible',
			}}
		>
			<svg width={W} height={H} viewBox={`${x0} ${y0} ${w} ${h}`} style={{display: 'block', overflow: 'visible'}}>
				{children}
				{haze > 0 && <rect x={x0} y={y0} width={w} height={h} fill={hazeColor} opacity={haze} />}
			</svg>
		</div>
	);
};

/** A horizontal plane (floor/ground) at height y, spanning x0..x1 and z0..z1 (z0 far, z1 near). */
export const Ground: React.FC<{y?: number; x0: number; x1: number; z0: number; z1: number; children: React.ReactNode; noDof?: boolean; res?: number}> = ({y = 0, x0, x1, z0, z1, children, res = 0.5}) => (
	// a card lying flat: rotateX(90) about its top edge turns local +y into +z.
	<Card x={x0} y={y} z={z0} vb={[x0, z0, x1 - x0, z1 - z0]} anchor={[0, 0]} rx={90} noDof res={res}>
		{children}
	</Card>
);

// ---------- software-projected geometry (floors, walls, roads): crisp vectors, no big 3D layers ----------
export type V3 = [number, number, number];
export type Poly = {pts: V3[]; fill: string; stroke?: string; sw?: number; op?: number};
/** World -> camera space, same maths as the CSS transform in Stage3D. Returns [x, y, zc] with zc < 0 in front. */
export const toCam = (c: Cam3, [X, Y, Z]: V3): V3 => {
	let x = X - c.x, y = Y - c.y, z = Z - c.z;
	const r = (d: number) => (d * Math.PI) / 180;
	const ay = r(c.yaw ?? 0), ax = r(c.pitch ?? 0), az = r(c.roll ?? 0);
	[x, z] = [x * Math.cos(ay) + z * Math.sin(ay), -x * Math.sin(ay) + z * Math.cos(ay)];
	[y, z] = [y * Math.cos(ax) - z * Math.sin(ax), y * Math.sin(ax) + z * Math.cos(ax)];
	[x, y] = [x * Math.cos(az) - y * Math.sin(az), x * Math.sin(az) + y * Math.cos(az)];
	return [x, y, z];
};
const NEAR = -40;
const clipNear = (pts: V3[]): V3[] => {
	const out: V3[] = [];
	for (let i = 0; i < pts.length; i++) {
		const a = pts[i], b = pts[(i + 1) % pts.length];
		const ia = a[2] <= NEAR, ib = b[2] <= NEAR;
		if (ia) out.push(a);
		if (ia !== ib) {
			const t = (NEAR - a[2]) / (b[2] - a[2]);
			out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR]);
		}
	}
	return out;
};
export const projPts = (c: Cam3, pts: V3[]): string | null => {
	const cp = clipNear(pts.map((p) => toCam(c, p)));
	if (cp.length < 3) return null;
	return cp.map(([x, y, z]) => `${(540 + (x * P) / -z).toFixed(1)},${(960 + (y * P) / -z).toFixed(1)}`).join(' ');
};
export const ProjLayer: React.FC<{cam: Cam3; polys: Poly[]}> = ({cam, polys}) => (
	<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
		{polys.map((p, i) => {
			const d = projPts(cam, p.pts);
			return d ? <polygon key={i} points={d} fill={p.fill} stroke={p.stroke} strokeWidth={p.sw} opacity={p.op} strokeLinejoin="round" /> : null;
		})}
	</svg>
);
/** Helpers to build quads. */
export const quadXZ = (x0: number, x1: number, z0: number, z1: number, y = 0): V3[] => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
export const quadZY = (x: number, z0: number, z1: number, y0: number, y1: number): V3[] => [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]];
export const quadXY = (x0: number, x1: number, y0: number, y1: number, z: number): V3[] => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
export const ellipseXZ = (cx: number, cz: number, rx: number, rz: number, y = 0, n = 18): V3[] => Array.from({length: n}, (_, i) => [cx + rx * Math.cos((i / n) * Math.PI * 2), y, cz + rz * Math.sin((i / n) * Math.PI * 2)] as V3);
