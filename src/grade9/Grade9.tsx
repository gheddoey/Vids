import React from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {ThreeCanvas} from '@remotion/three';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BlockText, useBlockFont} from '../BlockText';
import {Column, Heart, Bars, Medal, Placed, PropOf} from './props3d';
import SEGS_RAW from './segments.json';
import timing from './timing.json';

// Grade 9 English review: 3D motion graphics driven by the voiceover timing.
// segments.json = what is on screen per script line; timing.json = when each line is said.

export const FPS = 30;
type Word = {w: string; s: number; e: number};
type Line = {text: string; s: number; e: number; words: Word[]};
const T = timing as {duration: number; lines: Line[]};
type Item = {t: string; v?: any; at?: number; tag?: string; ok?: boolean; words?: string[]; w?: string; q?: string; a?: string; h?: string; style?: string};
type Seg = {part: number; kind?: string; head: string; sub?: string; size?: number; lines: string[]; items: Item[]};
const SEGS = SEGS_RAW as Seg[];

const sec = (s: number) => Math.round(s * FPS);
export const GRADE9_FRAMES = sec(T.duration + 0.8);

// Segment frame ranges: cut a few frames before the first line of each segment.
const SEG_INFO = (() => {
	let li = 0;
	const out = SEGS.map((s, i) => {
		const lines = T.lines.slice(li, li + s.lines.length);
		li += s.lines.length;
		return {seg: s, lines, from: i === 0 ? 0 : Math.max(0, sec(lines[0].s) - 4)};
	});
	return out.map((o, i) => ({...o, to: i + 1 < out.length ? out[i + 1].from : GRADE9_FRAMES}));
})();
const PART_FROM: Record<number, number> = {};
SEG_INFO.forEach((s) => {
	if (PART_FROM[s.seg.part] === undefined) PART_FROM[s.seg.part] = s.from;
});

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const lineFrame = (info: (typeof SEG_INFO)[number], at = 0) => (at === 0 ? info.from + 2 : sec(info.lines[Math.min(at, info.lines.length - 1)].s) - 3);
const wordFrame = (info: (typeof SEG_INFO)[number], w: string, fallback: number) => {
	for (const l of info.lines) for (const x of l.words) if (norm(x.w) === norm(w)) return sec(x.s) - 2;
	return fallback;
};

// ---------- Look ----------

const PARTS = [
	{bg: '#1d1747', bg2: '#08061a', acc: '#ffcc33', name: 'Intro'},
	{bg: '#0f3560', bg2: '#050f1f', acc: '#4fc3ff', name: 'Sentences'},
	{bg: '#3a1a63', bg2: '#110622', acc: '#c08bff', name: 'Claims'},
	{bg: '#0f4a40', bg2: '#03140f', acc: '#41e0a8', name: 'Argument'},
	{bg: '#5a2a0e', bg2: '#1a0a03', acc: '#ffa53b', name: 'Persuasion'},
	{bg: '#5a0f1a', bg2: '#1a0306', acc: '#ff4d5e', name: 'Propaganda'},
	{bg: '#1d1747', bg2: '#08061a', acc: '#ffcc33', name: 'Outro'},
];

const PROPS: Record<number, Placed[]> = {
	0: [
		{k: 'phone', p: [-8.6, 2.2, -2], r: [0.2, 0.5, 0.2]},
		{k: 'bubble', p: [8.4, 2.6, -2], c: '#ffffff'},
		{k: 'megaphone', p: [8.8, -2.6, -2]},
		{k: 'books', p: [-8.8, -2.8, -2], r: [0.5, 0.6, 0]},
		{k: 'G:"', p: [-8.0, 4.9, -5], c: '#ffcc33'},
		{k: 'bulb', p: [8.0, 4.9, -5]},
	],
	1: [
		{k: 'L:A', p: [-8.6, 2.6, -2], c: '#4fc3ff', r: [0.3, 0.5, 0]},
		{k: 'L:B', p: [8.6, 2.8, -2.5], c: '#ff8f3b', r: [0.2, -0.5, 0]},
		{k: 'L:C', p: [-8.8, -2.4, -2], c: '#41e0a8', r: [-0.2, 0.4, 0.1]},
		{k: 'pencil', p: [8.8, -2.2, -2], r: [0.3, 0, -0.7]},
		{k: 'G:.', p: [-8.0, 4.9, -6], c: '#ffffff'},
		{k: 'G:?', p: [8.0, 4.9, -6], c: '#ffcc33'},
	],
	2: [
		{k: 'magnifier', p: [-8.6, 2.4, -2], r: [0.3, 0.4, 0.3]},
		{k: 'check', p: [8.6, 2.6, -2]},
		{k: 'cross', p: [8.6, -2.4, -2]},
		{k: 'gavel', p: [-8.6, -2.6, -2]},
		{k: 'G:?', p: [-8.0, 4.9, -6], c: '#c08bff'},
		{k: 'G:!', p: [8.0, 4.9, -6], c: '#ffcc33'},
	],
	3: [
		{k: 'scale', p: [-8.6, 1.4, -3]},
		{k: 'books', p: [8.6, -2.8, -2], r: [0.4, -0.6, 0]},
		{k: 'pencil', p: [8.6, 2.6, -2], r: [0.2, 0, 0.8]},
		{k: 'bubble', p: [-8.8, -3.4, -2.5], c: '#41e0a8'},
		{k: 'bulb', p: [8.0, 4.9, -6]},
		{k: 'G:"', p: [-8.0, 4.9, -6], c: '#ffffff'},
	],
	4: [
		{k: 'column', p: [-9.2, 0.2, -3]},
		{k: 'column', p: [9.2, 0.2, -3]},
		{k: 'heart', p: [-8.0, 4.9, -5]},
		{k: 'bars', p: [8.0, 4.9, -5]},
		{k: 'medal', p: [-8.2, -3.8, -1.5]},
		{k: 'bulb', p: [8.4, -3.8, -1.5]},
	],
	5: [
		{k: 'megaphone', p: [-8.6, 2.4, -2]},
		{k: 'eye', p: [8.6, 2.6, -2]},
		{k: 'warning', p: [8.6, -2.6, -2]},
		{k: 'milk', p: [-8.6, -2.6, -2], r: [0.2, 0.5, 0]},
		{k: 'cross', p: [-8.0, 4.9, -6]},
		{k: 'G:!', p: [8.0, 4.9, -6], c: '#ff4d5e'},
	],
	6: [
		{k: 'bulb', p: [-8.6, 2.4, -2]},
		{k: 'heart', p: [8.6, 2.6, -2]},
		{k: 'check', p: [-8.6, -2.6, -2]},
		{k: 'books', p: [8.6, -2.8, -2], r: [0.4, 0.4, 0]},
		{k: 'G:!', p: [-8.0, 4.9, -6], c: '#ffcc33'},
		{k: 'pencil', p: [8.0, 4.9, -6], r: [0, 0, 1.2]},
	],
};

// ---------- 3D ----------

const Cam: React.FC<{segFrom: number}> = ({segFrom}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const camera = useThree((s) => s.camera);
	const push = spring({frame: frame - segFrom, fps, config: {damping: 20, mass: 1.2}});
	camera.position.set(Math.sin(frame * 0.006) * 0.7, Math.cos(frame * 0.0045) * 0.35, 14.8 - push * 0.8);
	camera.lookAt(0, 0, 0);
	return null;
};

const Floaters: React.FC<{part: number}> = ({part}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const from = PART_FROM[part] ?? 0;
	return (
		<>
			{(PROPS[part] ?? []).map((pr, i) => {
				const s = spring({frame: frame - from - i * 3, fps, config: {damping: 12, mass: 0.7}}) * (pr.s ?? 1);
				const t = frame / fps;
				const r = pr.r ?? [0, 0, 0];
				return (
					<group
						key={`${part}-${i}`}
						position={[pr.p[0], pr.p[1] + Math.sin(t * 1.1 + i * 1.7) * 0.25, pr.p[2]]}
						rotation={[r[0] + Math.sin(t * 0.7 + i) * 0.15, r[1] + Math.sin(t * 0.45 + i * 2) * 0.55, r[2] + Math.cos(t * 0.6 + i) * 0.1]}
						scale={Math.max(0.001, s)}
					>
						<PropOf k={pr.k} c={pr.c} />
					</group>
				);
			})}
		</>
	);
};

// Heading flies in: drops from above with a tilt, overshoots and settles, then sways.
const Head3D: React.FC<{text: string; from: number; y: number; size: number; color?: string; side: string; delay?: number}> = ({text, from, y, size, color = '#ffffff', side, delay = 0}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = spring({frame: frame - from - delay, fps, config: {damping: 11, mass: 0.8}});
	const t = (frame - from) / fps;
	return (
		<group position={[0, y + (1 - p) * 1.6, (1 - p) * -3]} rotation={[(1 - p) * -1.1 + Math.sin(t * 1.3) * 0.04, Math.sin(t * 0.9) * 0.12, 0]} scale={Math.max(0.001, 0.4 + 0.6 * p)}>
			<BlockText text={text} size={size} depth={size * 0.45} color={color} side={side} />
		</group>
	);
};

const COL_LABELS = [
	{t: 'ETHOS', c: '#4fc3ff', w: 'credibility,'},
	{t: 'PATHOS', c: '#ff4d6d', w: 'emotion,'},
	{t: 'LOGOS', c: '#41e0a8', w: 'logic.'},
];

const Columns3D: React.FC<{info: (typeof SEG_INFO)[number]; highlight: boolean}> = ({info, highlight}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return (
		<>
			{COL_LABELS.map((c, i) => {
				const at = highlight ? wordFrame(info, c.w, info.from + 10 + i * 12) : wordFrame(info, i === 0 ? 'three' : i === 1 ? 'modes' : 'persuasion,', info.from + 10 + i * 12);
				const p = spring({frame: frame - at, fps, config: {damping: 12, mass: 0.8}});
				const x = (i - 1) * 5.4;
				const t = frame / fps;
				return (
					<group key={c.t} position={[x, -1.2 - (1 - p) * 7, 0]} rotation={[0, Math.sin(t * 0.8 + i) * 0.15, 0]}>
						<group scale={0.85}>
							<Column h={3.4} c="#efe6d2" />
						</group>
						<group position={[0, 2.35, 0.5]}>
							<BlockText text={c.t} size={0.62} depth={0.25} color={c.c} side="#222233" emissive={highlight ? 0.25 * p : 0} />
						</group>
						<group position={[0, 3.6 + Math.sin(t * 2 + i) * 0.15, 0.3]} scale={0.6}>
							{i === 0 ? <Medal /> : i === 1 ? <Heart /> : <Bars />}
						</group>
					</group>
				);
			})}
		</>
	);
};

const Repeat3D: React.FC<{info: (typeof SEG_INFO)[number]}> = ({info}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const start = lineFrame(info, 1);
	const n = Math.max(0, Math.min(12, Math.floor((frame - start) / 6) + 1));
	const items = [];
	for (let i = 0; i < n; i++) {
		const f0 = start + i * 6;
		const p = spring({frame: frame - f0, fps, config: {damping: 10, mass: 0.6}});
		const px = Math.sin(i * 2.4) * 7.5;
		const py = -3.6 + Math.cos(i * 1.9) * 0.8;
		items.push(
			<group key={i} position={[px, py, -4 - (i % 4) * 1.2]} rotation={[0, Math.sin(i) * 0.3, Math.sin(i * 3) * 0.15]} scale={Math.max(0.001, p)}>
				<BlockText text="VOTE FOR US!" size={0.6} depth={0.25} color={i % 2 ? '#ffffff' : '#ff4d5e'} side="#4a0a12" />
			</group>,
		);
	}
	return <>{items}</>;
};

const Scene3D: React.FC<{idx: number}> = ({idx}) => {
	const info = SEG_INFO[idx];
	const s = info.seg;
	const part = PARTS[s.part];
	const kind = s.kind ?? 'card';
	const size = 0.95 * (s.size ?? 1);
	return (
		<>
			<Cam segFrom={info.from} />
			<hemisphereLight args={['#ffffff', '#334', 0.9]} />
			<ambientLight intensity={0.35} />
			<directionalLight position={[-6, 8, 10]} intensity={2.2} />
			<directionalLight position={[6, 3, -8]} intensity={2.0} color={part.acc} />
			<pointLight position={[0, 0, 9]} intensity={30} distance={30} color="#fff4e0" />
			{kind !== 'columns' && <Floaters part={s.part} />}
			{kind === 'part' && (
				<>
					<Head3D text={s.sub ?? ''} from={info.from} y={1.9} size={0.8} color={part.acc} side="#222233" />
					<Head3D text={s.head} from={info.from} y={0} size={1.35} side={part.acc} delay={5} />
				</>
			)}
			{(kind === 'title' || kind === 'hook') && (
				<>
					<Head3D text={s.head} from={info.from} y={kind === 'title' ? 2.2 : 1.9} size={1.3} side={part.acc} />
					{s.sub && <Head3D text={s.sub} from={info.from} y={0.8} size={0.6} color={part.acc} side="#222233" delay={6} />}
				</>
			)}
			{kind === 'outro' && (
				<>
					<Head3D text={s.head} from={info.from} y={1.1} size={1.5} side={part.acc} />
					<Head3D text={s.sub ?? ''} from={info.from} y={-0.9} size={1.5} color={part.acc} side="#222233" delay={6} />
				</>
			)}
			{(kind === 'card' || kind === 'columns' || kind === 'repeat') && <Head3D text={s.head} from={info.from} y={3.75} size={size} side={part.acc} />}
			{kind === 'columns' && <Columns3D info={info} highlight={s.head !== 'ARISTOTLE'} />}
			{kind === 'repeat' && <Repeat3D info={info} />}
		</>
	);
};

// ---------- 2D cards ----------

const INK = '#15151f';
const usePop = (f0: number) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = spring({frame: frame - f0, fps, config: {damping: 14, mass: 0.6}});
	return {p, style: {opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 50}px) scale(${0.92 + 0.08 * p})`} as React.CSSProperties};
};

const Rich: React.FC<{v: string; acc: string}> = ({v, acc}) => (
	<>
		{v.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
			part.startsWith('**') ? (
				<span key={i} style={{color: acc, fontWeight: 900}}>
					{part.slice(2, -2)}
				</span>
			) : (
				<span key={i}>{part}</span>
			),
		)}
	</>
);

const CLAUSE = {
	i: {bg: '#d9f1ff', bd: '#2f9be0', label: 'INDEPENDENT'},
	d: {bg: '#ffe2d6', bd: '#ff7a45', label: 'DEPENDENT'},
	c: {bg: '#fff1b8', bd: '#e0a800', label: 'FANBOYS'},
};

const Panel: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
	<div style={{background: 'rgba(255,255,255,0.96)', borderRadius: 26, padding: '22px 40px', color: INK, boxShadow: '0 14px 0 rgba(0,0,0,0.25), 0 20px 50px rgba(0,0,0,0.35)', ...style}}>{children}</div>
);

const ItemView: React.FC<{it: Item; f0: number; acc: string; info: (typeof SEG_INFO)[number]}> = ({it, f0, acc, info}) => {
	const {style} = usePop(f0);
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const sub = (i: number, step = 5) => {
		const f = it.words?.[i] ? wordFrame(info, it.words[i], f0 + i * step) : f0 + i * step;
		const p = spring({frame: frame - f, fps, config: {damping: 13, mass: 0.6}});
		return {opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 30}px) scale(${0.85 + 0.15 * p})`} as React.CSSProperties;
	};
	switch (it.t) {
		case 'text':
			return (
				<Panel style={{...style, fontSize: 50, fontWeight: 700, textAlign: 'center'}}>
					<Rich v={it.v} acc={darker(acc)} />
				</Panel>
			);
		case 'big':
			return <div style={{...style, fontSize: 76, fontWeight: 900, color: acc, textAlign: 'center', textShadow: '0 6px 0 rgba(0,0,0,0.35)', letterSpacing: -1}}>{it.v}</div>;
		case 'chips':
			return (
				<div style={{display: 'flex', gap: 22, justifyContent: 'center', flexWrap: 'wrap'}}>
					{(it.v as string[]).map((c, i) => (
						<div key={c} style={{...sub(i), background: acc, color: INK, fontSize: it.style === 'big' ? 64 : 46, fontWeight: 900, padding: it.style === 'big' ? '16px 46px' : '12px 34px', borderRadius: 999, boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}>
							{c}
						</div>
					))}
				</div>
			);
		case 'check':
			return (
				<div style={{display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center'}}>
					{(it.v as string[]).map((c, i) => (
						<div key={c} style={{...sub(i, 8), display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(255,255,255,0.96)', borderRadius: 20, padding: '14px 34px 14px 18px', minWidth: 760, boxShadow: '0 8px 0 rgba(0,0,0,0.25)'}}>
							<div style={{width: 58, height: 58, borderRadius: 14, background: acc, color: INK, fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>✓</div>
							<div style={{fontSize: 48, fontWeight: 800, color: INK}}>{c}</div>
						</div>
					))}
				</div>
			);
		case 'ex': {
			const parts = [...(it.v as string).matchAll(/\[(i|d|c):([^\]]+)\]/g)];
			return (
				<div style={{...style, display: 'flex', alignItems: 'center', gap: 28, justifyContent: 'center'}}>
					<Panel style={{display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end', padding: '18px 30px 22px'}}>
						{parts.map((m, i) => {
							const c = CLAUSE[m[1] as 'i' | 'd' | 'c'];
							return (
								<div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4}}>
									<div style={{fontSize: 20, fontWeight: 900, color: c.bd, letterSpacing: 2}}>{c.label}</div>
									<div style={{background: c.bg, borderBottom: `6px solid ${c.bd}`, borderRadius: 10, padding: '4px 14px', fontSize: 50, fontWeight: 800, fontStyle: 'italic'}}>{m[2]}</div>
								</div>
							);
						})}
					</Panel>
					{it.tag && (
						<div style={{...sub(0, 0), background: it.ok ? '#2fc46e' : '#ff4d5e', color: 'white', fontSize: 40, fontWeight: 900, padding: '14px 26px', borderRadius: 16, transform: `${sub(0, 0).transform} rotate(-4deg)`, boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}>
							{it.ok ? '✓ ' : '✗ '}
							{it.tag}
						</div>
					)}
				</div>
			);
		}
		case 'quote':
			return (
				<Panel style={{...style, fontSize: 52, fontWeight: 700, fontStyle: 'italic', textAlign: 'center', maxWidth: 1500, position: 'relative', padding: '30px 70px'}}>
					<span style={{position: 'absolute', left: 18, top: -30, fontSize: 140, color: acc, fontStyle: 'normal', fontWeight: 900, textShadow: '0 4px 0 rgba(0,0,0,0.2)'}}>“</span>
					<Rich v={it.v} acc={darker(acc)} />
					<span style={{position: 'absolute', right: 18, bottom: -100, fontSize: 140, color: acc, fontStyle: 'normal', fontWeight: 900}}>”</span>
				</Panel>
			);
		case 'formula': {
			const v = it.v as string[];
			const ops = v.some((x) => x.startsWith('+'));
			const out: React.ReactNode[] = [];
			v.forEach((x, i) => {
				if (!ops && i > 0)
					out.push(
						<div key={`a${i}`} style={{...sub(i, 7), fontSize: 64, color: acc, fontWeight: 900}}>
							→
						</div>,
					);
				const op = x.startsWith('+');
				out.push(
					<div key={i} style={{...sub(i, 7), ...(op ? {fontSize: 50, color: acc, fontWeight: 900} : {background: 'rgba(255,255,255,0.96)', color: INK, fontSize: 46, fontWeight: 900, padding: '18px 34px', borderRadius: 18, borderBottom: `8px solid ${acc}`, boxShadow: '0 10px 30px rgba(0,0,0,0.3)'})}}>
						{x}
					</div>,
				);
			});
			return <div style={{display: 'flex', gap: 22, alignItems: 'center', justifyContent: 'center'}}>{out}</div>;
		}
		case 'fanboys': {
			const W = ['for', 'and', 'nor', 'but', 'or', 'yet', 'so'];
			return (
				<div style={{display: 'flex', gap: 18, justifyContent: 'center'}}>
					{W.map((w, i) => {
						const f = wordFrame(info, i === 0 ? 'for,' : w + (i === 6 ? '.' : ','), f0 + i * 6);
						const p = spring({frame: frame - f, fps, config: {damping: 11, mass: 0.6}});
						return (
							<div key={w} style={{opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * 40}px) rotate(${(1 - p) * 20}deg)`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
								<div style={{width: 104, height: 104, borderRadius: 20, background: acc, color: INK, fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}>{w[0].toUpperCase()}</div>
								<div style={{fontSize: 34, fontWeight: 800, color: 'white'}}>{w}</div>
							</div>
						);
					})}
				</div>
			);
		}
		case 'qa': {
			const f = it.w ? wordFrame(info, it.w, f0) : f0;
			const p1 = spring({frame: frame - f, fps, config: {damping: 14, mass: 0.6}});
			const p2 = spring({frame: frame - f - 12, fps, config: {damping: 10, mass: 0.6}});
			return (
				<div style={{display: 'flex', gap: 26, alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, p1 * 1.5), transform: `translateX(${(1 - p1) * -80}px)`}}>
					<Panel style={{fontSize: 48, fontWeight: 800, minWidth: 640, textAlign: 'center', padding: '16px 30px'}}>{it.q}</Panel>
					<div style={{fontSize: 60, color: acc, fontWeight: 900}}>→</div>
					<div style={{transform: `scale(${Math.max(0, p2)})`, background: acc, color: INK, fontSize: 48, fontWeight: 900, padding: '16px 34px', borderRadius: 18, minWidth: 300, textAlign: 'center', boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}>{it.a}</div>
				</div>
			);
		}
		case 'cols':
			return (
				<div style={{display: 'flex', gap: 60, justifyContent: 'center'}}>
					{(it.v as {h: string; b: string[]}[]).map((c, i) => (
						<Panel key={c.h} style={{...sub(i, 10), width: 640, textAlign: 'center'}}>
							<div style={{fontSize: 52, fontWeight: 900, color: darker(acc), marginBottom: 10}}>{c.h}</div>
							{c.b.map((b, j) => (
								<div key={b} style={{fontSize: 42, fontWeight: 700, padding: '6px 0', borderTop: j ? '3px dashed #ccd' : 'none'}}>
									{j === 0 ? '= ' : '≠ '}
									{b}
								</div>
							))}
						</Panel>
					))}
				</div>
			);
		case 'row': {
			const v = it.v as string[];
			return (
				<div style={{...style, display: 'flex', gap: 14, alignItems: 'center', justifyContent: 'center'}}>
					<div style={{width: 78, height: 78, borderRadius: 999, background: acc, color: INK, fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{it.h}</div>
					{v.map((x, i) => (
						<React.Fragment key={i}>
							{i > 0 && <div style={{...sub(i, 5), fontSize: 46, color: acc, fontWeight: 900}}>→</div>}
							<div style={{...sub(i, 5), background: x.startsWith('Cons') ? '#ffe2d6' : x === 'Pros' ? '#d6f8e8' : 'rgba(255,255,255,0.96)', color: INK, fontSize: 40, fontWeight: 800, padding: '14px 24px', borderRadius: 14, boxShadow: '0 6px 0 rgba(0,0,0,0.25)'}}>{x}</div>
						</React.Fragment>
					))}
				</div>
			);
		}
		default:
			return null;
	}
};

const darker = (hex: string) => {
	const c = new THREE.Color(hex);
	c.multiplyScalar(0.62);
	return `#${c.getHexString()}`;
};

const Cards: React.FC<{idx: number}> = ({idx}) => {
	const info = SEG_INFO[idx];
	const s = info.seg;
	const frame = useCurrentFrame();
	const acc = PARTS[s.part].acc;
	const kind = s.kind ?? 'card';
	const top = kind === 'title' || kind === 'hook' ? 600 : kind === 'columns' ? 880 : 300;
	const visible = s.items.map((it) => ({it, f0: lineFrame(info, it.at ?? 0)})).filter((x) => frame >= x.f0 - 1);
	if (kind === 'columns') {
		return (
			<div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 250}}>
				{['Credibility', 'Emotion', 'Logic'].map((w, i) => {
					const f = s.head === 'ARISTOTLE' ? info.from + 20 + i * 10 : wordFrame(info, COL_LABELS[i].w, info.from + 10);
					return <LabelPop key={w} f0={f} text={w} color={COL_LABELS[i].c} />;
				})}
			</div>
		);
	}
	return (
		<div style={{position: 'absolute', top, left: 120, right: 120, bottom: 110, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', gap: 30}}>
			{visible.map(({it, f0}, i) => (
				<ItemView key={i} it={it} f0={f0} acc={acc} info={info} />
			))}
		</div>
	);
};

const LabelPop: React.FC<{f0: number; text: string; color: string}> = ({f0, text, color}) => {
	const {style} = usePop(f0);
	return <div style={{...style, width: 300, textAlign: 'center', fontSize: 50, fontWeight: 900, color: INK, background: color, borderRadius: 999, padding: '10px 0', boxShadow: '0 8px 0 rgba(0,0,0,0.3)'}}>{text}</div>;
};

const Progress: React.FC<{part: number}> = ({part}) => {
	if (part < 1 || part > 5) return null;
	return (
		<div style={{position: 'absolute', bottom: 34, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 14}}>
			{[1, 2, 3, 4, 5].map((p) => (
				<div key={p} style={{width: 230, textAlign: 'center', fontSize: 24, fontWeight: 800, letterSpacing: 1, color: p === part ? INK : 'rgba(255,255,255,0.75)', background: p === part ? PARTS[p].acc : p < part ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)', borderRadius: 999, padding: '8px 0'}}>
					{p}. {PARTS[p].name}
				</div>
			))}
		</div>
	);
};

const Background: React.FC<{part: number}> = ({part}) => {
	const frame = useCurrentFrame();
	const from = PART_FROM[part] ?? 0;
	const prev = Math.max(0, part - 1);
	const k = interpolate(frame - from, [0, 12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const grad = (p: number) => `radial-gradient(ellipse at 50% 40%, ${PARTS[p].bg} 0%, ${PARTS[p].bg2} 75%)`;
	return (
		<>
			<AbsoluteFill style={{background: grad(prev)}} />
			<AbsoluteFill style={{background: grad(part), opacity: k}} />
			<AbsoluteFill
				style={{
					backgroundImage: 'radial-gradient(rgba(255,255,255,0.10) 2px, transparent 2.5px)',
					backgroundSize: '46px 46px',
					backgroundPosition: `${(frame * 0.4) % 46}px ${(frame * 0.25) % 46}px`,
					maskImage: 'radial-gradient(ellipse at 50% 50%, transparent 30%, black 90%)',
					WebkitMaskImage: 'radial-gradient(ellipse at 50% 50%, transparent 30%, black 90%)',
				}}
			/>
		</>
	);
};

export const Grade9: React.FC = () => {
	const frame = useCurrentFrame();
	const {width, height} = useVideoConfig();
	const font = useBlockFont();
	if (!font) return null;
	let idx = 0;
	while (idx + 1 < SEG_INFO.length && frame >= SEG_INFO[idx + 1].from) idx++;
	const s = SEG_INFO[idx].seg;
	return (
		<AbsoluteFill style={{fontFamily: 'Inter, sans-serif', filter: 'saturate(1.05) contrast(1.04)'}}>
			<Background part={s.part} />
			<ThreeCanvas width={width} height={height} camera={{fov: 40, position: [0, 0, 14.8]}} gl={{alpha: true, antialias: true}}>
				<Scene3D idx={idx} />
			</ThreeCanvas>
			<Cards key={idx} idx={idx} />
			<Progress part={s.part} />
			<Audio src={staticFile('vo/grade9.wav')} />
			<Audio src={staticFile('sfx/bed_grade9.wav')} volume={0.13} />
			{SEG_INFO.map((si, i) =>
				i === 0 ? null : (
					<Sequence key={`w${i}`} from={si.from} durationInFrames={30}>
						<Audio src={staticFile(si.seg.kind === 'part' ? 'sfx/riser.wav' : 'sfx/whoosh.wav')} volume={si.seg.kind === 'part' ? 0.22 : 0.2} />
					</Sequence>
				),
			)}
			{SEG_INFO.filter((si) => si.seg.kind === 'part').map((si, i) => (
				<Sequence key={`d${i}`} from={si.from + 8} durationInFrames={45}>
					<Audio src={staticFile('sfx/ding.wav')} volume={0.25} />
				</Sequence>
			))}
			{SEG_INFO.flatMap((si, i) =>
				si.seg.items
					.filter((it) => (it.at ?? 0) > 0)
					.map((it, j) => (
						<Sequence key={`c${i}-${j}`} from={lineFrame(si, it.at)} durationInFrames={15}>
							<Audio src={staticFile('sfx/click.wav')} volume={0.18} />
						</Sequence>
					)),
			)}
		</AbsoluteFill>
	);
};
