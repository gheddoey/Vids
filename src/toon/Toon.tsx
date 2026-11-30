// 2D "toon" kit: bean-head cartoon characters drawn as SVG, keyframe poses, parallax camera, grade.
// Character local units: feet at (0,0), up is -y, an adult is ~590 px tall at s=1.
import React from 'react';
import {useCurrentFrame} from 'remotion';

export const INK = '#211a24';
export const OUT = 8; // outline width
const rad = (d: number) => (d * Math.PI) / 180;

// ---------- animation ----------
export type Ease = 'io' | 'out' | 'in' | 'lin' | 'back' | 'snap';
const EASE: Record<Ease, (t: number) => number> = {
	io: (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2),
	out: (t) => 1 - (1 - t) ** 3,
	in: (t) => t * t * t,
	lin: (t) => t,
	back: (t) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2,
	snap: (t) => (t < 1 ? 0 : 1),
};
export const ease = (t: number, e: Ease = 'io') => EASE[e](Math.min(1, Math.max(0, t)));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ramp = (f: number, f0: number, f1: number, a: number, b: number, e: Ease = 'io') => lerp(a, b, ease((f - f0) / (f1 - f0), e));
export const onTwos = (f: number) => Math.floor(f / 2) * 2;

export type Eyes = 'open' | 'wide' | 'half' | 'closed' | 'happy' | 'squint' | 'shock' | 'side';
export type Mouth = 'smile' | 'grin' | 'o' | 'open' | 'flat' | 'frown' | 'chew' | 'gasp' | 'smug' | 'whistle' | 'wobble';
export type Pose = {
	x: number; y: number; s: number; flip: number;
	lean: number; tilt: number; turn: number; sq: number; bob: number;
	aL: number; bL: number; aR: number; bR: number; // arms: outward/up positive, elbow continues
	lL: number; kL: number; lR: number; kR: number; // legs: absolute degrees (+ = toward +x), knee adds
	eyes: Eyes; mouth: Mouth; brow: number; browY: number; lookX: number; lookY: number; sweat: number; cheeks: number;
};
export const BASE: Pose = {
	x: 0, y: 0, s: 1, flip: 1, lean: 0, tilt: 0, turn: 0, sq: 0, bob: 0,
	aL: 8, bL: 6, aR: 8, bR: 6, lL: -4, kL: 0, lR: 4, kR: 0,
	eyes: 'open', mouth: 'smile', brow: 0, browY: 0, lookX: 0, lookY: 0, sweat: 0, cheeks: 0,
};
export type Key = Partial<Pose> & {f: number; e?: Ease};

/** Keys are cumulative (each key overrides the previous). Numbers ease, strings switch at the key. */
export const pose = (frame: number, keys: Key[], base: Partial<Pose> = {}, twos = true): Pose => {
	const f = twos ? onTwos(frame) : frame;
	const res: Pose[] = [];
	let cur: Pose = {...BASE, ...base};
	for (const k of keys) {
		const {f: _f, e: _e, ...rest} = k;
		cur = {...cur, ...rest} as Pose;
		res.push(cur);
	}
	if (!keys.length || f <= keys[0].f) return res[0] ?? cur;
	for (let i = 0; i < keys.length - 1; i++) {
		const a = keys[i], b = keys[i + 1];
		if (f < b.f) {
			const t = ease((f - a.f) / (b.f - a.f), b.e ?? 'io');
			const A = res[i] as Record<string, unknown>, B = res[i + 1] as Record<string, unknown>;
			const o: Record<string, unknown> = {};
			for (const key of Object.keys(B)) o[key] = typeof B[key] === 'number' ? lerp(A[key] as number, B[key] as number, t) : A[key];
			return o as Pose;
		}
	}
	return res[res.length - 1];
};
/** Walk/run cycle overlay. dir = +1 walking toward +x. */
export const walk = (frame: number, dir = 1, speed = 1, run = 0): Partial<Pose> => {
	const ph = (onTwos(frame) / 30) * Math.PI * 2 * (1.6 + run * 0.9) * speed;
	const sw = 26 + run * 22;
	const s = Math.sin(ph);
	return {
		lL: dir * sw * s, kL: -dir * Math.max(0, Math.cos(ph)) * (22 + run * 40),
		lR: -dir * sw * s, kR: -dir * Math.max(0, -Math.cos(ph)) * (22 + run * 40),
		aL: 10 + run * 30 + dir * s * (16 + run * 40), bL: 10 + run * 60,
		aR: 10 + run * 30 - dir * s * (16 + run * 40), bR: 10 + run * 60,
		bob: -Math.abs(Math.cos(ph)) * (10 + run * 18),
		lean: dir * (3 + run * 12),
		turn: dir * 0.7,
	};
};

// ---------- character look ----------
export type Look = {
	skin?: string; shade?: string; shadeSide?: string;
	suit: string; suitDark: string; shirt: string;
	tie?: {kind: 'bow' | 'long'; color: string};
	pants: string; shoes: string;
	vest?: string; apron?: string; pocket?: string;
	belly?: number; width?: number;
	hat?: {kind: 'boater' | 'cloche' | 'beret' | 'cap' | 'peaked' | 'beanie' | 'flatcap' | 'fedora' | 'none'; color: string; band?: string};
	hair?: {kind: 'slick' | 'tuft' | 'bob' | 'fringe' | 'sides' | 'short' | 'none'; color: string};
	mustache?: {kind: 'handlebar' | 'pencil' | 'walrus'; color: string};
	brows?: string;
	monocle?: boolean; blush?: boolean; pearls?: boolean; towel?: boolean;
	glasses?: string; headlamp?: boolean; stubble?: string; gloves?: string; coat?: string; plain?: boolean; badge?: boolean;
	pupil?: string;
};

type Pt = [number, number];
const dir = (deg: number): Pt => [Math.sin(rad(deg)), Math.cos(rad(deg))];
const add = (p: Pt, d: Pt, l: number): Pt => [p[0] + d[0] * l, p[1] + d[1] * l];

const Limb: React.FC<{p0: Pt; a1: number; a2: number; l1: number; l2: number; w: number; c: string; end?: React.ReactNode; endRot?: boolean}> = ({p0, a1, a2, l1, l2, w, c, end}) => {
	const p1 = add(p0, dir(a1), l1);
	const p2 = add(p1, dir(a2), l2);
	const pts = `${p0[0]},${p0[1]} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`;
	return (
		<g>
			<polyline points={pts} fill="none" stroke={INK} strokeWidth={w + OUT * 2} strokeLinecap="round" strokeLinejoin="round" />
			<polyline points={pts} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
			<g transform={`translate(${p2[0]} ${p2[1]}) rotate(${-a2})`}>{end}</g>
		</g>
	);
};
export const limbEnd = (p0: Pt, a1: number, a2: number, l1: number, l2: number): Pt => add(add(p0, dir(a1), l1), dir(a2), l2);

const HEAD_Y = -462;
const HRX = 126, HRY = 116;

const Eye: React.FC<{cx: number; cy: number; kind: Eyes; lx: number; ly: number; side: number; pupil: string}> = ({cx, cy, kind, lx, ly, side, pupil}) => {
	const x = cx + lx * 6, y = cy + ly * 6;
	switch (kind) {
		case 'wide':
		case 'shock': {
			const pr = kind === 'shock' ? 7 : 13;
			return (
				<g>
					<ellipse cx={cx} cy={cy} rx={28} ry={34} fill="#fff" stroke={INK} strokeWidth={6} />
					<circle cx={cx + lx * 10} cy={cy + ly * 10} r={pr} fill={INK} />
					{kind === 'wide' && <circle cx={cx + lx * 10 - 4} cy={cy + ly * 10 - 5} r={4} fill="#fff" />}
				</g>
			);
		}
		case 'half':
			return (
				<g>
					<path d={`M${x - 16},${y - 2} A16,22 0 0 0 ${x + 16},${y - 2} Z`} fill={INK} />
					<line x1={x - 22} y1={y - 4 - side * 2} x2={x + 22} y2={y - 4 + side * 2} stroke={INK} strokeWidth={7} strokeLinecap="round" />
				</g>
			);
		case 'closed':
			return <path d={`M${cx - 19},${cy} Q${cx},${cy + 13} ${cx + 19},${cy}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />;
		case 'happy':
			return <path d={`M${cx - 19},${cy + 7} Q${cx},${cy - 16} ${cx + 19},${cy + 7}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />;
		case 'squint':
			return <path d={`M${cx - 16 * side},${cy - 12} L${cx + 14 * side},${cy} L${cx - 16 * side},${cy + 12}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />;
		case 'side':
			return (
				<g>
					<ellipse cx={cx} cy={cy} rx={22} ry={26} fill="#fff" stroke={INK} strokeWidth={5} />
					<circle cx={cx + 9 * Math.sign(lx || 1)} cy={cy + ly * 8} r={10} fill={INK} />
				</g>
			);
		default:
			return (
				<g>
					<ellipse cx={x} cy={y} rx={15} ry={23} fill={pupil} />
					<circle cx={x - 4} cy={y - 9} r={5} fill="#fff" />
				</g>
			);
	}
};

const MouthShape: React.FC<{k: Mouth; x: number; y: number}> = ({k, x, y}) => {
	const st = {fill: 'none', stroke: INK, strokeWidth: 7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
	switch (k) {
		case 'smile':
			return <path d={`M${x - 28},${y - 4} Q${x},${y + 20} ${x + 28},${y - 4}`} {...st} />;
		case 'smug':
			return <path d={`M${x - 26},${y + 4} Q${x + 4},${y + 12} ${x + 30},${y - 10}`} {...st} />;
		case 'grin':
			return (
				<g>
					<path d={`M${x - 42},${y - 10} Q${x},${y + 50} ${x + 42},${y - 10} Z`} fill="#7c2436" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
					<path d={`M${x - 36},${y - 6} L${x + 36},${y - 6} Q${x},${y + 8} ${x - 36},${y - 6}Z`} fill="#fff" />
					<ellipse cx={x} cy={y + 22} rx={14} ry={6} fill="#e0687a" />
				</g>
			);
		case 'o':
			return <ellipse cx={x} cy={y + 4} rx={13} ry={17} fill="#7c2436" stroke={INK} strokeWidth={6} />;
		case 'open':
			return <ellipse cx={x} cy={y + 4} rx={22} ry={15} fill="#7c2436" stroke={INK} strokeWidth={6} />;
		case 'gasp':
			return (
				<g>
					<ellipse cx={x} cy={y + 12} rx={30} ry={42} fill="#7c2436" stroke={INK} strokeWidth={6} />
					<ellipse cx={x} cy={y + 38} rx={17} ry={11} fill="#e0687a" />
				</g>
			);
		case 'frown':
			return <path d={`M${x - 26},${y + 10} Q${x},${y - 12} ${x + 26},${y + 10}`} {...st} />;
		case 'flat':
			return <line x1={x - 22} y1={y + 2} x2={x + 22} y2={y + 2} {...st} />;
		case 'wobble':
			return <path d={`M${x - 30},${y + 4} q7.5,-9 15,0 t15,0 t15,0 t15,0`} {...st} />;
		case 'whistle':
			return <ellipse cx={x + 6} cy={y + 2} rx={8} ry={9} fill="#7c2436" stroke={INK} strokeWidth={5} />;
		case 'chew':
			return (
				<g>
					<path d={`M${x - 18},${y + 2} Q${x},${y + 10} ${x + 18},${y + 2}`} {...st} />
					<circle cx={x + 46} cy={y - 6} r={20} fill="rgba(240,170,150,0.55)" />
				</g>
			);
	}
};

const Hat: React.FC<{look: Look}> = ({look}) => {
	const h = look.hat;
	if (!h || h.kind === 'none') return null;
	const yb = HEAD_Y - HRY + 28;
	if (h.kind === 'boater') {
		return (
			<g>
				<ellipse cx={0} cy={yb + 4} rx={168} ry={30} fill={h.color} stroke={INK} strokeWidth={OUT} />
				<path d={`M-104,${yb} L-98,${yb - 74} Q0,${yb - 86} 98,${yb - 74} L104,${yb} Q0,${yb + 16} -104,${yb}Z`} fill={h.color} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
				<path d={`M-103,${yb - 30} Q0,${yb - 16} 103,${yb - 30} L104,${yb - 2} Q0,${yb + 14} -104,${yb - 2}Z`} fill={h.band ?? '#7a1f2b'} />
				{[-60, -40, -20].map((d) => (
					<path key={d} d={`M-90,${yb + d - 40} Q0,${yb + d - 50} 90,${yb + d - 40}`} stroke="rgba(120,80,20,0.25)" strokeWidth={3} fill="none" />
				))}
				{[-150, -110, 110, 150].map((x) => (
					<path key={x} d={`M${x * 0.92},${yb + 6} Q${x * 0.6},${yb + 14} ${x * 0.3},${yb + 18}`} stroke="rgba(120,80,20,0.25)" strokeWidth={3} fill="none" />
				))}
				<path d={`M-90,${yb - 72} Q0,${yb - 82} 60,${yb - 76}`} stroke="rgba(255,255,255,0.55)" strokeWidth={5} fill="none" strokeLinecap="round" />
			</g>
		);
	}
	if (h.kind === 'cloche') {
		return (
			<g>
				<path d={`M-150,${yb + 40} Q-150,${yb - 120} 0,${yb - 122} Q150,${yb - 120} 150,${yb + 40} Q120,${yb + 10} 0,${yb + 8} Q-120,${yb + 10} -150,${yb + 40}Z`} fill={h.color} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
				<path d={`M-138,${yb - 10} Q0,${yb - 40} 138,${yb - 10}`} stroke={h.band ?? '#c9a24a'} strokeWidth={16} fill="none" />
				<circle cx={-90} cy={yb - 24} r={16} fill={h.band ?? '#c9a24a'} stroke={INK} strokeWidth={5} />
			</g>
		);
	}
	if (h.kind === 'peaked') {
		return (
			<g>
				<path d={`M-118,${yb + 12} Q-128,${yb - 70} 0,${yb - 84} Q128,${yb - 70} 118,${yb + 12}Z`} fill={h.color} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
				<rect x={-120} y={yb - 8} width={240} height={26} fill={h.band ?? '#1a1a22'} stroke={INK} strokeWidth={6} />
				<path d={`M-104,${yb + 16} Q0,${yb + 60} 104,${yb + 16} Q0,${yb + 30} -104,${yb + 16}Z`} fill="#15151a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
				<path d={`M0,${yb - 60} l14,10 l-4,18 l-20,0 l-4,-18Z`} fill="#e8c35a" stroke={INK} strokeWidth={4} />
			</g>
		);
	}
	if (h.kind === 'beanie') {
		return (
			<g>
				<path d={`M-132,${yb + 30} Q-140,${yb - 110} 0,${yb - 116} Q140,${yb - 110} 132,${yb + 30}Z`} fill={h.color} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
				<rect x={-136} y={yb - 6} width={272} height={44} rx={14} fill={h.color} stroke={INK} strokeWidth={6} />
				{[-100, -60, -20, 20, 60, 100].map((x) => <line key={x} x1={x} y1={yb} x2={x} y2={yb + 32} stroke="rgba(0,0,0,0.25)" strokeWidth={5} />)}
			</g>
		);
	}
	if (h.kind === 'flatcap') {
		return (
			<g>
				<path d={`M-124,${yb + 10} Q-130,${yb - 70} 10,${yb - 78} Q140,${yb - 70} 128,${yb + 4} Q170,${yb + 18} 176,${yb + 30} Q60,${yb + 30} -124,${yb + 10}Z`} fill={h.color} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
				<path d={`M-110,${yb - 30} Q0,${yb - 50} 120,${yb - 20}`} stroke="rgba(0,0,0,0.2)" strokeWidth={5} fill="none" />
			</g>
		);
	}
	if (h.kind === 'fedora') {
		return (
			<g>
				<ellipse cx={0} cy={yb + 8} rx={176} ry={30} fill={h.color} stroke={INK} strokeWidth={OUT} />
				<path d={`M-108,${yb + 4} L-96,${yb - 96} Q-50,${yb - 120} 0,${yb - 96} Q50,${yb - 120} 96,${yb - 96} L108,${yb + 4}Z`} fill={h.color} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
				<rect x={-106} y={yb - 30} width={212} height={30} fill={h.band ?? '#2a2020'} />
			</g>
		);
	}
	if (h.kind === 'beret') {
		return (
			<g>
				<path d={`M-140,${yb + 6} Q-160,${yb - 90} 10,${yb - 96} Q170,${yb - 90} 130,${yb + 6} Q0,${yb - 16} -140,${yb + 6}Z`} fill={h.color} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
				<line x1={10} y1={yb - 96} x2={16} y2={yb - 118} stroke={INK} strokeWidth={8} strokeLinecap="round" />
			</g>
		);
	}
	return (
		<g>
			<path d={`M-120,${yb + 10} Q-120,${yb - 90} 0,${yb - 92} Q120,${yb - 90} 120,${yb + 10}Z`} fill={h.color} stroke={INK} strokeWidth={OUT} />
			<path d={`M20,${yb + 6} Q120,${yb - 6} 190,${yb + 18} Q120,${yb + 30} 20,${yb + 22}Z`} fill={h.color} stroke={INK} strokeWidth={OUT} />
		</g>
	);
};

const Hair: React.FC<{look: Look}> = ({look}) => {
	const h = look.hair;
	if (!h || h.kind === 'none') return null;
	const top = HEAD_Y - HRY;
	if (h.kind === 'slick') {
		return (
			<g>
				<path d={`M-124,${HEAD_Y - 10} Q-128,${top - 14} 0,${top - 12} Q128,${top - 14} 124,${HEAD_Y - 10} Q112,${HEAD_Y - 66} 40,${HEAD_Y - 78} L8,${HEAD_Y - 96} Q-60,${HEAD_Y - 80} -112,${HEAD_Y - 60}Z`} fill={h.color} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
				<path d={`M8,${top - 10} L8,${HEAD_Y - 94}`} stroke="rgba(255,255,255,0.35)" strokeWidth={4} />
				<path d={`M-80,${top + 10} Q-30,${top - 4} -10,${top + 4}`} stroke="rgba(255,255,255,0.5)" strokeWidth={7} fill="none" strokeLinecap="round" />
				<path d={`M60,${top + 14} Q90,${top + 10} 104,${top + 30}`} stroke="rgba(255,255,255,0.35)" strokeWidth={6} fill="none" strokeLinecap="round" />
			</g>
		);
	}
	if (h.kind === 'bob') {
		return (
			<path d={`M-150,${HEAD_Y + 60} Q-160,${top - 30} 0,${top - 20} Q160,${top - 30} 150,${HEAD_Y + 60} L110,${HEAD_Y + 60} L112,${HEAD_Y - 50} Q0,${HEAD_Y - 70} -112,${HEAD_Y - 50} L-110,${HEAD_Y + 60}Z`} fill={h.color} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
		);
	}
	if (h.kind === 'sides') {
		return (
			<g>
				{[-1, 1].map((sd) => (
					<path key={sd} d={`M${sd * 112},${HEAD_Y + 40} Q${sd * 150},${HEAD_Y - 30} ${sd * 104},${HEAD_Y - 74} Q${sd * 120},${HEAD_Y - 10} ${sd * 112},${HEAD_Y + 40}Z`} fill={h.color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
				))}
			</g>
		);
	}
	if (h.kind === 'short') {
		return <path d={`M-128,${HEAD_Y + 4} Q-132,${top - 18} 0,${top - 16} Q132,${top - 18} 128,${HEAD_Y + 4} L114,${HEAD_Y - 44} Q0,${HEAD_Y - 92} -114,${HEAD_Y - 44}Z`} fill={h.color} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />;
	}
	if (h.kind === 'fringe') {
		return <path d={`M-126,${HEAD_Y} Q-130,${top - 16} 0,${top - 14} Q130,${top - 16} 126,${HEAD_Y} L110,${HEAD_Y - 60} L70,${HEAD_Y - 50} L40,${HEAD_Y - 70} L0,${HEAD_Y - 56} L-40,${HEAD_Y - 72} L-80,${HEAD_Y - 54} L-112,${HEAD_Y - 62}Z`} fill={h.color} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />;
	}
	return <path d={`M-30,${top + 4} Q-20,${top - 40} 0,${top - 20} Q20,${top - 46} 30,${top + 6}`} fill={h.color} stroke={INK} strokeWidth={6} />;
};

const Stache: React.FC<{look: Look; x: number; y: number}> = ({look, x, y}) => {
	const m = look.mustache;
	if (!m) return null;
	if (m.kind === 'handlebar') {
		return (
			<path
				d={`M${x},${y - 6} Q${x - 30},${y - 22} ${x - 58},${y - 2} Q${x - 76},${y - 6} ${x - 72},${y - 26} Q${x - 86},${y + 6} ${x - 56},${y + 10} Q${x - 26},${y + 8} ${x},${y + 2} Q${x + 26},${y + 8} ${x + 56},${y + 10} Q${x + 86},${y + 6} ${x + 72},${y - 26} Q${x + 76},${y - 6} ${x + 58},${y - 2} Q${x + 30},${y - 22} ${x},${y - 6}Z`}
				fill={m.color}
				stroke={INK}
				strokeWidth={5}
				strokeLinejoin="round"
			/>
		);
	}
	if (m.kind === 'pencil') return <path d={`M${x - 34},${y + 2} Q${x},${y - 12} ${x + 34},${y + 2}`} stroke={m.color} strokeWidth={8} fill="none" strokeLinecap="round" />;
	return <path d={`M${x - 50},${y + 16} Q${x - 50},${y - 18} ${x},${y - 12} Q${x + 50},${y - 18} ${x + 50},${y + 16} Q${x},${y + 4} ${x - 50},${y + 16}Z`} fill={m.color} stroke={INK} strokeWidth={5} />;
};

export const Toon: React.FC<{look: Look; p: Pose; holdL?: React.ReactNode; holdR?: React.ReactNode; front?: React.ReactNode; shadow?: boolean; light?: number; rim?: string}> = ({look, p, holdL, holdR, front, shadow = true, light = 0, rim = '#fff4d6'}) => {
	const skin = look.skin ?? '#fbf3e3';
	const shade = look.shade ?? '#ead9c0';
	const w = look.width ?? 1;
	const belly = look.belly ?? 0;
	const tw = 118 * w, bw = 132 * w;
	const hipY = -150, shY = -330;
	const fx = p.turn * 38;
	const facing = Math.abs(p.turn) > 0.3 ? Math.sign(p.turn) : 0;
	const shoe = (side: number) => (
		<g>
			<ellipse cx={(facing || side * 0.6) * 16} cy={4} rx={36} ry={20} fill={look.shoes} stroke={INK} strokeWidth={OUT} />
			<ellipse cx={(facing || side * 0.6) * 16 - 8} cy={-4} rx={14} ry={5} fill="rgba(255,255,255,0.35)" />
		</g>
	);
	const hand = (node?: React.ReactNode) => (
		<g>
			{node}
			<circle cx={0} cy={4} r={21} fill={look.gloves ?? skin} stroke={INK} strokeWidth={OUT} />
		</g>
	);
	const torso = `M${-tw / 2},${shY} Q${-bw / 2 - belly * 60},${(shY + hipY) / 2 + 10} ${-bw / 2},${hipY} L${bw / 2},${hipY} Q${bw / 2 + belly * 60},${(shY + hipY) / 2 + 10} ${tw / 2},${shY} Q0,${shY - 14} ${-tw / 2},${shY}Z`;
	const sx = 1 + p.sq * 0.6, sy = 1 - p.sq;
	const legW = 30 * Math.min(1.15, w);
	return (
		<g transform={`translate(${p.x} ${p.y}) scale(${p.s * p.flip} ${p.s})`}>
			{shadow && <ellipse cx={0} cy={6} rx={110 * w} ry={18} fill="rgba(20,10,20,0.28)" />}
			<g transform={`translate(0 ${p.bob}) scale(${sx} ${sy})`}>
				{/* legs */}
				<Limb p0={[-30 * w, hipY + 10]} a1={p.lL} a2={p.lL + p.kL} l1={74} l2={74} w={legW} c={look.pants} end={<g transform={`rotate(${p.lL + p.kL})`}>{shoe(-1)}</g>} />
				<Limb p0={[30 * w, hipY + 10]} a1={p.lR} a2={p.lR + p.kR} l1={74} l2={74} w={legW} c={look.pants} end={<g transform={`rotate(${p.lR + p.kR})`}>{shoe(1)}</g>} />
				<g transform={`rotate(${p.lean} 0 ${hipY})`}>
					{/* torso */}
					<path d={torso} fill={look.vest ? look.shirt : look.suit} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
					{look.vest && (
						<path d={`M${-tw / 2 + 4},${shY + 8} L-24,${shY + 6} L0,${shY + 80} L24,${shY + 6} L${tw / 2 - 4},${shY + 8} Q${bw / 2 + belly * 40},${hipY - 60} ${bw / 2 - 2},${hipY + 6} L0,${hipY + 20} L${-bw / 2 + 2},${hipY + 6} Q${-bw / 2 - belly * 40},${hipY - 60} ${-tw / 2 + 4},${shY + 8}Z`} fill={look.vest} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
					)}
					{look.plain && (
						<>
							<path d={`M-40,${shY - 6} Q0,${shY + 22} 40,${shY - 6}`} stroke={look.suitDark} strokeWidth={16} fill="none" strokeLinecap="round" />
							<line x1={-bw / 2 + 8} y1={hipY - 14} x2={bw / 2 - 8} y2={hipY - 14} stroke={look.suitDark} strokeWidth={12} />
						</>
					)}
					{!look.vest && !look.plain && (
						<>
							<path d={`M-34,${shY - 4} L0,${shY + 84} L34,${shY - 4}Z`} fill={look.shirt} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
							<path d={`M-34,${shY - 4} L-8,${shY + 74} L-44,${shY + 44}Z`} fill={look.suitDark} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
							<path d={`M34,${shY - 4} L8,${shY + 74} L44,${shY + 44}Z`} fill={look.suitDark} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
							<line x1={0} y1={shY + 96} x2={0} y2={hipY} stroke={look.suitDark} strokeWidth={5} />
							{[shY + 110, shY + 148].map((y) => (
								<circle key={y} cx={10} cy={y} r={7} fill={look.suitDark} stroke={INK} strokeWidth={3} />
							))}
							{look.pocket && <path d={`M${-tw / 2 + 18},${shY + 70} l14,-16 l10,12 l10,-14 l6,18Z`} fill={look.pocket} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
						</>
					)}
					{light !== 0 && (
						<g clipPath={`url(#tc${look.suit}${w})`}>
							<rect x={light > 0 ? -bw - 80 : bw * 0.18} y={shY - 30} width={bw * 0.82 + 80} height={260} fill="#160c18" opacity={0.2} />
							<rect x={light > 0 ? bw / 2 - 16 : -bw / 2 - 30} y={shY - 30} width={46} height={260} fill={rim} opacity={0.18} />
						</g>
					)}
					<clipPath id={`tc${look.suit}${w}`}>
						<path d={torso} />
					</clipPath>
					{look.vest && [shY + 100, shY + 132, shY + 164].map((y) => <circle key={y} cx={0} cy={y} r={6} fill="#d9b25a" stroke={INK} strokeWidth={3} />)}
					{look.tie?.kind === 'bow' && (
						<g transform={`translate(0 ${shY + 8})`}>
							<path d="M0,0 L-34,-16 L-34,16Z M0,0 L34,-16 L34,16Z" fill={look.tie.color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
							<circle r={9} fill={look.tie.color} stroke={INK} strokeWidth={5} />
						</g>
					)}
					{look.tie?.kind === 'long' && <path d={`M-10,${shY + 4} L10,${shY + 4} L16,${shY + 80} L0,${shY + 98} L-16,${shY + 80}Z`} fill={look.tie.color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
					{look.pearls && <path d={`M-40,${shY + 4} Q0,${shY + 60} 40,${shY + 4}`} stroke="#fff" strokeWidth={10} strokeDasharray="1 13" strokeLinecap="round" fill="none" />}
					{look.badge && <path d={`M${tw / 2 - 40},${shY + 40} l14,-10 l14,10 l-4,22 l-20,0Z`} fill="#e8c35a" stroke={INK} strokeWidth={4} />}
					{look.coat && (
						<g>
							<path d={`M${-bw / 2 - 8},${hipY - 40} L${bw / 2 + 8},${hipY - 40} L${bw / 2 + 26},${hipY + 104} L${6},${hipY + 104} L0,${hipY + 20} L-6,${hipY + 104} L${-bw / 2 - 26},${hipY + 104}Z`} fill={look.coat} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
							<rect x={-bw / 2 - 6} y={hipY - 34} width={bw + 12} height={20} fill={look.suitDark} stroke={INK} strokeWidth={5} />
							<rect x={-14} y={hipY - 38} width={28} height={28} fill="none" stroke="#c9a24a" strokeWidth={5} />
						</g>
					)}
					{look.apron && (
						<g>
							<path d={`M${-bw / 2 - 6},${hipY - 26} L${bw / 2 + 6},${hipY - 26} L${bw / 2 + 22},${hipY + 118} Q0,${hipY + 128} ${-bw / 2 - 22},${hipY + 118}Z`} fill={look.apron} stroke={INK} strokeWidth={OUT} strokeLinejoin="round" />
							<line x1={-bw / 2 - 6} y1={hipY - 20} x2={bw / 2 + 6} y2={hipY - 20} stroke="rgba(0,0,0,0.12)" strokeWidth={8} />
							<path d={`M-30,${hipY + 20} L-34,${hipY + 116} M26,${hipY + 10} L30,${hipY + 118}`} stroke="rgba(0,0,0,0.08)" strokeWidth={6} />
						</g>
					)}
					{/* arms */}
					<Limb p0={[-tw / 2 + 6, shY + 18]} a1={-p.aL} a2={-p.aL - p.bL} l1={78} l2={72} w={26} c={look.suit} end={hand(holdL)} />
					<Limb p0={[tw / 2 - 6, shY + 18]} a1={p.aR} a2={p.aR + p.bR} l1={78} l2={72} w={26} c={look.suit} end={hand(holdR)} />
					{look.towel && <path d={`M${-tw / 2 - 8},${shY + 30} l-10,90 l30,6 l8,-90Z`} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" transform={`rotate(${-p.aL * 0.9} ${-tw / 2 + 6} ${shY + 18})`} />}
					{/* head */}
					<g transform={`rotate(${p.tilt} 0 ${shY - 6})`}>
						<Hair look={look} />
						<ellipse cx={0} cy={HEAD_Y} rx={HRX} ry={HRY} fill={skin} />
						<clipPath id={`hc${look.suit}${look.skin}`}>
							<ellipse cx={0} cy={HEAD_Y} rx={HRX} ry={HRY} />
						</clipPath>
						<g clipPath={`url(#hc${look.suit}${look.skin})`}>
							{light !== 0 && <ellipse cx={0} cy={HEAD_Y} rx={HRX} ry={HRY} fill={look.shadeSide ?? '#d9bfa0'} />}
							<ellipse cx={light ? light * 46 : -30 - fx * 0.6} cy={HEAD_Y - (light ? 10 : 24)} rx={HRX} ry={HRY} fill={skin} />
							<path d={`M${-HRX},${HEAD_Y + 40} Q0,${HEAD_Y + 150} ${HRX},${HEAD_Y + 20} L${HRX},${HEAD_Y + 140} L${-HRX},${HEAD_Y + 140}Z`} fill={shade} opacity={0.8} />
						</g>
						<ellipse cx={0} cy={HEAD_Y} rx={HRX} ry={HRY} fill="none" stroke={INK} strokeWidth={OUT} />
						{light !== 0 && (() => {
							const sd = -Math.sign(light);
							const pt = (t: number) => [sd * (HRX - 9) * Math.sin(rad(t)), HEAD_Y - (HRY - 9) * Math.cos(rad(t))];
							const [a1, b1] = pt(50), [a2, b2] = pt(140);
							return <path d={`M${a1},${b1} A${HRX - 9},${HRY - 9} 0 0 ${sd > 0 ? 1 : 0} ${a2},${b2}`} stroke={rim} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.85} />;
						})()}
						<path d={`M-84,${HEAD_Y - 70} Q-60,${HEAD_Y - 96} -24,${HEAD_Y - 104}`} stroke="rgba(255,255,255,0.8)" strokeWidth={8} fill="none" strokeLinecap="round" />
						{look.hair?.kind === 'bob' && null}
						{(look.blush || p.cheeks > 0) && (
							<g opacity={0.35 + p.cheeks * 0.4}>
								<ellipse cx={-70 + fx} cy={HEAD_Y + 30} rx={24} ry={13} fill="#ff8a8a" />
								<ellipse cx={70 + fx} cy={HEAD_Y + 30} rx={24} ry={13} fill="#ff8a8a" />
							</g>
						)}
						{/* brows */}
						{[-1, 1].map((sd) => (
							<rect key={sd} x={sd * 44 + fx - 26} y={HEAD_Y - 64 + p.browY - 7} width={52} height={14} rx={7} fill={look.brows ?? look.hair?.color ?? INK} transform={`rotate(${-sd * p.brow} ${sd * 44 + fx} ${HEAD_Y - 64 + p.browY})`} />
						))}
						{[-1, 1].map((sd) => (
							<Eye key={sd} cx={sd * 44 + fx} cy={HEAD_Y - 18} kind={p.eyes} lx={p.lookX} ly={p.lookY} side={sd} pupil={look.pupil ?? INK} />
						))}
						{look.stubble && (
							<g opacity={0.45}>
								<path d={`M${-96 + fx * 0.4},${HEAD_Y + 20} Q${fx},${HEAD_Y + 150} ${96 + fx * 0.4},${HEAD_Y + 20} Q${fx},${HEAD_Y + 100} ${-96 + fx * 0.4},${HEAD_Y + 20}Z`} fill={look.stubble} />
							</g>
						)}
						{look.glasses && (
							<g>
								{[-1, 1].map((sd) => <rect key={sd} x={sd * 44 + fx - 32} y={HEAD_Y - 46} width={64} height={54} rx={14} fill="rgba(210,235,255,0.22)" stroke={look.glasses} strokeWidth={8} />)}
								<line x1={fx - 12} y1={HEAD_Y - 26} x2={fx + 12} y2={HEAD_Y - 26} stroke={look.glasses} strokeWidth={7} />
								<path d={`M${-44 + fx - 30},${HEAD_Y - 36} Q${-34 + fx - 30},${HEAD_Y - 40} ${-24 + fx - 30},${HEAD_Y - 40}`} stroke="rgba(255,255,255,0.8)" strokeWidth={5} fill="none" />
							</g>
						)}
						{look.monocle && (
							<g>
								<circle cx={44 + fx} cy={HEAD_Y - 18} r={34} fill="rgba(200,230,255,0.25)" stroke="#d8a93a" strokeWidth={7} />
								<path d={`M${74 + fx},${HEAD_Y - 6} Q${110 + fx},${HEAD_Y + 60} ${80},${HEAD_Y + 130}`} stroke="#d8a93a" strokeWidth={3} fill="none" />
							</g>
						)}
						<path d={`M${fx - 6},${HEAD_Y + 6} Q${fx + 6},${HEAD_Y + 18} ${fx - 4},${HEAD_Y + 24}`} stroke="rgba(120,70,50,0.5)" strokeWidth={5} fill="none" strokeLinecap="round" />
						<MouthShape k={p.mouth} x={fx} y={HEAD_Y + 56} />
						<Stache look={look} x={fx} y={HEAD_Y + 36} />
						<Hat look={look} />
						{look.headlamp && (
							<g>
								<path d={`M-130,${HEAD_Y - 70} Q0,${HEAD_Y - 100} 130,${HEAD_Y - 70}`} stroke="#222" strokeWidth={16} fill="none" />
								<rect x={-34} y={HEAD_Y - 122} width={68} height={44} rx={10} fill="#3a3a40" stroke={INK} strokeWidth={6} />
								<circle cx={0} cy={HEAD_Y - 100} r={15} fill="#fff6c8" stroke={INK} strokeWidth={4} />
							</g>
						)}
						{p.sweat > 0 && (
							<path d={`M${HRX - 4},${HEAD_Y - 70 + p.sweat * 30} q-14,26 0,34 q14,-8 0,-34Z`} fill="#8fd3ff" stroke={INK} strokeWidth={4} opacity={Math.min(1, p.sweat * 3)} />
						)}
					</g>
					{front}
				</g>
			</g>
		</g>
	);
};

// ---------- camera + layers ----------
export type Cam = {x: number; y: number; z: number; r?: number};
const CamCtx = React.createContext<{c: Cam; ref: Cam}>({c: {x: 0, y: -450, z: 1}, ref: {x: 0, y: -450, z: 1}});
export const camAt = (f: number, c0: Cam, c1: Cam, f0: number, f1: number, e: Ease = 'io'): Cam => {
	const t = ease((f - f0) / (f1 - f0), e);
	return {x: lerp(c0.x, c1.x, t), y: lerp(c0.y, c1.y, t), z: lerp(c0.z, c1.z, t), r: lerp(c0.r ?? 0, c1.r ?? 0, t)};
};
export const Stage: React.FC<{cam: Cam; refCam?: Cam; bg?: string; children: React.ReactNode}> = ({cam, refCam = {x: 0, y: -450, z: 1}, bg = '#000', children}) => (
	<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0, background: bg}}>
		<g transform={`rotate(${cam.r ?? 0} 540 960)`}>
			<CamCtx.Provider value={{c: cam, ref: refCam}}>{children}</CamCtx.Provider>
		</g>
	</svg>
);
/** d = depth factor: 1 = character plane, <1 farther (moves less), >1 foreground. */
export const Layer: React.FC<{d: number; blur?: number; children: React.ReactNode}> = ({d, blur, children}) => {
	const {c, ref} = React.useContext(CamCtx);
	const k = Math.max(0.05, 1 + (c.z - 1) * d);
	const x = ref.x + (c.x - ref.x) * d, y = ref.y + (c.y - ref.y) * d;
	return (
		<g transform={`translate(540 960) scale(${k}) translate(${-x} ${-y})`} style={blur ? {filter: `blur(${blur}px)`} : undefined}>
			{children}
		</g>
	);
};

/** Final look: warm grade, light leak, vignette, animated paper grain (on twos). */
export const Grade: React.FC<{warm?: number; vig?: number; leak?: [number, number]; tint?: string}> = ({warm = 0.1, vig = 0.5, leak, tint = '#ffb36b'}) => {
	const f = onTwos(useCurrentFrame());
	return (
		<svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
			<defs>
				<radialGradient id="gvig" cx="50%" cy="46%" r="75%">
					<stop offset="55%" stopColor="#000" stopOpacity={0} />
					<stop offset="100%" stopColor="#140814" stopOpacity={vig} />
				</radialGradient>
				{leak && (
					<radialGradient id="gleak" cx={leak[0]} cy={leak[1]} r="70%" gradientUnits="userSpaceOnUse" fx={leak[0]} fy={leak[1]}>
						<stop offset="0%" stopColor="#fff1c9" stopOpacity={0.35} />
						<stop offset="100%" stopColor="#fff1c9" stopOpacity={0} />
					</radialGradient>
				)}
				<filter id="ggrain" x="0" y="0" width="100%" height="100%">
					<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={(f / 2) % 50} />
					<feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.9 0" />
				</filter>
			</defs>
			<rect width={1080} height={1920} fill={tint} opacity={warm} style={{mixBlendMode: 'soft-light'}} />
			{leak && <circle cx={leak[0]} cy={leak[1]} r={1400} fill="url(#gleak)" style={{mixBlendMode: 'screen'}} />}
			<rect width={1080} height={1920} fill="url(#gvig)" />
			<rect width={1080} height={1920} filter="url(#ggrain)" opacity={0.07} style={{mixBlendMode: 'overlay'}} />
		</svg>
	);
};

/** Speed/impact lines, steam puffs, sparkles: small 2D FX. */
export const Sparkle: React.FC<{x: number; y: number; t: number; size?: number; color?: string}> = ({x, y, t, size = 40, color = '#fff6c4'}) => {
	if (t <= 0 || t >= 1) return null;
	const k = Math.sin(t * Math.PI) * size;
	return <path d={`M${x},${y - k} Q${x + k * 0.12},${y - k * 0.12} ${x + k},${y} Q${x + k * 0.12},${y + k * 0.12} ${x},${y + k} Q${x - k * 0.12},${y + k * 0.12} ${x - k},${y} Q${x - k * 0.12},${y - k * 0.12} ${x},${y - k}Z`} fill={color} stroke={INK} strokeWidth={4} />;
};
export const Puff: React.FC<{x: number; y: number; t: number; r?: number; color?: string}> = ({x, y, t, r = 30, color = '#fff'}) => {
	if (t <= 0 || t >= 1) return null;
	return <circle cx={x + t * 20} cy={y - t * 120} r={r * (0.5 + t)} fill={color} opacity={(1 - t) * 0.7} />;
};
export const SpeedLines: React.FC<{y: number; dir?: number; f: number; n?: number; len?: number; spread?: number; x?: number}> = ({y, dir: d = 1, f, n = 6, len = 160, spread = 280, x = 0}) => (
	<g>
		{Array.from({length: n}, (_, i) => {
			const yy = y - spread / 2 + (i * spread) / (n - 1) + ((i * 37 + onTwos(f) * 5) % 30);
			const xx = x - d * (40 + ((i * 53 + onTwos(f) * 17) % 90));
			return <line key={i} x1={xx} y1={yy} x2={xx - d * len * (0.6 + ((i * 7) % 5) / 10)} y2={yy} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.75} />;
		})}
	</g>
);
