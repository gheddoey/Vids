import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame} from 'remotion';
import timing from './timing.json';

export const FPS = 30;
export const W = 1920;
export const H = 1080;
type Word = {w: string; s: number; e: number};
type Line = {text: string; s: number; e: number; words: Word[]};
export const T = timing as {duration: number; lines: Line[]};
export const sec = (s: number) => Math.round(s * FPS);
export const TOTAL = sec(T.duration + 1.2);

export const norm = (w: string) => w.toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9]/g, '');

// ---------- Themes ----------
export type Theme = {bg1: string; bg2: string; accent: string; accent2: string; chapter: number; name: string; stars?: boolean};
export const THEMES: Record<string, Theme> = {
	intro: {bg1: '#0a0f24', bg2: '#1d2357', accent: '#ffd23f', accent2: '#7cc4ff', chapter: 0, name: 'Term exam review', stars: true},
	space: {bg1: '#070b1f', bg2: '#18204f', accent: '#7cc4ff', accent2: '#ffd23f', chapter: 1, name: 'Outer space', stars: true},
	rocks: {bg1: '#0b0a1f', bg2: '#2a1c4f', accent: '#ff9f68', accent2: '#7cc4ff', chapter: 2, name: 'Space rocks & dwarf planets', stars: true},
	layers: {bg1: '#1a0c06', bg2: '#4a2210', accent: '#ffa64d', accent2: '#ffe08a', chapter: 3, name: 'Layer by layer'},
	waves: {bg1: '#101018', bg2: '#2c2540', accent: '#ffd23f', accent2: '#ff6b6b', chapter: 4, name: 'Seismic waves'},
	lens: {bg1: '#07060f', bg2: '#2a1245', accent: '#c78bff', accent2: '#7cc4ff', chapter: 5, name: 'Space through the lens', stars: true},
	bio: {bg1: '#06140d', bg2: '#134a30', accent: '#6ee7a1', accent2: '#ffd23f', chapter: 6, name: 'Biodiversity & species'},
	eco: {bg1: '#031419', bg2: '#0b4652', accent: '#4fe0cf', accent2: '#ffd23f', chapter: 7, name: 'Ecosystems of the Philippines'},
	quiz: {bg1: '#140a1f', bg2: '#3b1650', accent: '#ffd23f', accent2: '#4fe0cf', chapter: 8, name: 'Lightning round'},
};

// ---------- Scene context: word-synced timing ----------
type Ctx = {start: number; lines: number[]; theme: Theme; misses: string[]};
export const SceneCtx = createContext<Ctx>({start: 0, lines: [0], theme: THEMES.intro, misses: []});

export const useScene = () => {
	const c = useContext(SceneCtx);
	const f = useCurrentFrame();
	const words: Word[] = c.lines.flatMap((i) => T.lines[i].words);
	const lineStart = (k = 0) => sec(T.lines[c.lines[k]].s) - c.start;
	const lineEnd = (k = 0) => sec(T.lines[c.lines[k]].e) - c.start;
	// Frame (relative to the scene) when the n-th occurrence of `key` is spoken.
	const at = (key: string, n = 0, line?: number): number => {
		const toks = key.split(' ').map((k) => k.endsWith('*') ? {p: norm(k), pre: true} : {p: norm(k), pre: false});
		const pool = line === undefined ? words : T.lines[c.lines[line]].words;
		let hit = 0;
		for (let i = 0; i + toks.length <= pool.length; i++) {
			const ok = toks.every((t, j) => {
				const w = norm(pool[i + j].w);
				return t.pre ? w.startsWith(t.p) : w === t.p;
			});
			if (ok) {
				if (hit === n) return sec(pool[i].s) - c.start;
				hit++;
			}
		}
		c.misses.push(key);
		return 0;
	};
	// First occurrence of `key` spoken at or after frame `from`.
	const after = (key: string, from: number): number => {
		for (let n = 0; n < 40; n++) {
			const before = c.misses.length;
			const v = at(key, n);
			if (c.misses.length > before) {
				c.misses.pop();
				break;
			}
			if (v >= from) return v;
		}
		c.misses.push(key + '@' + from);
		return 0;
	};
	const dur = (c.lines.length ? sec(T.lines[c.lines[c.lines.length - 1]].e) : 0) - c.start;
	return {f, at, after, lineStart, lineEnd, theme: c.theme, dur};
};

// ---------- Animation helpers ----------
export const pop = (f: number, at: number, damping = 13) =>
	at < 0 ? 0 : spring({frame: f - at, fps: FPS, config: {damping, mass: 0.6, stiffness: 140}});
export const ease = (f: number, a: number, b: number, from = 0, to = 1) =>
	interpolate(f, [a, b], [from, to], {easing: Easing.inOut(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
export const lin = (f: number, a: number, b: number, from = 0, to = 1) =>
	interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
export const appear = (f: number, at: number, dy = 30): React.CSSProperties => {
	const p = pop(f, at);
	return {opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * dy}px) scale(${0.85 + 0.15 * p})`};
};
export const onTwos = (f: number) => f - (f % 2);

export const FONT = 'Inter, "Noto Color Emoji", sans-serif';
export const DISPLAY = '"Inter Display", Inter, "Noto Color Emoji", sans-serif';

// ---------- Background ----------
const rand = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
export const Stars: React.FC<{n?: number; drift?: number}> = ({n = 140, drift = 0.15}) => {
	const f = useCurrentFrame();
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
			{Array.from({length: n}, (_, i) => {
				const x = (rand(i) * W + f * drift * (0.3 + rand(i + 9))) % W;
				const y = rand(i + 3) * H;
				const r = 0.6 + rand(i + 5) * 1.8;
				const tw = 0.45 + 0.55 * Math.abs(Math.sin(f / 30 + i));
				return <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={tw * (0.35 + rand(i + 7) * 0.6)} />;
			})}
		</svg>
	);
};

export const Bg: React.FC<{theme: Theme}> = ({theme}) => {
	const f = useCurrentFrame();
	const bx = 50 + 8 * Math.sin(f / 200);
	return (
		<AbsoluteFill style={{background: `radial-gradient(ellipse at ${bx}% 30%, ${theme.bg2} 0%, ${theme.bg1} 70%)`}}>
			{theme.stars ? <Stars /> : <Blobs theme={theme} />}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
		</AbsoluteFill>
	);
};

const Blobs: React.FC<{theme: Theme}> = ({theme}) => {
	const f = useCurrentFrame();
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.18}}>
			{Array.from({length: 7}, (_, i) => (
				<circle
					key={i}
					cx={rand(i) * W + 40 * Math.sin(f / 90 + i)}
					cy={rand(i + 2) * H + 30 * Math.cos(f / 110 + i)}
					r={120 + rand(i + 4) * 220}
					fill={i % 2 ? theme.accent : theme.bg2}
					opacity={0.25}
				/>
			))}
		</svg>
	);
};

// ---------- Text & UI parts ----------
export const Emoji: React.FC<{c: string; size?: number; style?: React.CSSProperties}> = ({c, size = 80, style}) => (
	<span style={{fontFamily: '"Noto Color Emoji"', fontSize: size, lineHeight: 1, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.45))', ...style}}>{c}</span>
);

export const Heading: React.FC<{children: React.ReactNode; at?: number; x?: number; y?: number; size?: number; sub?: string}> = ({children, at = 0, x = 110, y = 110, size = 76, sub}) => {
	const {f, theme} = useScene();
	const p = pop(f, at);
	return (
		<div style={{position: 'absolute', left: x, top: y, opacity: Math.min(1, p * 1.5), transform: `translateX(${(1 - p) * -40}px)`}}>
			<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: size, color: '#fff', letterSpacing: -1.5, lineHeight: 1.02, textShadow: '0 6px 18px rgba(0,0,0,0.5)'}}>{children}</div>
			<div style={{height: 8, width: 140 * p, background: theme.accent, borderRadius: 4, marginTop: 14}} />
			{sub ? <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 30, color: 'rgba(255,255,255,0.75)', marginTop: 14}}>{sub}</div> : null}
		</div>
	);
};

export const Chip: React.FC<{icon?: string; text: React.ReactNode; at: number; active?: boolean; color?: string; size?: number; style?: React.CSSProperties}> = ({icon, text, at, active, color, size = 36, style}) => {
	const {f, theme} = useScene();
	const c = color ?? theme.accent;
	return (
		<div
			style={{
				display: 'inline-flex',
				alignItems: 'center',
				gap: 16,
				padding: `${size * 0.36}px ${size * 0.7}px`,
				borderRadius: 999,
				background: active ? c : 'rgba(255,255,255,0.1)',
				border: `3px solid ${active ? c : 'rgba(255,255,255,0.22)'}`,
				color: active ? '#10131c' : '#fff',
				fontFamily: FONT,
				fontWeight: 800,
				fontSize: size,
				boxShadow: active ? `0 10px 30px ${c}55` : '0 8px 24px rgba(0,0,0,0.3)',
				whiteSpace: 'nowrap',
				...appear(f, at),
				...style,
			}}
		>
			{icon ? <Emoji c={icon} size={size * 1.15} /> : null}
			<span>{text}</span>
		</div>
	);
};

export type Fact = {at: number; text: React.ReactNode; icon?: string; sub?: string};
// A vertical list of facts; the newest one is highlighted.
export const FactList: React.FC<{items: Fact[]; x?: number; y?: number; w?: number; size?: number; gap?: number}> = ({items, x = 1100, y = 200, w = 720, size = 36, gap = 20}) => {
	const {f, theme} = useScene();
	const shown = items.filter((it) => f >= it.at);
	const latest = shown.length ? shown[shown.length - 1] : null;
	return (
		<div style={{position: 'absolute', left: x, top: y, width: w, display: 'flex', flexDirection: 'column', gap}}>
			{items.map((it, i) => {
				const on = it === latest;
				return (
					<div
						key={i}
						style={{
							display: 'flex',
							alignItems: 'center',
							gap: 20,
							padding: '18px 26px',
							borderRadius: 22,
							background: on ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.07)',
							borderLeft: `8px solid ${on ? theme.accent : 'rgba(255,255,255,0.25)'}`,
							boxShadow: '0 10px 28px rgba(0,0,0,0.28)',
							...appear(f, it.at, 24),
						}}
					>
						{it.icon ? <Emoji c={it.icon} size={size * 1.4} /> : null}
						<div>
							<div style={{fontFamily: FONT, fontWeight: 800, fontSize: size, color: '#fff', lineHeight: 1.15}}>{it.text}</div>
							{it.sub ? <div style={{fontFamily: FONT, fontWeight: 600, fontSize: size * 0.68, color: 'rgba(255,255,255,0.72)', marginTop: 6}}>{it.sub}</div> : null}
						</div>
					</div>
				);
			})}
		</div>
	);
};

export const Panel: React.FC<{x: number; y: number; w: number; h: number; at?: number; children?: React.ReactNode; tint?: string; style?: React.CSSProperties}> = ({x, y, w, h, at = 0, children, tint, style}) => {
	const {f} = useScene();
	return (
		<div
			style={{
				position: 'absolute',
				left: x,
				top: y,
				width: w,
				height: h,
				borderRadius: 32,
				background: tint ?? 'rgba(255,255,255,0.07)',
				border: '2px solid rgba(255,255,255,0.14)',
				boxShadow: '0 20px 50px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.15)',
				overflow: 'hidden',
				...appear(f, at, 40),
				...style,
			}}
		>
			{children}
		</div>
	);
};

export const Big: React.FC<{children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties}> = ({children, size = 44, color = '#fff', style}) => (
	<div style={{fontFamily: FONT, fontWeight: 800, fontSize: size, color, lineHeight: 1.15, ...style}}>{children}</div>
);

// Exam tip card: sticky note with rows that pop on keywords.
export const TipCard: React.FC<{rows: {at: number; a: string; b: string}[]}> = ({rows}) => {
	const {f} = useScene();
	const p = pop(f, 0, 11);
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
			<div
				style={{
					width: 1240,
					padding: '50px 70px 56px',
					borderRadius: 28,
					background: 'linear-gradient(160deg,#ffe27a,#ffc93c)',
					boxShadow: '0 30px 80px rgba(0,0,0,0.5)',
					transform: `rotate(${-1.5 + (1 - p) * -6}deg) scale(${0.7 + 0.3 * p})`,
					opacity: Math.min(1, p * 1.5),
				}}
			>
				<div style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 26}}>
					<Emoji c="📝" size={64} />
					<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 64, color: '#2a1d00', letterSpacing: -1}}>EXAM TIP</div>
				</div>
				{rows.map((r, i) => (
					<div key={i} style={{display: 'flex', alignItems: 'baseline', gap: 26, padding: '14px 0', borderTop: i ? '3px dashed rgba(60,40,0,0.25)' : 'none', ...appear(f, r.at, 20)}}>
						<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 50, color: '#7a2e00', minWidth: 360}}>{r.a}</div>
						<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 44, color: '#2a1d00'}}>{r.b}</div>
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};

export const ChapterCard: React.FC<{n: number; title: string; icon: string}> = ({n, title, icon}) => {
	const {f, theme} = useScene();
	const p = pop(f, 0, 12);
	const q = pop(f, 6, 12);
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
			<div style={{position: 'absolute', left: 0, right: 0, top: 470, height: 140, background: theme.accent, transform: `scaleX(${p})`, opacity: 0.16}} />
			<div style={{textAlign: 'center'}}>
				<Emoji c={icon} size={150} style={{display: 'inline-block', transform: `scale(${q}) rotate(${(1 - q) * -30}deg)`}} />
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 40, color: theme.accent, letterSpacing: 8, marginTop: 20, opacity: p}}>CHAPTER {n}</div>
				<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 110, color: '#fff', letterSpacing: -3, transform: `translateY(${(1 - q) * 40}px)`, opacity: q, textShadow: '0 10px 30px rgba(0,0,0,0.5)'}}>{title}</div>
			</div>
		</AbsoluteFill>
	);
};

// Small arrow (SVG path from a to b) with a head.
export const Arrow: React.FC<{x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; p?: number; dash?: boolean}> = ({x1, y1, x2, y2, color = '#fff', w = 6, p = 1, dash}) => {
	const x = x1 + (x2 - x1) * p;
	const y = y1 + (y2 - y1) * p;
	const a = Math.atan2(y2 - y1, x2 - x1);
	const h = 22;
	return (
		<g opacity={p > 0 ? 1 : 0}>
			<line x1={x1} y1={y1} x2={x} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '14 12' : undefined} />
			<polygon points={`${x},${y} ${x - h * Math.cos(a - 0.45)},${y - h * Math.sin(a - 0.45)} ${x - h * Math.cos(a + 0.45)},${y - h * Math.sin(a + 0.45)}`} fill={color} />
		</g>
	);
};

// Label with a leader line pointing at (px,py). Text box at (x,y).
export const Callout: React.FC<{x: number; y: number; px: number; py: number; at: number; title: string; sub?: string; color?: string; w?: number; align?: 'left' | 'right'}> = ({x, y, px, py, at, title, sub, color, w = 420, align = 'left'}) => {
	const {f, theme} = useScene();
	const c = color ?? theme.accent;
	const p = pop(f, at);
	const lp = ease(f, at, at + 10);
	const bx = align === 'left' ? x : x + w;
	return (
		<>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
				<line x1={px} y1={py} x2={px + (bx - px) * lp} y2={py + (y + 30 - py) * lp} stroke={c} strokeWidth={4} opacity={lp > 0 ? 1 : 0} />
				<circle cx={px} cy={py} r={10 * p} fill={c} />
			</svg>
			<div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, ...appear(f, at, 16)}}>
				<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 40, color: c, textShadow: '0 4px 12px rgba(0,0,0,0.6)'}}>{title}</div>
				{sub ? <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 28, color: '#fff', lineHeight: 1.2, marginTop: 4, textShadow: '0 4px 12px rgba(0,0,0,0.6)'}}>{sub}</div> : null}
			</div>
		</>
	);
};

export const Misses: React.FC = () => {
	const c = useContext(SceneCtx);
	if (!c.misses.length) return null;
	return (
		<div style={{position: 'absolute', left: 20, top: 20, background: 'red', color: '#fff', fontSize: 28, fontFamily: FONT, padding: 10, zIndex: 99}}>
			MISSING: {Array.from(new Set(c.misses)).join(' | ')}
		</div>
	);
};
