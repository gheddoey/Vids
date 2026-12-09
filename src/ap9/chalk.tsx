// Chalkboard motion-design primitives. Every element takes `at` (seconds, global VO time)
// and reads the current time from TimeCtx, so scenes are plain element trees.
import React, {createContext, useContext} from 'react';

export const C = {
	white: '#f4f1e6',
	yellow: '#ffe27a',
	pink: '#ff9fc4',
	blue: '#90d4ff',
	green: '#aee8a4',
	orange: '#ffbb7d',
	red: '#ff7f72',
	purple: '#cdb2ff',
	dim: 'rgba(244,241,230,0.55)',
};
export const HAND = 'Kalam';
export const SKETCH = 'CabinSketch';

type TimeInfo = {t: number; minAt: number; outAt: number};
const TimeCtx = createContext<TimeInfo>({t: 0, minAt: -1e9, outAt: 1e9});
export const TimeProvider = TimeCtx.Provider;
export const useT = () => useContext(TimeCtx);

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const E = {
	out: (x: number) => 1 - Math.pow(1 - x, 3),
	inOut: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
	back: (x: number) => {
		const c1 = 2.0;
		const c3 = c1 + 1;
		return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
	},
};
export const prog = (t: number, at: number, dur: number) => clamp01((t - at) / Math.max(dur, 1e-3));

// Resolve an element's start: never before the scene's minAt.
// ...and late cues are pulled earlier so they finish before the scene leaves.
const useAt = (at: number, dur = 0.7) => {
	const {t, minAt, outAt} = useT();
	return {t, at: Math.min(Math.max(at, minAt), outAt - dur)};
};

// Optional exit: fade + shrink when `out` given.
const outStyle = (t: number, out?: number): React.CSSProperties => {
	if (out === undefined) return {};
	const p = prog(t, out, 0.3);
	return {opacity: 1 - p, transform: `scale(${1 - 0.08 * p})`};
};

// ---------- deterministic roughness ----------
const hash = (s: string) => {
	let h = 2166136261;
	for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
	return () => {
		h = Math.imul(h ^ (h >>> 15), 2246822507);
		h = Math.imul(h ^ (h >>> 13), 3266489909);
		h ^= h >>> 16;
		return (h >>> 0) / 4294967296 - 0.5;
	};
};

export const roughLine = (x1: number, y1: number, x2: number, y2: number, amt = 1) => {
	const r = hash(`${x1},${y1},${x2},${y2}`);
	const len = Math.hypot(x2 - x1, y2 - y1);
	const j = Math.min(6, len * 0.02) * amt;
	const mx = (x1 + x2) / 2 + r() * j * 2;
	const my = (y1 + y2) / 2 + r() * j * 2;
	return `M${x1 + r() * j},${y1 + r() * j} Q${mx},${my} ${x2 + r() * j},${y2 + r() * j}`;
};

export const roughRect = (x: number, y: number, w: number, h: number) => {
	const r = hash(`${x}${y}${w}${h}`);
	const o = 7;
	const p = (a: number, b: number) => `${a + r() * 3},${b + r() * 3}`;
	return (
		`M${p(x - o * 0.4, y)} Q${p(x + w / 2, y - 3)} ${p(x + w + o * 0.3, y)} ` +
		`M${p(x + w, y - o * 0.3)} Q${p(x + w + 3, y + h / 2)} ${p(x + w, y + h + o * 0.4)} ` +
		`M${p(x + w + o * 0.3, y + h)} Q${p(x + w / 2, y + h + 3)} ${p(x - o * 0.3, y + h)} ` +
		`M${p(x, y + h + o * 0.3)} Q${p(x - 3, y + h / 2)} ${p(x, y - o * 0.5)}`
	);
};

export const roughEllipse = (cx: number, cy: number, rx: number, ry: number) => {
	const r = hash(`${cx}${cy}${rx}${ry}`);
	const pts: string[] = [];
	const n = 26;
	for (let i = 0; i <= n + 3; i++) {
		const a = -Math.PI * 0.75 + (i / n) * Math.PI * 2;
		const k = 1 + r() * 0.05 + (i > n ? 0.06 : 0);
		pts.push(`${(cx + Math.cos(a) * rx * k).toFixed(1)},${(cy + Math.sin(a) * ry * k).toFixed(1)}`);
	}
	return `M${pts[0]} L${pts.slice(1).join(' ')}`;
};

// ---------- text ----------
type WProps = {
	at: number;
	x: number;
	y: number;
	children: React.ReactNode;
	size?: number;
	color?: string;
	font?: 'hand' | 'sketch';
	weight?: number;
	align?: 'left' | 'center' | 'right';
	dur?: number;
	out?: number;
	rot?: number;
	w?: number;
	lh?: number;
};

const textLen = (n: React.ReactNode): number =>
	typeof n === 'string' || typeof n === 'number' ? String(n).length : Array.isArray(n) ? n.reduce((a, b) => a + textLen(b), 0) : 8;

export const writeDur = (len: number) => Math.min(1.5, 0.22 + len * 0.028);

// Chalk text that writes on left-to-right.
export const W: React.FC<WProps> = ({at: at0, x, y, children, size = 52, color = C.white, font = 'hand', weight = 400, align = 'left', dur, out, rot = 0, w, lh = 1.15}) => {
	const d = dur ?? writeDur(textLen(children));
	const {t, at} = useAt(at0, d);
	const p = E.inOut(prog(t, at, d));
	if (t < at) return null;
	const tx = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0';
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				transform: `translate(${tx}, -50%) rotate(${rot}deg)`,
				opacity: outStyle(t, out).opacity,
			}}
		>
			<div
				style={{
					transform: outStyle(t, out).transform,
					fontFamily: font === 'sketch' ? SKETCH : HAND,
					fontWeight: font === 'sketch' ? 700 : weight,
					fontSize: size,
					lineHeight: lh,
					color,
					whiteSpace: w ? 'normal' : 'nowrap',
					width: w,
					textAlign: align,
					textShadow: `0 0 3px ${color}55`,
					clipPath: `inset(-30% ${(1 - p) * 100}% -30% -5%)`,
				}}
			>
				{children}
			</div>
		</div>
	);
};

// ---------- strokes ----------
type PathProps = {at: number; d: string; color?: string; width?: number; dur?: number; out?: number; dash?: boolean; fill?: string};

export const Svg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>
		{children}
	</svg>
);

export const Stroke: React.FC<PathProps> = ({at: at0, d, color = C.white, width = 5, dur = 0.5, out, dash, fill}) => {
	const {t, at} = useAt(at0);
	if (t < at) return null;
	const p = E.out(prog(t, at, dur));
	const o = out !== undefined ? 1 - prog(t, out, 0.3) : 1;
	return (
		<g opacity={o}>
			{fill ? <path d={d} fill={fill} opacity={p * 0.9} stroke="none" /> : null}
			<path
				d={d}
				fill="none"
				stroke={color}
				strokeWidth={width}
				strokeLinecap="round"
				strokeLinejoin="round"
				pathLength={1}
				strokeDasharray={dash ? undefined : '1 1'}
				strokeDashoffset={dash ? undefined : 1 - p}
				style={dash ? {strokeDasharray: `${width * 2.5} ${width * 2.5}`, opacity: p} : undefined}
			/>
		</g>
	);
};

export const Line: React.FC<{at: number; x1: number; y1: number; x2: number; y2: number; color?: string; width?: number; dur?: number; out?: number; dash?: boolean}> = (p) => (
	<Svg>
		<Stroke {...p} d={roughLine(p.x1, p.y1, p.x2, p.y2)} dur={p.dur ?? 0.4} />
	</Svg>
);

export const Box: React.FC<{at: number; x: number; y: number; w: number; h: number; color?: string; width?: number; out?: number; fill?: string}> = ({at, x, y, w, h, color = C.white, width = 4, out, fill}) => {
	const {t} = useT();
	return (
		<>
			{fill && t >= at ? (
				<div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: fill, borderRadius: 10, opacity: prog(t, at, 0.5) * (out !== undefined ? 1 - prog(t, out, 0.3) : 1)}} />
			) : null}
			<Svg>
				<Stroke at={at} d={roughRect(x, y, w, h)} color={color} width={width} dur={0.6} out={out} />
			</Svg>
		</>
	);
};

export const Ring: React.FC<{at: number; cx: number; cy: number; rx: number; ry: number; color?: string; width?: number; out?: number}> = ({at, cx, cy, rx, ry, color = C.yellow, width = 5, out}) => (
	<Svg>
		<Stroke at={at} d={roughEllipse(cx, cy, rx, ry)} color={color} width={width} dur={0.45} out={out} />
	</Svg>
);

export const Under: React.FC<{at: number; x: number; y: number; w: number; color?: string; out?: number}> = ({at, x, y, w, color = C.yellow, out}) => {
	const r = hash(`u${x}${y}${w}`);
	const d = `M${x},${y} C${x + w * 0.3},${y + 6 + r() * 4} ${x + w * 0.6},${y - 5} ${x + w},${y + 3 + r() * 4}`;
	return (
		<Svg>
			<Stroke at={at} d={d} color={color} width={5} dur={0.35} out={out} />
		</Svg>
	);
};

export const Arrow: React.FC<{at: number; x1: number; y1: number; x2: number; y2: number; bend?: number; color?: string; width?: number; dur?: number; out?: number; dash?: boolean}> = ({
	at,
	x1,
	y1,
	x2,
	y2,
	bend = 0,
	color = C.white,
	width = 5,
	dur = 0.45,
	out,
	dash,
}) => {
	const {t} = useT();
	const mx = (x1 + x2) / 2 - (y2 - y1) * bend;
	const my = (y1 + y2) / 2 + (x2 - x1) * bend;
	const ang = Math.atan2(y2 - my, x2 - mx);
	const hl = 22 + width * 1.5;
	const a1 = ang + Math.PI * 0.82;
	const a2 = ang - Math.PI * 0.82;
	const head = `M${x2 + Math.cos(a1) * hl},${y2 + Math.sin(a1) * hl} L${x2},${y2} L${x2 + Math.cos(a2) * hl},${y2 + Math.sin(a2) * hl}`;
	return (
		<Svg>
			<Stroke at={at} d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} color={color} width={width} dur={dur} out={out} dash={dash} />
			{t >= at + dur * 0.85 ? <Stroke at={at + dur * 0.85} d={head} color={color} width={width} dur={0.15} out={out} /> : null}
		</Svg>
	);
};

export const Check: React.FC<{at: number; x: number; y: number; s?: number; color?: string; out?: number}> = ({at, x, y, s = 50, color = C.green, out}) => (
	<Svg>
		<Stroke at={at} d={`M${x - s * 0.5},${y} L${x - s * 0.1},${y + s * 0.4} L${x + s * 0.6},${y - s * 0.5}`} color={color} width={8} dur={0.3} out={out} />
	</Svg>
);

export const Cross: React.FC<{at: number; x: number; y: number; s?: number; color?: string; out?: number}> = ({at, x, y, s = 50, color = C.red, out}) => (
	<Svg>
		<Stroke at={at} d={`M${x - s / 2},${y - s / 2} L${x + s / 2},${y + s / 2} M${x + s / 2},${y - s / 2} L${x - s / 2},${y + s / 2}`} color={color} width={8} dur={0.3} out={out} />
	</Svg>
);

// ---------- motion wrappers ----------
export const Pop: React.FC<{at: number; x: number; y: number; children: React.ReactNode; out?: number; dur?: number; rot?: number; float?: number}> = ({at: at0, x, y, children, out, dur = 0.45, rot = 0, float = 0}) => {
	const {t, at} = useAt(at0);
	if (t < at) return null;
	const p = prog(t, at, dur);
	const s = E.back(p);
	const o = out !== undefined ? 1 - prog(t, out, 0.3) : 1;
	const so = out !== undefined ? 1 - 0.3 * prog(t, out, 0.3) : 1;
	const bob = float ? Math.sin((t - at) * 2.2 + x * 0.01) * float : 0;
	return (
		<div style={{position: 'absolute', left: x, top: y + bob, transform: `translate(-50%,-50%) scale(${s * so}) rotate(${rot + (1 - p) * -12}deg)`, opacity: Math.min(1, p * 3) * o}}>
			{children}
		</div>
	);
};

// Slide-in from a direction.
export const Slide: React.FC<{at: number; x: number; y: number; from?: 'left' | 'right' | 'up' | 'down'; children: React.ReactNode; out?: number}> = ({at: at0, x, y, from = 'down', children, out}) => {
	const {t, at} = useAt(at0);
	if (t < at) return null;
	const p = E.out(prog(t, at, 0.5));
	const d = (1 - p) * 120;
	const [dx, dy] = from === 'left' ? [-d, 0] : from === 'right' ? [d, 0] : from === 'up' ? [0, -d] : [0, d];
	const o = out !== undefined ? 1 - prog(t, out, 0.3) : 1;
	return <div style={{position: 'absolute', left: x + dx, top: y + dy, transform: 'translate(-50%,-50%)', opacity: p * o}}>{children}</div>;
};

// Number that counts up.
export const Count: React.FC<{at: number; x: number; y: number; to: number; from?: number; dec?: number; size?: number; color?: string; prefix?: string; suffix?: string; dur?: number; align?: 'left' | 'center'}> = ({
	at: at0,
	x,
	y,
	to,
	from = 0,
	dec = 0,
	size = 80,
	color = C.yellow,
	prefix = '',
	suffix = '',
	dur = 0.8,
	align = 'center',
}) => {
	const {t, at} = useAt(at0);
	if (t < at) return null;
	const p = E.out(prog(t, at, dur));
	const v = from + (to - from) * p;
	const s = 1 + 0.25 * Math.sin(Math.PI * prog(t, at + dur, 0.25));
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				transform: `translate(${align === 'center' ? '-50%' : '0'},-50%) scale(${s})`,
				fontFamily: HAND,
				fontWeight: 700,
				fontSize: size,
				color,
				textShadow: `0 0 4px ${color}66`,
				whiteSpace: 'nowrap',
			}}
		>
			{prefix}
			{v.toFixed(dec)}
			{suffix}
		</div>
	);
};

// Chip: rounded label with chalk border.
export const Chip: React.FC<{at: number; x: number; y: number; children: React.ReactNode; color?: string; size?: number; out?: number; rot?: number}> = ({at, x, y, children, color = C.white, size = 40, out, rot = 0}) => (
	<Pop at={at} x={x} y={y} out={out} rot={rot}>
		<div
			style={{
				fontFamily: HAND,
				fontWeight: 700,
				fontSize: size,
				color,
				padding: `${size * 0.12}px ${size * 0.5}px`,
				border: `4px solid ${color}`,
				borderRadius: size,
				whiteSpace: 'nowrap',
				textShadow: `0 0 3px ${color}55`,
				boxShadow: `0 0 4px ${color}44`,
			}}
		>
			{children}
		</div>
	</Pop>
);

// Fraction formula row: lhs = num/den tail. Writes on as one wipe.
export const Frac: React.FC<{at: number; x: number; y: number; lhs?: string; num: string; den: string; tail?: string; size?: number; color?: string; dur?: number; out?: number; numColor?: string; denColor?: string}> = ({
	at: at0,
	x,
	y,
	lhs,
	num,
	den,
	tail = '× 100',
	size = 46,
	color = C.white,
	dur = 1.1,
	out,
	numColor,
	denColor,
}) => {
	const {t, at} = useAt(at0);
	if (t < at) return null;
	const p = E.inOut(prog(t, at, dur));
	const o = out !== undefined ? 1 - prog(t, out, 0.3) : 1;
	const st: React.CSSProperties = {fontFamily: HAND, fontWeight: 700, fontSize: size, color, textShadow: `0 0 3px ${color}55`, whiteSpace: 'nowrap'};
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o}}>
			<div style={{display: 'flex', alignItems: 'center', gap: size * 0.4, clipPath: `inset(-40% ${(1 - p) * 100}% -40% -5%)`}}>
				{lhs ? <div style={st}>{lhs}</div> : null}
				<div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
					<div style={{...st, color: numColor ?? color, fontSize: size * 0.85}}>{num}</div>
					<div style={{height: 5, alignSelf: 'stretch', background: color, borderRadius: 3, margin: '2px 0', opacity: 0.9}} />
					<div style={{...st, color: denColor ?? color, fontSize: size * 0.85}}>{den}</div>
				</div>
				{tail ? <div style={st}>{tail}</div> : null}
			</div>
		</div>
	);
};

// Simple table: rows revealed at times.
export const Table: React.FC<{at: number; x: number; y: number; cols: number[]; rowH?: number; rows: {at?: number; cells: string[]; color?: string}[]; size?: number; head?: boolean; out?: number}> = ({
	at,
	x,
	y,
	cols,
	rowH = 64,
	rows,
	size = 40,
	head = true,
	out,
}) => {
	const W0 = cols.reduce((a, b) => a + b, 0);
	const H0 = rows.length * rowH;
	let cx = x;
	const vlines = cols.slice(0, -1).map((c) => (cx += c));
	return (
		<>
			<Svg>
				<Stroke at={at} d={roughRect(x, y, W0, H0)} width={4} dur={0.6} out={out} />
				{vlines.map((vx, i) => (
					<Stroke key={i} at={at + 0.2} d={roughLine(vx, y, vx, y + H0)} width={3} dur={0.4} out={out} />
				))}
				{rows.slice(0, -1).map((_, i) => (
					<Stroke key={'h' + i} at={rows[i + 1].at ?? at + 0.3} d={roughLine(x, y + (i + 1) * rowH, x + W0, y + (i + 1) * rowH)} width={i === 0 && head ? 4 : 2.5} dur={0.35} out={out} />
				))}
			</Svg>
			{rows.map((r, i) => {
				let px = x;
				return r.cells.map((c, j) => {
					const left = px;
					px += cols[j];
					return (
						<W key={`${i}-${j}`} at={(r.at ?? at + 0.3) + j * 0.12} x={left + cols[j] / 2} y={y + i * rowH + rowH / 2} size={size} align="center" weight={i === 0 && head ? 700 : 400} color={r.color ?? (i === 0 && head ? C.yellow : C.white)} out={out}>
							{c}
						</W>
					);
				});
			})}
		</>
	);
};

// Price-quantity graph. Curves in normalized coords (0..1, y up).
export type Curve = {at: number; pts: [number, number][]; color?: string; label?: string; labelAt?: [number, number]; out?: number; dash?: boolean};
export const Graph: React.FC<{
	at: number;
	x: number;
	y: number;
	w: number;
	h: number;
	curves?: Curve[];
	xl?: string;
	yl?: string;
	dots?: {at: number; p?: [number, number]; on?: [number, number]; color?: string; label?: string; guides?: boolean; out?: number}[];
	hlines?: {at: number; v: number; color?: string; label?: string; out?: number}[];
	out?: number;
}> = ({at, x, y, w, h, curves = [], xl = 'Q', yl = 'P', dots = [], hlines = [], out}) => {
	const {t} = useT();
	const X = (u: number) => x + u * w;
	const Y = (v: number) => y + h - v * h;
	const path = (pts: [number, number][]) => {
		if (pts.length === 2) {
			const [a, b] = pts;
			const mx = (a[0] + b[0]) / 2;
			const my = (a[1] + b[1]) / 2;
			const bow = (b[1] - a[1]) * -0.08;
			return `M${X(a[0])},${Y(a[1])} Q${X(mx + bow * 0.2)},${Y(my - Math.abs(bow))} ${X(b[0])},${Y(b[1])}`;
		}
		return 'M' + pts.map(([u, v]) => `${X(u)},${Y(v)}`).join(' L');
	};
	const qpt = (pts: [number, number][], s: number): [number, number] => {
		const [a, b] = [pts[0], pts[pts.length - 1]];
		const bow = (b[1] - a[1]) * -0.08;
		const ctl: [number, number] = [(a[0] + b[0]) / 2 + bow * 0.2, (a[1] + b[1]) / 2 - Math.abs(bow)];
		const k = 1 - s;
		return [k * k * a[0] + 2 * k * s * ctl[0] + s * s * b[0], k * k * a[1] + 2 * k * s * ctl[1] + s * s * b[1]];
	};
	dots = dots.map((d) => ({...d, p: d.on ? qpt(curves[d.on[0]].pts, d.on[1]) : d.p}));
	return (
		<>
			<Svg>
				<Stroke at={at} d={`M${x},${y - 10} L${x},${y + h} L${x + w + 10},${y + h}`} width={5} dur={0.6} out={out} />
				<Stroke at={at + 0.4} d={`M${x - 14},${y + 12} L${x},${y - 12} L${x + 14},${y + 12} M${x + w - 12},${y + h - 14} L${x + w + 12},${y + h} L${x + w - 12},${y + h + 14}`} width={5} dur={0.2} out={out} />
				{hlines.map((l, i) => (
					<Stroke key={'hl' + i} at={l.at} d={roughLine(x, Y(l.v), x + w, Y(l.v))} color={l.color ?? C.orange} width={4} dur={0.45} out={l.out ?? out} dash />
				))}
				{curves.map((c, i) => (
					<Stroke key={i} at={c.at} d={path(c.pts)} color={c.color ?? C.blue} width={6} dur={0.7} out={c.out ?? out} dash={c.dash} />
				))}
				{dots.map((d, i) =>
					d.guides ? (
						<React.Fragment key={'g' + i}>
							<Stroke at={d.at} d={`M${X(d.p![0])},${Y(d.p![1])} L${X(d.p![0])},${y + h}`} color={C.dim} width={3} dur={0.3} out={d.out ?? out} dash />
							<Stroke at={d.at} d={`M${X(d.p![0])},${Y(d.p![1])} L${x},${Y(d.p![1])}`} color={C.dim} width={3} dur={0.3} out={d.out ?? out} dash />
						</React.Fragment>
					) : null,
				)}
			</Svg>
			<W at={at + 0.3} x={x - 30} y={y - 5} size={44} align="right" weight={700} color={C.yellow} out={out}>
				{yl}
			</W>
			<W at={at + 0.3} x={x + w + 20} y={y + h + 40} size={44} align="center" weight={700} color={C.yellow} out={out}>
				{xl}
			</W>
			{curves.map((c, i) =>
				c.label ? (
					<W key={'l' + i} at={c.at + 0.5} x={X(c.labelAt ? c.labelAt[0] : c.pts[c.pts.length - 1][0]) + 16} y={Y(c.labelAt ? c.labelAt[1] : c.pts[c.pts.length - 1][1])} size={40} weight={700} color={c.color ?? C.blue} out={c.out ?? out}>
						{c.label}
					</W>
				) : null,
			)}
			{hlines.map((l, i) =>
				l.label ? (
					<W key={'hll' + i} at={l.at + 0.3} x={x + w + 16} y={Y(l.v)} size={34} weight={700} color={l.color ?? C.orange} out={l.out ?? out}>
						{l.label}
					</W>
				) : null,
			)}
			{dots.map((d, i) => {
				if (t < d.at) return null;
				const p = E.back(prog(t, d.at, 0.35));
				const o = (d.out ?? out) !== undefined ? 1 - prog(t, (d.out ?? out) as number, 0.3) : 1;
				return (
					<React.Fragment key={'d' + i}>
						<div style={{position: 'absolute', left: X(d.p![0]) - 13, top: Y(d.p![1]) - 13, width: 26, height: 26, borderRadius: 13, background: d.color ?? C.yellow, transform: `scale(${p})`, opacity: o, boxShadow: `0 0 10px ${d.color ?? C.yellow}`}} />
						{d.label ? (
							<W at={d.at + 0.2} x={X(d.p![0]) + 24} y={Y(d.p![1]) - 34} size={36} weight={700} color={d.color ?? C.yellow} out={d.out ?? out}>
								{d.label}
							</W>
						) : null}
					</React.Fragment>
				);
			})}
		</>
	);
};
