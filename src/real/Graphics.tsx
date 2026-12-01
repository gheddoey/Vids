// Screen-space story graphics in the illustrated-recap style: hanging wooden location signs, name titles,
// parchment name cards with a portrait medallion, speech bubbles, "LATER..." tags. All 1080×1920 overlays.
import React from 'react';
import {Card} from '../toon/Stage3D';
import {Look, Person, Pose, REST} from './Person';

export const SLAB = '"Ultra", serif';
export const SC = '"Alegreya SC", serif';
export const SANSB = '"Alegreya Sans", sans-serif';
export const COND = '"Oswald", sans-serif';
const INKC = '#1a1210';
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const back = (t: number) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;

const Plank: React.FC<{w: number; h: number; seed?: number}> = ({w, h, seed = 1}) => (
	<g>
		<rect x={-w / 2 + 6} y={8} width={w} height={h} rx={6} fill="rgba(0,0,0,0.35)" />
		<rect x={-w / 2} y={0} width={w} height={h} rx={6} fill="#7a4e2c" stroke={INKC} strokeWidth={6} />
		<rect x={-w / 2 + 8} y={8} width={w - 16} height={h - 16} rx={4} fill="#8c5b33" />
		{Array.from({length: 5}, (_, i) => (
			<path key={i} d={`M${-w / 2 + 14},${14 + i * (h - 24) / 4} q${w * 0.25},${((i + seed) % 2 ? 6 : -6)} ${w * 0.5},0 t${w * 0.45},0`} stroke="#6a4224" strokeWidth={2.4} fill="none" opacity={0.7} />
		))}
		<path d={`M${-w / 2 + 10},10 L${w / 2 - 10},10`} stroke="#b07a48" strokeWidth={3} opacity={0.8} />
		{[-1, 1].map((sd) => <circle key={sd} cx={sd * (w / 2 - 18)} cy={h / 2} r={6} fill="#c9c2b2" stroke={INKC} strokeWidth={2.4} />)}
	</g>
);
/** Hanging wooden location sign that drops in and swings. t = frames since it appeared. */
export const WoodSign: React.FC<{title: string; sub?: string; t: number; y?: number; out?: number}> = ({title, sub, t, y = 150, out = 0}) => {
	if (t < 0) return null;
	const k = clamp(t / 12);
	const drop = (1 - back(k)) * -420;
	const swing = Math.sin(t / 7) * 3 * Math.exp(-t / 40);
	const w = Math.max(560, title.length * 52 + 120);
	const ws = sub ? Math.max(420, sub.length * 26 + 100) : 0;
	const o = 1 - clamp(out);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: o}}>
			<g transform={`translate(540 ${y + drop}) rotate(${swing} 0 -200)`}>
				{[-1, 1].map((sd) => <line key={sd} x1={sd * (w / 2 - 40)} y1={-400} x2={sd * (w / 2 - 40)} y2={6} stroke="#2a2018" strokeWidth={7} />)}
				<Plank w={w} h={116} />
				<text x={0} y={80} textAnchor="middle" fontFamily={SLAB} fontSize={64} fill="#f3e6c8" stroke="#3a2412" strokeWidth={8} paintOrder="stroke" letterSpacing={2}>
					{title}
				</text>
				{sub && (
					<g transform="translate(0 136)">
						{[-1, 1].map((sd) => <line key={sd} x1={sd * (ws / 2 - 30)} y1={-22} x2={sd * (ws / 2 - 30)} y2={4} stroke="#2a2018" strokeWidth={5} />)}
						<Plank w={ws} h={64} seed={2} />
						<text x={0} y={44} textAnchor="middle" fontFamily={SLAB} fontSize={30} fill="#f3e6c8" stroke="#3a2412" strokeWidth={6} paintOrder="stroke" letterSpacing={2}>
							{sub}
						</text>
					</g>
				)}
			</g>
		</svg>
	);
};

/** Bold name + role title (e.g. over a character's head). */
export const NameTitle: React.FC<{name: string; role?: string; x: number; y: number; t: number; size?: number}> = ({name, role, x, y, t, size = 74}) => {
	if (t < 0) return null;
	const k = clamp(t / 8);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
			<g transform={`translate(${x} ${y + (1 - k) * 30})`} opacity={k}>
				<text x={0} y={0} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={size} fill="#fff" stroke="#120c0a" strokeWidth={10} paintOrder="stroke" letterSpacing={1}>
					{name}
				</text>
				{role && (
					<text x={0} y={size * 0.55} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={size * 0.36} fill="#ffd36a" stroke="#120c0a" strokeWidth={7} paintOrder="stroke" letterSpacing={3}>
						{role}
					</text>
				)}
			</g>
		</svg>
	);
};

/** Parchment calling card with an oval portrait medallion. */
export const NameCard: React.FC<{look: Look; pose?: Partial<Pose>; name: string; line1: string; line2?: string; t: number; x?: number; y?: number; rot?: number}> = ({look, pose = {}, name, line1, line2, t, x = 540, y = 1080, rot = -4}) => {
	if (t < 0) return null;
	const k = clamp(t / 10);
	const s = 0.6 + 0.4 * back(k);
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
			<defs>
				<clipPath id="medal">
					<ellipse cx={-250} cy={0} rx={120} ry={150} />
				</clipPath>
				<radialGradient id="parch" cx="50%" cy="45%" r="70%">
					<stop offset="0%" stopColor="#fbf3dc" />
					<stop offset="100%" stopColor="#e9d8b0" />
				</radialGradient>
			</defs>
			<g transform={`translate(${x} ${y}) rotate(${rot + (1 - k) * 8}) scale(${s})`} opacity={k}>
				<rect x={-452} y={-222} width={920} height={460} rx={14} fill="rgba(0,0,0,0.4)" />
				<rect x={-460} y={-230} width={920} height={460} rx={14} fill="url(#parch)" stroke="#7a5a2a" strokeWidth={5} />
				<rect x={-436} y={-206} width={872} height={412} rx={8} fill="none" stroke="#b08a4a" strokeWidth={3} />
				<ellipse cx={-250} cy={0} rx={132} ry={162} fill="#c9a24a" stroke="#5a3a12" strokeWidth={6} />
				<ellipse cx={-250} cy={0} rx={120} ry={150} fill="#7a2a1a" />
				<g clipPath="url(#medal)">
					<rect x={-380} y={-160} width={260} height={320} fill="#8a3a22" />
					<g transform="translate(-250 1050) scale(1.25)">
						<Person look={look} p={{...REST, turn: 0.2, mouth: 'smirk', ...pose}} shadow={false} />
					</g>
				</g>
				<text x={130} y={-80} textAnchor="middle" fontFamily={SC} fontWeight={700} fontSize={58} fill="#3a2414">
					{name}
				</text>
				<line x1={-20} y1={-50} x2={280} y2={-50} stroke="#8a6a3a" strokeWidth={3} />
				<text x={130} y={20} textAnchor="middle" fontFamily={SC} fontSize={46} fill="#4a3018" letterSpacing={2}>
					{line1}
				</text>
				{line2 && (
					<text x={130} y={100} textAnchor="middle" fontFamily={SC} fontSize={26} fill="#6a4a28" letterSpacing={3}>
						{line2}
					</text>
				)}
			</g>
		</svg>
	);
};

/** Speech bubble; (tx, ty) is where the tail points. */
export const Bubble: React.FC<{text: string; x: number; y: number; tx: number; ty: number; t: number; w?: number; size?: number}> = ({text, x, y, tx, ty, t, w = 560, size = 44}) => {
	if (t < 0) return null;
	const k = clamp(t / 6);
	const lines = text.split('\n');
	const h = 40 + lines.length * size * 1.15;
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
			<g transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * back(k)})`} opacity={k}>
				<path d={`M${-30},${h / 2 - 4} L${tx - x},${ty - y} L${30},${h / 2 - 4}Z`} fill="#fff" stroke={INKC} strokeWidth={6} strokeLinejoin="round" />
				<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill="#fff" stroke={INKC} strokeWidth={6} />
				<path d={`M${-26},${h / 2 - 8} L${tx - x},${ty - y - 6} L${26},${h / 2 - 8}Z`} fill="#fff" />
				{lines.map((l, i) => (
					<text key={i} x={0} y={-h / 2 + 20 + size * 0.85 + i * size * 1.15} textAnchor="middle" fontFamily={SANSB} fontWeight={700} fontSize={size} fill={INKC}>
						{l}
					</text>
				))}
			</g>
		</svg>
	);
};

/** Small parchment tag (e.g. "LATER..."). */
export const Tag: React.FC<{text: string; x: number; y: number; t: number; rot?: number}> = ({text, x, y, t, rot = -3}) => {
	if (t < 0) return null;
	const k = clamp(t / 8);
	const w = text.length * 26 + 70;
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
			<g transform={`translate(${x} ${y}) rotate(${rot}) scale(${0.6 + 0.4 * back(k)})`} opacity={k}>
				<rect x={-w / 2} y={-38} width={w} height={76} rx={14} fill="#f3e6c8" stroke={INKC} strokeWidth={5} />
				<text x={0} y={16} textAnchor="middle" fontFamily={SLAB} fontSize={40} fill="#3a2412">
					{text}
				</text>
			</g>
		</svg>
	);
};

/** Name with a hand-drawn arrow pointing at someone. */
export const ArrowLabel: React.FC<{text: string; x: number; y: number; tx: number; ty: number; t: number}> = ({text, x, y, tx, ty, t}) => {
	if (t < 0) return null;
	const k = clamp(t / 8);
	const mx = (x + tx) / 2 + 60, my = (y + ty) / 2 - 40;
	return (
		<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}} opacity={k}>
			<text x={x} y={y} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={50} fill="#fff" stroke="#120c0a" strokeWidth={9} paintOrder="stroke" letterSpacing={1}>
				{text}
			</text>
			<path d={`M${x},${y + 18} Q${mx},${my + 60} ${tx},${ty}`} stroke="#120c0a" strokeWidth={13} fill="none" strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - k)} />
			<path d={`M${x},${y + 18} Q${mx},${my + 60} ${tx},${ty}`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - k)} />
		</svg>
	);
};

/** A Person as a billboard card in the 2.5D stage. */
export const RActor: React.FC<{look: Look; p: Pose; z: number; f: number; light?: number; rim?: string; holdL?: React.ReactNode; holdR?: React.ReactNode; front?: React.ReactNode; dim?: number; shadow?: boolean}> = ({look, p, z, f, light = -0.6, rim, holdL, holdR, front, dim = 0, shadow = true}) => (
	<>
		{shadow && (
			<Card x={p.x} y={p.y - 1} z={z} vb={[-260, -70, 520, 140]} anchor={[0.5, 0.5]} rx={90} s={p.s} noDof>
				<ellipse cx={0} cy={0} rx={170 * (look.build ?? 1)} ry={50} fill="rgba(15,8,15,0.32)" />
			</Card>
		)}
		<Card x={p.x} y={p.y} z={z} vb={[-460, -1180, 920, 1240]} anchor={[0.5, 1180 / 1240]} s={p.s} billboard haze={dim} hazeColor="#05060c">
			<Person look={look} p={{...p, x: 0, y: 0, s: 1}} f={f} light={light} rim={rim} holdL={holdL} holdR={holdR} front={front} shadow={false} />
		</Card>
	</>
);
