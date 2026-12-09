// Chalkboard + motion-graphics primitives for the Term 2 explainer.
import React from 'react';
import * as Lucide from 'lucide';
import {continueRender, delayRender, Easing, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';

export const FPS = 30;
export const C = {
	white: '#f4f1e8',
	yellow: '#f8d872',
	pink: '#f5a6c2',
	blue: '#96d6f4',
	green: '#aee6a4',
	orange: '#f7b97a',
	lilac: '#cdb6f5',
	red: '#f58e86',
	dim: 'rgba(244,241,232,0.55)',
};
export const PALETTE = [C.yellow, C.blue, C.pink, C.green, C.orange, C.lilac];
export const TF = '"Cabin Sketch", "Kalam", sans-serif';
export const BF = '"Kalam", sans-serif';
export const PF = '"Patrick Hand", "Kalam", sans-serif';

// ---------- assets ----------
export const useFonts = () => {
	const [handle] = React.useState(() => delayRender('fonts'));
	const [ready, setReady] = React.useState(false);
	React.useEffect(() => {
		const list: [string, string, string][] = [
			['Cabin Sketch', 'cabin-sketch-latin-700-normal.woff2', '700'],
			['Kalam', 'kalam-latin-400-normal.woff2', '400'],
			['Kalam', 'kalam-latin-700-normal.woff2', '700'],
			['Patrick Hand', 'patrick-hand-latin-400-normal.woff2', '400'],
		];
		Promise.all(
			list.map(([fam, file, w]) => new FontFace(fam, `url(${staticFile('fonts/' + file)})`, {weight: w}).load()),
		).then((faces) => {
			faces.forEach((f) => document.fonts.add(f));
			setReady(true);
			continueRender(handle);
		});
	}, [handle]);
	return ready;
};

const GRAIN = staticFile('term2/grain.png');
export const grain = (seed = 0, size = 360): React.CSSProperties => ({
	WebkitMaskImage: `url(${GRAIN})`,
	WebkitMaskSize: `${size}px`,
	WebkitMaskPosition: `${(seed * 137) % size}px ${(seed * 71) % size}px`,
});

// ---------- timing helpers ----------
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const prog = (f: number, at: number, dur: number, ease = Easing.out(Easing.cubic)) =>
	ease(clamp01((f - at) / Math.max(1, dur)));
export const pop = (f: number, at: number) =>
	f < at ? 0 : spring({frame: f - at, fps: FPS, config: {damping: 11, stiffness: 170, mass: 0.6}});
export const popStyle = (f: number, at: number, from = 0.6): React.CSSProperties => {
	const s = pop(f, at);
	return {transform: `scale(${from + (1 - from) * s})`, opacity: clamp01(s * 2.2)};
};

// seeded random
export const rnd = (seed: number) => {
	let a = (seed * 9301 + 49297) | 0;
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
};

// ---------- chalk text (written on word by word) ----------
type TextProps = {
	text: string;
	at: number;
	dur?: number;
	size?: number;
	color?: string;
	font?: 't' | 'b' | 'p';
	weight?: number;
	style?: React.CSSProperties;
	seed?: number;
	glow?: boolean;
};
export const ChalkText: React.FC<TextProps> = ({text, at, dur, size = 44, color = C.white, font = 'b', weight, style, seed = 1, glow = true}) => {
	const f = useCurrentFrame();
	const words = text.split(' ');
	const total = text.length;
	const D = dur ?? Math.min(40, Math.max(8, total * 0.9));
	let acc = 0;
	return (
		<div
			style={{
				fontFamily: font === 't' ? TF : font === 'p' ? PF : BF,
				fontWeight: weight ?? (font === 't' ? 700 : 400),
				fontSize: size,
				lineHeight: 1.18,
				color,
				textShadow: glow ? `0 0 ${size * 0.12}px ${color}66, 0 0 1px ${color}` : undefined,
				...grain(seed),
				...style,
			}}
		>
			{words.map((w, i) => {
				const st = at + (D * acc) / total;
				acc += w.length + 1;
				const p = clamp01((f - st) / Math.max(3, w.length * 1.1));
				return (
					<span
						key={i}
						style={{
							display: 'inline-block',
							marginRight: '0.26em',
							clipPath: `inset(-30% ${(1 - p) * 100}% -30% -8%)`,
							opacity: p > 0 ? 1 : 0,
						}}
					>
						{w}
					</span>
				);
			})}
		</div>
	);
};

// ---------- rough (hand-drawn) paths ----------
const wob = (r: () => number, a: number) => (r() - 0.5) * 2 * a;
export const roughLine = (x1: number, y1: number, x2: number, y2: number, seed = 1, amt = 3) => {
	const r = rnd(seed);
	const mx = (x1 + x2) / 2 + wob(r, amt * 1.5);
	const my = (y1 + y2) / 2 + wob(r, amt * 1.5);
	return `M${x1 + wob(r, amt)},${y1 + wob(r, amt)} Q${mx},${my} ${x2 + wob(r, amt)},${y2 + wob(r, amt)}`;
};
export const roughRect = (x: number, y: number, w: number, h: number, seed = 1, amt = 3) => {
	const r = rnd(seed);
	const o = () => wob(r, amt);
	const p = [
		[x + o(), y + o()],
		[x + w + o(), y + o()],
		[x + w + o(), y + h + o()],
		[x + o(), y + h + o()],
	];
	const seg = (a: number[], b: number[]) => `Q${(a[0] + b[0]) / 2 + o()},${(a[1] + b[1]) / 2 + o()} ${b[0]},${b[1]}`;
	return `M${p[0][0] - 6},${p[0][1] + o()} L${p[0][0]},${p[0][1]} ${seg(p[0], p[1])} ${seg(p[1], p[2])} ${seg(p[2], p[3])} ${seg(p[3], p[0])} L${p[0][0] + 10},${p[0][1] + o()}`;
};
export const roughEllipse = (cx: number, cy: number, rx: number, ry: number, seed = 1) => {
	const r = rnd(seed);
	const n = 26;
	const pts: string[] = [];
	const a0 = r() * Math.PI * 2;
	for (let i = 0; i <= n + 3; i++) {
		const a = a0 + (i / n) * Math.PI * 2;
		const k = 1 + wob(r, 0.04) + (i / n) * 0.05;
		pts.push(`${cx + Math.cos(a) * rx * k},${cy + Math.sin(a) * ry * k}`);
	}
	return 'M' + pts.join(' L');
};
export const arrowPath = (x1: number, y1: number, x2: number, y2: number, seed = 1, bend = 0) => {
	const r = rnd(seed);
	const dx = x2 - x1;
	const dy = y2 - y1;
	const len = Math.hypot(dx, dy) || 1;
	const nx = -dy / len;
	const ny = dx / len;
	const cx = (x1 + x2) / 2 + nx * bend + wob(r, 3);
	const cy = (y1 + y2) / 2 + ny * bend + wob(r, 3);
	// head direction from control point to tip
	const hx = x2 - cx;
	const hy = y2 - cy;
	const hl = Math.hypot(hx, hy) || 1;
	const ux = hx / hl;
	const uy = hy / hl;
	const s = Math.min(26, len * 0.3);
	const l1 = `M${x2 - ux * s - uy * s * 0.6},${y2 - uy * s + ux * s * 0.6} L${x2},${y2} L${x2 - ux * s + uy * s * 0.6},${y2 - uy * s - ux * s * 0.6}`;
	return {body: `M${x1},${y1} Q${cx},${cy} ${x2},${y2}`, head: l1};
};

// SVG overlay covering the whole 1920x1080 frame
export const Svg: React.FC<{children: React.ReactNode; seed?: number; style?: React.CSSProperties}> = ({children, seed = 3, style}) => (
	<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...grain(seed), ...style}}>
		{children}
	</svg>
);

export const Draw: React.FC<{d: string; at: number; dur?: number; color?: string; w?: number; opacity?: number}> = ({d, at, dur = 14, color = C.white, w = 4, opacity = 1}) => {
	const f = useCurrentFrame();
	const p = prog(f, at, dur, Easing.inOut(Easing.quad));
	if (p <= 0) return null;
	return (
		<path
			d={d}
			pathLength={1}
			fill="none"
			stroke={color}
			strokeWidth={w}
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeDasharray="1 1"
			strokeDashoffset={1 - p}
			opacity={opacity}
			style={{filter: `drop-shadow(0 0 3px ${color}55)`}}
		/>
	);
};

export const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; at: number; color?: string; w?: number; bend?: number; seed?: number; dur?: number}> = ({x1, y1, x2, y2, at, color = C.white, w = 5, bend = 0, seed = 1, dur = 12}) => {
	const a = arrowPath(x1, y1, x2, y2, seed, bend);
	return (
		<>
			<Draw d={a.body} at={at} dur={dur} color={color} w={w} />
			<Draw d={a.head} at={at + dur - 2} dur={6} color={color} w={w} />
		</>
	);
};

// ---------- icons (lucide, drawn on like chalk) ----------
type IconNode = [string, Record<string, string | number>][];
export const Icon: React.FC<{name: string; at: number; size?: number; color?: string; dur?: number; w?: number; style?: React.CSSProperties; seed?: number}> = ({name, at, size = 90, color = C.white, dur = 16, w = 1.7, style, seed = 5}) => {
	const f = useCurrentFrame();
	const node = (Lucide as unknown as Record<string, IconNode>)[name];
	if (!node) throw new Error('No icon ' + name);
	const p = prog(f, at, dur, Easing.inOut(Easing.quad));
	return (
		<svg width={size} height={size} viewBox="-1 -1 26 26" style={{overflow: 'visible', ...grain(seed, 200), ...style}}>
			<g fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" style={{filter: `drop-shadow(0 0 1px ${color}88)`}}>
				{node.map(([tag, attrs], i) =>
					React.createElement(tag, {
						key: i,
						...attrs,
						pathLength: 1,
						strokeDasharray: '1 1',
						strokeDashoffset: 1 - p,
						opacity: p > 0 ? 1 : 0,
					}),
				)}
			</g>
		</svg>
	);
};

// ---------- motion graphic pieces ----------
// Chalk card: rough outline + faint tinted fill
export const Card: React.FC<{x: number; y: number; w: number; h: number; at: number; color?: string; fill?: number; seed?: number; children?: React.ReactNode; active?: number; lw?: number}> = ({
	x,
	y,
	w,
	h,
	at,
	color = C.white,
	fill = 0.07,
	seed = 1,
	children,
	active = 0,
	lw = 3.5,
}) => {
	const f = useCurrentFrame();
	const s = pop(f, at);
	if (f < at) return null;
	const sc = 0.88 + 0.12 * s + active * 0.035;
	return (
		<div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${sc})`, opacity: clamp01(s * 2)}}>
			<div
				style={{
					position: 'absolute',
					inset: 0,
					borderRadius: 18,
					background: `${color}`,
					opacity: fill + active * 0.08,
					...grain(seed + 7, 300),
				}}
			/>
			{active > 0 && (
				<div style={{position: 'absolute', inset: -14, borderRadius: 26, boxShadow: `0 0 40px 6px ${color}`, opacity: active * 0.28}} />
			)}
			<svg width={w + 20} height={h + 20} viewBox={`-10 -10 ${w + 20} ${h + 20}`} style={{position: 'absolute', left: -10, top: -10, overflow: 'visible', ...grain(seed, 300)}}>
				<Draw d={roughRect(2, 2, w - 4, h - 4, seed, 3)} at={at} dur={14} color={color} w={lw} />
			</svg>
			<div style={{position: 'absolute', inset: 0}}>{children}</div>
		</div>
	);
};

// Numbered chalk badge
export const Badge: React.FC<{n: number | string; at: number; color?: string; size?: number; style?: React.CSSProperties}> = ({n, at, color = C.yellow, size = 54, style}) => {
	const f = useCurrentFrame();
	return (
		<div style={{position: 'absolute', width: size, height: size, ...popStyle(f, at, 0.3), ...style}}>
			<svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{position: 'absolute', overflow: 'visible', ...grain(4, 200)}}>
				<Draw d={roughEllipse(size / 2, size / 2, size / 2 - 3, size / 2 - 3, Number(n) || 3)} at={at} dur={10} color={color} w={3.5} />
			</svg>
			<div
				style={{
					position: 'absolute',
					inset: 0,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					fontFamily: TF,
					fontWeight: 700,
					fontSize: size * 0.56,
					color,
					...grain(2, 200),
				}}
			>
				{n}
			</div>
		</div>
	);
};

// Pill chip with icon + label
export const Chip: React.FC<{label: string; icon?: string; at: number; color?: string; size?: number; style?: React.CSSProperties; active?: number}> = ({label, icon, at, color = C.yellow, size = 40, style, active = 0}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	return (
		<div
			style={{
				position: 'relative',
				display: 'flex',
				alignItems: 'center',
				gap: size * 0.3,
				padding: `${size * 0.22}px ${size * 0.55}px`,
				borderRadius: 999,
				border: `3px solid ${color}`,
				background: `${color}${active ? '30' : '14'}`,
				boxShadow: active ? `0 0 28px ${color}66` : undefined,
				whiteSpace: 'nowrap',
				...popStyle(f, at, 0.5),
				...style,
			}}
		>
			{icon && <Icon name={icon} at={at + 2} size={size * 1.15} color={color} dur={12} />}
			<span style={{fontFamily: BF, fontWeight: 700, fontSize: size, color: C.white, ...grain(9, 260)}}>{label}</span>
		</div>
	);
};

export const ease = interpolate;
