// "Real" rig: semi-realistic illustrated characters (storybook-recap style).
// Human proportions, detailed shaded faces, cel shading with darker coloured inner lines and a black outer line.
// Units: feet at (0,0), up is -y; an adult is ~1000 units tall. Head ≈ 160 tall (1 : 6.2).
import React from 'react';
import {onTwos} from '../toon/Toon';

export const OUTL = '#15100f';
const rad = (d: number) => (d * Math.PI) / 180;
export const mix = (a: string, b: string, t: number) => {
	const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
	const A = p(a), B = p(b);
	return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};
const dk = (c: string, t = 0.28) => mix(c, '#1a0f14', t);
const lt = (c: string, t = 0.25) => mix(c, '#fff6e6', t);

export type Hair = 'short' | 'slick' | 'bald' | 'long' | 'curly' | 'cropped' | 'bob' | 'none';
export type Hat = 'none' | 'beanie' | 'flatcap' | 'peaked' | 'fedora' | 'bobby' | 'deerstalker';
export type Mouth = 'closed' | 'smile' | 'smirk' | 'frown' | 'open' | 'talkA' | 'talkB' | 'o' | 'grin' | 'grit';
export type Eyes = 'open' | 'half' | 'closed' | 'wide' | 'squint';
export type Hand = 'relax' | 'fist' | 'point' | 'open' | 'hold';

export type Look = {
	skin: string; hair: string; hairStyle: Hair; eye: string;
	jaw?: number; chin?: number; cheek?: number; nose?: number; brow?: number; // face shape (0.8..1.2)
	age?: number; // 0..1 wrinkles
	stubble?: number; beard?: 'none' | 'mustache' | 'walrus' | 'full' | 'goatee';
	glasses?: string; hat?: Hat; hatColor?: string;
	top: 'suit' | 'sweater' | 'uniform' | 'coat' | 'jacket'; topC: string; shirt: string; tie?: string; bowtie?: boolean;
	pants: string; shoes: string; build?: number; belly?: number; height?: number; gloves?: string; stripes?: boolean;
	headlamp?: boolean; badge?: boolean; scarf?: string; phones?: string;
};
export type Pose = {
	x: number; y: number; s: number; flip: number;
	lean: number; tilt: number; turn: number; nod: number;
	aL: number; bL: number; aR: number; bR: number; hL: Hand; hR: Hand;
	legL: number; legR: number; kneeL: number; kneeR: number; bob: number;
	eyes: Eyes; mouth: Mouth; brow: number; browUp: number; lookX: number; lookY: number; sweat: number;
};
export const REST: Pose = {
	x: 0, y: 0, s: 1, flip: 1, lean: 0, tilt: 0, turn: 0.25, nod: 0,
	aL: 6, bL: 8, aR: 6, bR: 8, hL: 'relax', hR: 'relax', legL: -2, legR: 2, kneeL: 0, kneeR: 0, bob: 0,
	eyes: 'open', mouth: 'closed', brow: 0, browUp: 0, lookX: 0, lookY: 0, sweat: 0,
};

// ------------------------------------------------------------------ face
const Eye: React.FC<{cx: number; cy: number; w: number; side: number; look: Look; p: Pose; far: boolean}> = ({cx, cy, w, side, look, p, far}) => {
	const h = p.eyes === 'wide' ? 11.5 : p.eyes === 'half' ? 5 : p.eyes === 'squint' ? 3.4 : 9;
	const id = `e${Math.round(cx * 10)}${Math.round(cy)}${look.eye.slice(1)}${p.eyes}`;
	const lid = OUTL;
	if (p.eyes === 'closed') {
		return <path d={`M${cx - w / 2},${cy} Q${cx},${cy + 4} ${cx + w / 2},${cy}`} stroke={lid} strokeWidth={2.6} fill="none" strokeLinecap="round" />;
	}
	const top = `M${cx - w / 2},${cy + 1} Q${cx - w * 0.1},${cy - h - 1} ${cx + w / 2},${cy - 0.5}`;
	const bot = `Q${cx + w * 0.05},${cy + h * 0.75} ${cx - w / 2},${cy + 1}`;
	const ix = cx + p.lookX * w * 0.22, iy = cy - 0.5 + p.lookY * 2;
	const ir = w * (far ? 0.25 : 0.27);
	return (
		<g>
			<clipPath id={id}>
				<path d={`${top} ${bot}Z`} />
			</clipPath>
			<path d={`${top} ${bot}Z`} fill="#f4efe8" />
			<g clipPath={`url(#${id})`}>
				<circle cx={ix} cy={iy} r={ir} fill={look.eye} />
				<circle cx={ix} cy={iy} r={ir} fill="none" stroke={dk(look.eye, 0.45)} strokeWidth={1.2} />
				<circle cx={ix} cy={iy} r={ir * 0.45} fill="#0d0a0a" />
				<circle cx={ix - ir * 0.35} cy={iy - ir * 0.4} r={ir * 0.28} fill="#fff" />
				<path d={`${top} L${cx + w / 2},${cy - h} L${cx - w / 2},${cy - h}Z`} fill="rgba(60,30,20,0.25)" transform={`translate(0 ${h * 0.35})`} />
			</g>
			<path d={top} stroke={lid} strokeWidth={3.2} fill="none" strokeLinecap="round" />
			<path d={`M${cx + side * w * 0.5},${cy - 0.5} l${side * 3},-2`} stroke={lid} strokeWidth={2.4} strokeLinecap="round" />
			<path d={`M${cx - w * 0.35},${cy + h * 0.62} Q${cx},${cy + h * 0.85} ${cx + w * 0.4},${cy + h * 0.5}`} stroke={dk(look.skin, 0.35)} strokeWidth={1.3} fill="none" />
			{/* crease above */}
			<path d={`M${cx - w * 0.42},${cy - h - 2.5} Q${cx},${cy - h - 6} ${cx + w * 0.45},${cy - h - 1.5}`} stroke={dk(look.skin, 0.32)} strokeWidth={1.4} fill="none" />
			{(look.age ?? 0) > 0.3 && <path d={`M${cx - w * 0.3},${cy + h + 4} Q${cx},${cy + h + 7} ${cx + w * 0.35},${cy + h + 3}`} stroke={dk(look.skin, 0.3)} strokeWidth={1.2} fill="none" />}
		</g>
	);
};

const MouthShape: React.FC<{m: Mouth; x: number; y: number; w: number; skin: string; f: number}> = ({m, x, y, w, skin}) => {
	const lip = dk(skin, 0.42);
	const inner = '#3a1414';
	const st = {stroke: OUTL, strokeWidth: 2.4, fill: 'none', strokeLinecap: 'round' as const};
	const lowerLip = (
		<g>
			<path d={`M${x - w * 0.34},${y + 2} Q${x},${y + 12} ${x + w * 0.36},${y + 2} Q${x},${y + 6} ${x - w * 0.34},${y + 2}Z`} fill={mix(skin, '#a8504a', 0.35)} />
			<path d={`M${x - w * 0.1},${y + 6} l${w * 0.18},0`} stroke={lt(skin, 0.4)} strokeWidth={1.6} />
		</g>
	);
	switch (m) {
		case 'smile':
			return (
				<g>
					<path d={`M${x - w / 2},${y - 1} Q${x},${y + 7} ${x + w / 2},${y - 2}`} {...st} />
					<path d={`M${x - w / 2 - 2},${y - 3} l-2,3 M${x + w / 2 + 2},${y - 4} l2,3`} stroke={lip} strokeWidth={1.6} />
					{lowerLip}
				</g>
			);
		case 'smirk':
			return (
				<g>
					<path d={`M${x - w / 2},${y + 1} Q${x},${y + 3} ${x + w / 2},${y - 4}`} {...st} />
					<path d={`M${x + w / 2 + 1},${y - 6} l3,2`} stroke={lip} strokeWidth={1.6} />
					{lowerLip}
				</g>
			);
		case 'frown':
			return (
				<g>
					<path d={`M${x - w / 2},${y + 3} Q${x},${y - 3} ${x + w / 2},${y + 3}`} {...st} />
					{lowerLip}
				</g>
			);
		case 'grit':
			return (
				<g>
					<rect x={x - w / 2} y={y - 3} width={w} height={8} rx={3} fill="#f2ece2" stroke={OUTL} strokeWidth={2} />
					<line x1={x - w / 2} y1={y + 1} x2={x + w / 2} y2={y + 1} stroke="#bbb" strokeWidth={1} />
				</g>
			);
		case 'grin':
			return (
				<g>
					<path d={`M${x - w / 2 - 2},${y - 2} Q${x},${y + 16} ${x + w / 2 + 2},${y - 2} Z`} fill={inner} stroke={OUTL} strokeWidth={2.2} strokeLinejoin="round" />
					<path d={`M${x - w / 2},${y - 1} Q${x},${y + 4} ${x + w / 2},${y - 1} L${x + w / 2 - 3},${y + 3} Q${x},${y + 7} ${x - w / 2 + 3},${y + 3}Z`} fill="#f4efe6" />
				</g>
			);
		case 'o':
			return <ellipse cx={x} cy={y + 3} rx={w * 0.2} ry={w * 0.25} fill={inner} stroke={OUTL} strokeWidth={2.2} />;
		case 'open':
		case 'talkA':
			return (
				<g>
					<path d={`M${x - w * 0.42},${y} Q${x},${y - 3} ${x + w * 0.42},${y} Q${x},${y + (m === 'open' ? 14 : 10)} ${x - w * 0.42},${y}Z`} fill={inner} stroke={OUTL} strokeWidth={2.2} strokeLinejoin="round" />
					<path d={`M${x - w * 0.34},${y} Q${x},${y - 1} ${x + w * 0.34},${y} L${x + w * 0.3},${y + 2.5} L${x - w * 0.3},${y + 2.5}Z`} fill="#f4efe6" />
					<path d={`M${x - w * 0.3},${y + (m === 'open' ? 15 : 11)} Q${x},${y + (m === 'open' ? 19 : 14)} ${x + w * 0.3},${y + (m === 'open' ? 15 : 11)}`} stroke={dk(skin, 0.22)} strokeWidth={3} fill="none" strokeLinecap="round" />
				</g>
			);
		case 'talkB':
			return (
				<g>
					<path d={`M${x - w * 0.38},${y} Q${x},${y - 2} ${x + w * 0.38},${y} Q${x},${y + 5} ${x - w * 0.38},${y}Z`} fill={inner} stroke={OUTL} strokeWidth={2.2} />
					{lowerLip}
				</g>
			);
		default:
			return (
				<g>
					<path d={`M${x - w / 2},${y} Q${x - w * 0.15},${y - 2} ${x},${y} Q${x + w * 0.15},${y - 2} ${x + w / 2},${y}`} {...st} />
					{lowerLip}
				</g>
			);
	}
};

/** Head centred at (0,0): forehead ≈ -90, chin ≈ +80. light: -1 lit from left, +1 from right. */
export const Head: React.FC<{look: Look; p: Pose; light?: number; f?: number; rim?: string}> = ({look, p, light = -0.6, f = 0, rim = '#ffb46a'}) => {
	const t = p.turn; // + looks toward screen-right
	const jw = 50 * (look.jaw ?? 1), cw = 17 * (look.chin ?? 1), chk = 60 * (look.cheek ?? 1);
	const sk = look.skin, sh = dk(sk, 0.27), sh2 = dk(sk, 0.4), hl = lt(sk, 0.24);
	const L = (k: number) => k * (1 - t * 0.35); // left side width factor (far when t>0)
	const R = (k: number) => k * (1 + t * 0.35);
	const fx = t * 16; // feature shift
	const face = `M${-L(56)},-60 Q${-L(chk)},-20 ${-L(chk) + 2},6 Q${-L(jw) - 4},44 ${-L(jw) + 6},54 Q${-L(cw) - 6},78 ${fx - 2},84 Q${R(cw) + 6},78 ${R(jw) - 6},54 Q${R(jw) + 4},44 ${R(chk) - 2},6 Q${R(chk)},-20 ${R(56)},-60 Q${R(54)},-90 ${fx},-94 Q${-L(54)},-90 ${-L(56)},-60Z`;
	const shadeSide = light < 0 ? 1 : -1; // shadow on the side away from the light
	const id = `fc${look.skin.slice(1)}${look.hair.slice(1)}${look.jaw ?? 1}${Math.round(t * 10)}`;
	const ex = 25 * (look.brow ?? 1);
	const blink = p.eyes !== 'closed' && (f % 97 === 0 || f % 97 === 1 || f % 131 === 3);
	const pe: Pose = blink ? {...p, eyes: 'closed'} : p;
	const nose = 14 * (look.nose ?? 1);
	const stub = look.stubble ?? 0;
	return (
		<g>
			{/* ears */}
			{[-1, 1].map((sd) => {
				const ox = sd < 0 ? -L(chk) - 2 : R(chk) + 2;
				const hide = (sd < 0 && t > 0.55) || (sd > 0 && t < -0.55);
				if (hide) return null;
				return (
					<g key={sd}>
						<path d={`M${ox - sd * 6},-14 Q${ox + sd * 12},-24 ${ox + sd * 12},0 Q${ox + sd * 12},22 ${ox - sd * 4},24`} fill={sd === shadeSide ? sh : sk} stroke={OUTL} strokeWidth={3.2} strokeLinejoin="round" />
						<path d={`M${ox + sd * 2},-10 Q${ox + sd * 8},-6 ${ox + sd * 6},8`} stroke={sh2} strokeWidth={2} fill="none" />
					</g>
				);
			})}
			<path d={face} fill={sk} />
			<clipPath id={id}>
				<path d={face} />
			</clipPath>
			<g clipPath={`url(#${id})`}>
				{/* cel shadow on the far side of the light */}
				<path d={`M${shadeSide * 90},-110 L${shadeSide * 24 + fx},-110 Q${shadeSide * 40 + fx},-40 ${shadeSide * 30 + fx},10 Q${shadeSide * 20 + fx},60 ${fx + shadeSide * 4},100 L${shadeSide * 90},100Z`} fill={sh} opacity={0.85} />
				{/* under-jaw & cheekbone shading */}
				<path d={`M${-70},50 Q${fx},${108} 70,50 L70,110 L-70,110Z`} fill={sh2} opacity={0.35} />
				<path d={`M${shadeSide * (chk - 14)},4 Q${shadeSide * (chk - 26) + fx * 0.5},24 ${shadeSide * (jw - 14)},40`} stroke={sh2} strokeWidth={3} fill="none" opacity={0.55} />
				{/* forehead highlight */}
				<ellipse cx={-shadeSide * 18 + fx} cy={-62} rx={22} ry={10} fill={hl} opacity={0.45} />
				{/* warm rim light on the shadow edge */}
				<path d={face} fill="none" stroke={rim} strokeWidth={12} opacity={0.55} transform={`translate(${-shadeSide * 7} 0)`} />
				{/* eye sockets */}
				{[-1, 1].map((sd) => <ellipse key={sd} cx={sd * 25 * (look.brow ?? 1) + fx} cy={-12} rx={20} ry={13} fill={sh2} opacity={sd === shadeSide ? 0.32 : 0.16} />)}
				{/* cheekbone highlight on the lit side */}
				<ellipse cx={-shadeSide * 36 + fx} cy={18} rx={16} ry={9} fill={hl} opacity={0.5} />
				{/* nose side shadow */}
				<path d={`M${fx + shadeSide * 2},-14 Q${fx + shadeSide * 10},10 ${fx + shadeSide * 12 + t * 6},${14 * (look.nose ?? 1) + 14} L${fx + shadeSide * 4 + t * 6},${14 * (look.nose ?? 1) + 16} Q${fx + shadeSide * 4},4 ${fx},-14Z`} fill={sh2} opacity={0.5} />
				{/* chin crease + jaw definition */}
				<path d={`M${fx - 10},${70} Q${fx},${66} ${fx + 10},${70}`} stroke={sh2} strokeWidth={1.8} fill="none" opacity={0.7} />
				<path d={`M${shadeSide * (jw - 6)},40 Q${shadeSide * (jw - 20) + fx * 0.4},64 ${fx + shadeSide * 12},80`} stroke={sh2} strokeWidth={6} fill="none" opacity={0.25} />
				{/* stubble: stipple over the jaw */}
				{stub > 0 && (
					<g opacity={stub}>
						<path d={`M${-L(jw) - 6},14 Q${fx},40 ${R(jw) + 6},14 L${R(jw) + 6},120 L${-L(jw) - 6},120Z`} fill={dk(look.hair, 0.1)} opacity={0.28} />
						{Array.from({length: 110}, (_, i) => {
							const a = (i * 137.5) % 360, r = (i % 23) / 23;
							const sx = Math.cos(rad(a)) * (jw - 2) * r + fx * 0.6, sy = 50 + Math.sin(rad(a)) * 32 * r;
							if (sy < 34 && Math.abs(sx - fx) < 18) return null;
							return <circle key={i} cx={sx} cy={sy} r={1} fill={dk(look.hair, 0.3)} opacity={0.55} />;
						})}
					</g>
				)}
				{/* age lines */}
				{(look.age ?? 0) > 0.4 && (
					<g stroke={sh2} strokeWidth={1.4} fill="none" opacity={0.7}>
						<path d={`M${-28 + fx},-66 Q${fx},-70 ${28 + fx},-66`} />
						<path d={`M${-22 + fx},-74 Q${fx},-77 ${22 + fx},-74`} />
					</g>
				)}
			</g>
			<path d={face} fill="none" stroke={OUTL} strokeWidth={3.2} strokeLinejoin="round" />
			{/* brows */}
			{[-1, 1].map((sd) => {
				const bx = sd * ex + fx * (sd * t > 0 ? 1.1 : 0.9);
				const by = -27 - p.browUp * 6 + (sd * p.brow > 0 ? 0 : 0);
				const tiltB = -sd * p.brow * 10; // + brow = angry (inner down)
				const bw = 26 * (sd * t < 0 ? 0.85 : 1);
				return (
					<path
						key={sd}
						d={`M${bx - (sd * bw) / 2},${by + 2} Q${bx},${by - 6} ${bx + (sd * bw) / 2},${by - 1} L${bx + (sd * bw) / 2},${by + 3} Q${bx},${by - 1} ${bx - (sd * bw) / 2},${by + 6}Z`}
						fill={dk(look.hair, 0.15)}
						stroke={dk(look.hair, 0.4)}
						strokeWidth={1.2}
						transform={`rotate(${tiltB} ${bx} ${by})`}
					/>
				);
			})}
			{/* eyes */}
			{[-1, 1].map((sd) => (
				<Eye key={sd} cx={sd * ex + fx * (sd * t > 0 ? 1.1 : 0.9)} cy={-6} w={27 * (sd * t < 0 ? 0.86 : 1)} side={sd} look={look} p={pe} far={sd * t < 0} />
			))}
			{/* nose */}
			<g>
				<path d={`M${fx + shadeSide * 3},-14 Q${fx + shadeSide * 7},6 ${fx + shadeSide * 8 + t * 6},${nose + 12}`} stroke={sh2} strokeWidth={2.2} fill="none" opacity={0.8} />
				<path d={`M${fx - 9 + t * 6},${nose + 14} Q${fx - 4 + t * 6},${nose + 20} ${fx + t * 8},${nose + 18} Q${fx + 4 + t * 6},${nose + 20} ${fx + 9 + t * 6},${nose + 14}`} stroke={OUTL} strokeWidth={2.4} fill="none" strokeLinecap="round" />
				<path d={`M${fx - 10 + t * 6},${nose + 10} q-4,4 -1,8 M${fx + 10 + t * 6},${nose + 10} q4,4 1,8`} stroke={sh2} strokeWidth={2} fill="none" />
				<ellipse cx={fx + t * 6 - shadeSide * 2} cy={nose + 7} rx={4} ry={6} fill={hl} opacity={0.5} />
			</g>
			{/* nasolabial folds */}
			{[-1, 1].map((sd) => (
				<path key={sd} d={`M${fx + sd * 13 + t * 4},${nose + 16} Q${fx + sd * 20},${nose + 28} ${fx + sd * 19},${nose + 36}`} stroke={sh2} strokeWidth={1.6} fill="none" opacity={0.6 + (look.age ?? 0) * 0.4} />
			))}
			{/* facial hair */}
			{look.beard === 'mustache' && <path d={`M${fx - 20},${nose + 30} Q${fx - 10},${nose + 22} ${fx + t * 6},${nose + 25} Q${fx + 10},${nose + 22} ${fx + 20},${nose + 30} Q${fx},${nose + 30} ${fx - 20},${nose + 30}Z`} fill={look.hair} stroke={dk(look.hair, 0.4)} strokeWidth={1.4} />}
			{look.beard === 'walrus' && <path d={`M${fx - 26},${nose + 36} Q${fx - 22},${nose + 18} ${fx},${nose + 22} Q${fx + 22},${nose + 18} ${fx + 26},${nose + 36} Q${fx},${nose + 30} ${fx - 26},${nose + 36}Z`} fill={look.hair} stroke={dk(look.hair, 0.4)} strokeWidth={1.4} />}
			<MouthShape m={p.mouth} x={fx + t * 6} y={nose + 36} w={30} skin={sk} f={f} />
			{look.beard === 'goatee' && <path d={`M${fx - 12},${nose + 52} Q${fx},${nose + 76} ${fx + 12},${nose + 52} Q${fx},${nose + 58} ${fx - 12},${nose + 52}Z`} fill={look.hair} stroke={dk(look.hair, 0.4)} strokeWidth={1.4} />}
			{look.beard === 'full' && <path d={`M${-L(jw) - 4},10 Q${-L(jw)},60 ${fx},92 Q${R(jw)},60 ${R(jw) + 4},10 Q${R(jw) - 10},50 ${fx + 16},56 Q${fx},48 ${fx - 16},56 Q${-L(jw) + 10},50 ${-L(jw) - 4},10Z`} fill={look.hair} stroke={OUTL} strokeWidth={2.4} />}
			{/* glasses */}
			{look.glasses && (
				<g>
					{[-1, 1].map((sd) => {
						const gx = sd * ex + fx * (sd * t > 0 ? 1.1 : 0.9), gw = 34 * (sd * t < 0 ? 0.86 : 1);
						return <rect key={sd} x={gx - gw / 2} y={-20} width={gw} height={26} rx={6} fill="rgba(210,230,245,0.18)" stroke={look.glasses} strokeWidth={4} />;
					})}
					<path d={`M${-ex + fx * 0.9 + 15},-10 Q${fx},-14 ${ex + fx * 1.1 - 15},-10`} stroke={look.glasses} strokeWidth={3.5} fill="none" />
					<path d={`M${-ex + fx * 0.9 - 14},-15 l6,-2`} stroke="#fff" strokeWidth={2} opacity={0.8} />
				</g>
			)}
			{p.sweat > 0 && <path d={`M${R(chk) - 8},${-40 + p.sweat * 30} q-6,12 0,16 q6,-4 0,-16Z`} fill="#bfe4ff" stroke={OUTL} strokeWidth={1.6} opacity={Math.min(1, p.sweat * 2)} />}
		</g>
	);
};

const HairBack: React.FC<{look: Look; t: number}> = ({look, t}) => {
	const c = look.hair, d = dk(c, 0.3);
	if (look.hairStyle === 'long') return <path d={`M-64,-70 Q-78,40 -62,110 L62,110 Q78,40 64,-70Z`} fill={c} stroke={OUTL} strokeWidth={3.4} />;
	if (look.hairStyle === 'bob') return <path d={`M-70,-60 Q-84,40 -70,70 L70,70 Q84,40 70,-60Z`} fill={c} stroke={OUTL} strokeWidth={3.4} />;
	void d;
	void t;
	return null;
};
const HairFront: React.FC<{look: Look; t: number}> = ({look, t}) => {
	const c = look.hair, d = dk(c, 0.35), l = lt(c, 0.25);
	const fx = t * 10;
	switch (look.hairStyle) {
		case 'bald':
			return (
				<g>
					{[-1, 1].map((sd) => (
						<path key={sd} d={`M${sd * 55},-44 Q${sd * 63},-18 ${sd * 60},10 L${sd * 54},8 Q${sd * 55},-16 ${sd * 49},-38Z`} fill={c} stroke={dk(c, 0.4)} strokeWidth={1.6} />
					))}
					<path d={`M${-30 + fx},-92 Q${fx},-100 ${26 + fx},-92`} stroke={lt(look.skin, 0.4)} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />
				</g>
			);
		case 'slick':
			return (
				<g>
					<path d={`M-60,-40 Q-70,-104 ${fx},-112 Q70,-104 60,-40 Q50,-78 ${fx + 10},-84 Q-30,-86 -60,-40Z`} fill={c} stroke={OUTL} strokeWidth={3.4} />
					{[-30, -10, 10, 30].map((x) => <path key={x} d={`M${x + fx},-104 Q${x + 14 + fx},-92 ${x + 24 + fx},-82`} stroke={l} strokeWidth={2} fill="none" />)}
				</g>
			);
		case 'cropped':
			return <path d={`M-58,-48 Q-62,-104 ${fx},-108 Q62,-104 58,-48 Q54,-74 ${fx},-80 Q-54,-74 -58,-48Z`} fill={c} stroke={OUTL} strokeWidth={3.2} />;
		case 'curly':
			return (
				<g>
					{Array.from({length: 11}, (_, i) => {
						const a = rad(200 + i * 14);
						return <circle key={i} cx={Math.cos(a) * 58 + fx} cy={-44 + Math.sin(a) * 60} r={18} fill={c} stroke={OUTL} strokeWidth={2.6} />;
					})}
				</g>
			);
		case 'long':
		case 'bob':
			return (
				<g>
					<path d={`M-66,-30 Q-74,-110 ${fx},-112 Q74,-110 66,-30 Q56,-80 ${10 + fx},-82 Q-20,-70 -40,-82 Q-60,-70 -66,-30Z`} fill={c} stroke={OUTL} strokeWidth={3.4} />
					{[-40, -15, 15, 40].map((x) => <path key={x} d={`M${x + fx},-104 Q${x + 4 + fx},-80 ${x - 4 + fx},-60`} stroke={d} strokeWidth={2} fill="none" />)}
				</g>
			);
		case 'short':
			return (
				<g>
					<path d={`M-60,-34 Q-70,-108 ${fx},-114 Q70,-108 60,-34 Q58,-68 44,-80 Q30,-70 10,-84 Q-10,-70 -30,-82 Q-50,-70 -60,-34Z`} fill={c} stroke={OUTL} strokeWidth={3.4} />
					<path d={`M-30,-104 Q${fx},-112 30,-100`} stroke={l} strokeWidth={3} fill="none" />
				</g>
			);
		default:
			return null;
	}
};
const HatShape: React.FC<{look: Look; t: number}> = ({look, t}) => {
	const c = look.hatColor ?? '#333', d = dk(c, 0.35), l = lt(c, 0.2);
	const fx = t * 8;
	switch (look.hat) {
		case 'beanie':
			return (
				<g>
					<path d={`M-66,-50 Q-70,-128 ${fx},-132 Q70,-128 66,-50Z`} fill={c} stroke={OUTL} strokeWidth={3.4} />
					<rect x={-70} y={-64} width={140} height={26} rx={8} fill={d} stroke={OUTL} strokeWidth={3} />
					{Array.from({length: 9}, (_, i) => <line key={i} x1={-60 + i * 15} y1={-62} x2={-60 + i * 15} y2={-40} stroke={dk(c, 0.5)} strokeWidth={1.4} />)}
				</g>
			);
		case 'flatcap':
			return (
				<g>
					<path d={`M-66,-56 Q-70,-118 ${10 + fx},-120 Q70,-114 68,-60 Q90,-56 96,-46 Q20,-40 -66,-56Z`} fill={c} stroke={OUTL} strokeWidth={3.4} />
					<path d={`M-50,-90 Q${fx},-106 60,-80`} stroke={d} strokeWidth={2} fill="none" />
				</g>
			);
		case 'peaked':
			return (
				<g>
					<path d={`M-64,-60 Q-70,-122 ${fx},-128 Q70,-122 64,-60Z`} fill={c} stroke={OUTL} strokeWidth={3.4} />
					<rect x={-66} y={-70} width={132} height={16} fill={d} stroke={OUTL} strokeWidth={2.6} />
					<path d={`M-58,-56 Q${fx},-30 58,-56 Q${fx},-44 -58,-56Z`} fill="#111" stroke={OUTL} strokeWidth={2.6} />
					<path d={`M${fx - 8},-110 l8,-8 l8,8 l-3,12 l-10,0Z`} fill="#e2c15a" stroke={OUTL} strokeWidth={1.8} />
				</g>
			);
		case 'bobby':
			return (
				<g>
					<path d={`M-70,-50 Q-80,-150 -40,-196 Q${fx},-232 40,-196 Q80,-150 70,-50Z`} fill={c} stroke={OUTL} strokeWidth={3.4} />
					<path d={`M-78,-52 Q${fx},-36 78,-52 L80,-40 Q${fx},-24 -80,-40Z`} fill={d} stroke={OUTL} strokeWidth={3} />
					<circle cx={fx} cy={-226} r={10} fill="#c9ccd6" stroke={OUTL} strokeWidth={2.4} />
					<path d={`M${fx - 18},-130 l18,-26 l18,26 l-6,24 l-24,0Z`} fill="#d8dce4" stroke={OUTL} strokeWidth={2.4} />
					<path d={`M-44,-170 Q-50,-120 -40,-70`} stroke={l} strokeWidth={5} fill="none" opacity={0.6} />
				</g>
			);
		case 'deerstalker':
			return (
				<g>
					<path d={`M-66,-56 Q-72,-130 ${fx},-134 Q72,-130 66,-56Z`} fill={c} stroke={OUTL} strokeWidth={3.4} />
					<path d={`M-66,-60 Q${fx},-40 66,-60 L60,-46 Q${fx},-30 -60,-46Z`} fill={d} stroke={OUTL} strokeWidth={2.6} />
					{[-1, 1].map((sd) => <path key={sd} d={`M${sd * 60},-70 Q${sd * 78},-40 ${sd * 66},-6 L${sd * 52},-30Z`} fill={c} stroke={OUTL} strokeWidth={2.6} />)}
					{Array.from({length: 6}, (_, i) => <line key={i} x1={-50 + i * 20} y1={-126} x2={-56 + i * 22} y2={-60} stroke={d} strokeWidth={2} />)}
					{Array.from({length: 4}, (_, i) => <line key={`h${i}`} x1={-62} y1={-118 + i * 16} x2={62} y2={-118 + i * 16} stroke={d} strokeWidth={1.6} />)}
					<circle cx={fx} cy={-134} r={7} fill={d} stroke={OUTL} strokeWidth={2} />
				</g>
			);
		case 'fedora':
			return (
				<g>
					<ellipse cx={fx} cy={-60} rx={100} ry={16} fill={c} stroke={OUTL} strokeWidth={3.4} />
					<path d={`M-56,-62 L-50,-124 Q${fx - 10},-134 ${fx},-122 Q${fx + 10},-134 50,-124 L56,-62Z`} fill={c} stroke={OUTL} strokeWidth={3.4} />
					<rect x={-55} y={-84} width={110} height={18} fill={d} />
					<path d={`M-40,-118 L-38,-90`} stroke={l} strokeWidth={4} />
				</g>
			);
		default:
			return null;
	}
};

// ------------------------------------------------------------------ body
type Pt = [number, number];
const dir = (deg: number): Pt => [Math.sin(rad(deg)), Math.cos(rad(deg))];
const at = (p: Pt, d: Pt, l: number): Pt => [p[0] + d[0] * l, p[1] + d[1] * l];

const HandShape: React.FC<{h: Hand; c: string; side: number}> = ({h, c, side}) => {
	const st = {stroke: OUTL, strokeWidth: 3, strokeLinejoin: 'round' as const};
	const d = dk(c, 0.3);
	if (h === 'point')
		return (
			<g>
				<path d={`M-14,-6 Q-18,20 -6,30 L10,30 Q18,16 14,-6Z`} fill={c} {...st} />
				<path d={`M-4,26 L-6,76 Q0,82 6,76 L8,26`} fill={c} {...st} />
				<path d={`M-14,4 Q-26,10 -20,22`} fill={c} {...st} />
			</g>
		);
	if (h === 'open')
		return (
			<g>
				<path d={`M-18,-6 Q-24,24 -10,36 L12,36 Q24,24 18,-6Z`} fill={c} {...st} />
				{[-12, -4, 4, 12].map((x, i) => <path key={x} d={`M${x},30 L${x * 1.3},${56 + (i === 1 || i === 2 ? 6 : 0)}`} stroke={OUTL} strokeWidth={9} strokeLinecap="round" />)}
				{[-12, -4, 4, 12].map((x, i) => <path key={`f${x}`} d={`M${x},30 L${x * 1.3},${56 + (i === 1 || i === 2 ? 6 : 0)}`} stroke={c} strokeWidth={4.5} strokeLinecap="round" />)}
				<path d={`M${-side * 18},4 Q${-side * 34},10 ${-side * 30},22`} stroke={OUTL} strokeWidth={9} strokeLinecap="round" fill="none" />
				<path d={`M${-side * 18},4 Q${-side * 34},10 ${-side * 30},22`} stroke={c} strokeWidth={4.5} strokeLinecap="round" fill="none" />
			</g>
		);
	return (
		<g>
			<path d={`M-16,-6 Q-20,26 -6,${h === 'fist' ? 30 : 40} L12,${h === 'fist' ? 30 : 40} Q22,20 16,-6Z`} fill={c} {...st} />
			{h !== 'fist' && [-6, 2, 9].map((x) => <path key={x} d={`M${x},18 L${x},36`} stroke={d} strokeWidth={1.6} />)}
			<path d={`M${-side * 14},2 Q${-side * 24},14 ${-side * 14},24`} stroke={d} strokeWidth={2} fill="none" />
		</g>
	);
};

const Arm: React.FC<{p0: Pt; a1: number; a2: number; sleeve: string; cuff: string; hand: string; h: Hand; side: number; hold?: React.ReactNode; w: number}> = ({p0, a1, a2, sleeve, cuff, hand, h, side, hold, w}) => {
	const L1 = 175, L2 = 165;
	const p1 = at(p0, dir(a1), L1), p2 = at(p1, dir(a2), L2);
	const pts = `${p0[0]},${p0[1]} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`;
	const W1 = w * 2, W2 = w * 1.7;
	const c = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
	const cuffA = c(p1, p2, 0.86);
	return (
		<g>
			<polyline points={`${p0[0]},${p0[1]} ${p1[0]},${p1[1]}`} stroke={OUTL} strokeWidth={W1 + 8} strokeLinecap="round" fill="none" />
			<polyline points={`${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} stroke={OUTL} strokeWidth={W2 + 8} strokeLinecap="round" fill="none" />
			<polyline points={`${p0[0]},${p0[1]} ${p1[0]},${p1[1]}`} stroke={sleeve} strokeWidth={W1} strokeLinecap="round" fill="none" />
			<polyline points={`${p1[0]},${p1[1]} ${cuffA[0]},${cuffA[1]}`} stroke={sleeve} strokeWidth={W2} strokeLinecap="round" fill="none" />
			<polyline points={pts} stroke={dk(sleeve, 0.25)} strokeWidth={W2 * 0.35} strokeLinecap="round" fill="none" opacity={0.45} transform={`translate(${side * w * 0.45} 0)`} />
			<path d={`M${p1[0] - side * w * 0.6},${p1[1] - 14} q${side * 12},10 ${side * 4},26 M${c(p0, p1, 0.55)[0]},${c(p0, p1, 0.55)[1]} q${side * 8},6 ${side * 16},4`} stroke={dk(sleeve, 0.4)} strokeWidth={2.4} fill="none" />
			<circle cx={cuffA[0]} cy={cuffA[1]} r={W2 / 2 + 1} fill={cuff} stroke={OUTL} strokeWidth={3} />
			<g transform={`translate(${p2[0]} ${p2[1]}) rotate(${-a2})`}>
				{hold}
				<HandShape h={h} c={hand} side={side} />
			</g>
		</g>
	);
};

export const handPos = (p: Pose, side: 'L' | 'R', look: Look): Pt => {
	const bw = 125 * (look.build ?? 1);
	const sh: Pt = [side === 'L' ? -bw : bw, -800];
	const a1 = side === 'L' ? -p.aL : p.aR, a2 = side === 'L' ? -p.aL - p.bL : p.aR + p.bR;
	const e = at(at(sh, dir(a1), 175), dir(a2), 165);
	return [e[0] * p.s * p.flip + p.x, (e[1] + p.bob) * p.s + p.y];
};

export const Person: React.FC<{look: Look; p: Pose; f?: number; light?: number; rim?: string; holdL?: React.ReactNode; holdR?: React.ReactNode; front?: React.ReactNode; shadow?: boolean}> = ({look, p, f = 0, light = -0.6, rim, holdL, holdR, front, shadow = true}) => {
	const bw = 125 * (look.build ?? 1), belly = look.belly ?? 0;
	const top = look.topC, topD = dk(top, 0.3), topL = lt(top, 0.12);
	const shadeX = light < 0 ? 1 : -1;
	const hand = look.gloves ?? look.skin;
	const hip = -470, sh = -800, neckY = -830;
	const torso = `M${-bw},${sh + 40} Q${-bw - 4},${sh - 4} ${-bw + 34},${sh - 14} Q${-74},${neckY + 8} ${-34},${neckY + 4} L34,${neckY + 4} Q74,${neckY + 8} ${bw - 34},${sh - 14} Q${bw + 4},${sh - 4} ${bw},${sh + 40} Q${bw + 6 + belly * 40},${hip - 150} ${bw - 18 + belly * 30},${hip} L${-bw + 18 - belly * 30},${hip} Q${-bw - 6 - belly * 40},${hip - 150} ${-bw},${sh + 40}Z`;
	const tid = `to${top.slice(1)}${Math.round(bw)}${Math.round(belly * 10)}`;
	const legW = 50 * Math.min(1.2, look.build ?? 1);
	const leg = (x: number, a: number, k: number, sd: number) => {
		const p0: Pt = [x, hip + 10], p1 = at(p0, dir(a), 230), p2 = at(p1, dir(a + k), 230);
		return (
			<g key={sd}>
				<path d={`M${p0[0] - legW},${p0[1]} L${p1[0] - legW * 0.85},${p1[1]} L${p2[0] - legW * 0.72},${p2[1] - 10} L${p2[0] + legW * 0.72},${p2[1] - 10} L${p1[0] + legW * 0.85},${p1[1]} L${p0[0] + legW},${p0[1]}Z`} fill={look.pants} stroke={OUTL} strokeWidth={4} strokeLinejoin="round" />
				<path d={`M${p0[0] + sd * legW * 0.4},${p0[1] + 20} L${p1[0] + sd * legW * 0.3},${p1[1]} L${p2[0] + sd * legW * 0.3},${p2[1] - 20}`} stroke={dk(look.pants, 0.3)} strokeWidth={2.2} fill="none" />
				<path d={`M${p1[0] - legW * 0.5},${p1[1] - 6} q${legW * 0.4},10 ${legW * 0.9},0`} stroke={dk(look.pants, 0.3)} strokeWidth={2} fill="none" />
				<path d={`M${p2[0] - 50 + sd * 6},${p2[1] - 14} Q${p2[0] - 50},${p2[1] + 6} ${p2[0] - 30},${p2[1] + 8} L${p2[0] + 64 * (p.turn >= 0 ? 1 : 0.6)},${p2[1] + 8} Q${p2[0] + 70},${p2[1] - 4} ${p2[0] + 44},${p2[1] - 24} L${p2[0] - 40},${p2[1] - 26}Z`} fill={look.shoes} stroke={OUTL} strokeWidth={3.6} strokeLinejoin="round" />
				<path d={`M${p2[0] - 20},${p2[1] - 16} Q${p2[0] + 10},${p2[1] - 22} ${p2[0] + 40},${p2[1] - 14}`} stroke={lt(look.shoes, 0.35)} strokeWidth={3} fill="none" />
			</g>
		);
	};
	const hp: Pose = {...REST, ...p};
	const tiltOrigin = `0 ${neckY}`;
	return (
		<g transform={`translate(${p.x} ${p.y}) scale(${p.s * p.flip} ${p.s})`}>
			{shadow && <ellipse cx={0} cy={6} rx={bw * 1.3} ry={26} fill="rgba(10,5,10,0.3)" />}
			<g transform={`translate(0 ${p.bob})`}>
				{leg(-40, p.legL, p.kneeL, -1)}
				{leg(40, p.legR, p.kneeR, 1)}
				<g transform={`rotate(${p.lean} 0 ${hip})`}>
					{/* neck */}
					<path d={`M-40,${neckY - 34} L-43,${neckY + 20} L43,${neckY + 20} L40,${neckY - 34}Z`} fill={dk(look.skin, 0.12)} stroke={OUTL} strokeWidth={3.4} />
					<path d={`M-40,${neckY - 30} Q0,${neckY - 6} 40,${neckY - 30} L40,${neckY - 16} Q0,${neckY + 4} -40,${neckY - 16}Z`} fill={dk(look.skin, 0.3)} opacity={0.6} />
					{/* torso (jacket / sweater colour) */}
					<path d={torso} fill={top} stroke={OUTL} strokeWidth={4.4} strokeLinejoin="round" />
					<clipPath id={tid}>
						<path d={torso} />
					</clipPath>
					{look.top !== 'sweater' && (
						<g>
							<path d={`M-36,${neckY + 4} L36,${neckY + 4} L18,${sh + 230} L-18,${sh + 230}Z`} fill={look.shirt} stroke={OUTL} strokeWidth={3} strokeLinejoin="round" />
							{look.tie && <path d={`M-9,${neckY + 14} L9,${neckY + 14} L13,${neckY + 40} L20,${sh + 175} L0,${sh + 200} L-20,${sh + 175} L-13,${neckY + 40}Z`} fill={look.tie} stroke={OUTL} strokeWidth={3} strokeLinejoin="round" />}
							{look.tie && <path d={`M-4,${neckY + 46} L-8,${sh + 165}`} stroke={lt(look.tie, 0.3)} strokeWidth={3} />}
							{look.bowtie && <path d={`M0,${neckY + 20} L-26,${neckY + 6} L-26,${neckY + 34}Z M0,${neckY + 20} L26,${neckY + 6} L26,${neckY + 34}Z`} fill={look.tie ?? '#222'} stroke={OUTL} strokeWidth={2.6} />}
							<path d={`M-34,${neckY + 4} L-6,${neckY + 34} L-38,${neckY + 46}Z M34,${neckY + 4} L6,${neckY + 34} L38,${neckY + 46}Z`} fill={look.shirt} stroke={OUTL} strokeWidth={2.6} strokeLinejoin="round" />
							{/* lapels */}
							<path d={`M-36,${neckY + 6} L-70,${sh + 40} L-50,${sh + 70} L-18,${sh + 230} L-30,${sh + 60} L-58,${sh + 40}Z`} fill={topD} stroke={OUTL} strokeWidth={2.8} strokeLinejoin="round" />
							<path d={`M36,${neckY + 6} L70,${sh + 40} L50,${sh + 70} L18,${sh + 230} L30,${sh + 60} L58,${sh + 40}Z`} fill={topD} stroke={OUTL} strokeWidth={2.8} strokeLinejoin="round" />
							<path d={`M18,${sh + 230} L${look.top === 'uniform' ? 14 : 6},${hip}`} stroke={OUTL} strokeWidth={3} />
							{look.top === 'uniform' && [0, 1, 2, 3].map((i) => <circle key={i} cx={-26} cy={sh + 260 + i * 56} r={7} fill="#e2c15a" stroke={OUTL} strokeWidth={2} />)}
							{look.top !== 'uniform' && [0, 1].map((i) => <circle key={i} cx={-6} cy={sh + 260 + i * 70} r={6} fill={topD} stroke={OUTL} strokeWidth={2} />)}
							<path d={`M${bw - 76},${sh + 90} l44,-4`} stroke={OUTL} strokeWidth={3} />
							<path d={`M${-bw + 30},${hip - 90} l60,0 M${bw - 90},${hip - 90} l60,0`} stroke={topD} strokeWidth={3} />
							{look.badge && <path d={`M${-bw + 50},${sh + 70} l10,-10 l10,10 l-3,14 l-14,0Z`} fill="#e2c15a" stroke={OUTL} strokeWidth={2} />}
							{look.top === 'coat' && <path d={`M${-bw + 18 - belly * 30},${hip} L${-bw + 6},${hip + 250} L-6,${hip + 250} L-6,${hip}Z M${bw - 18 + belly * 30},${hip} L${bw - 6},${hip + 250} L6,${hip + 250} L6,${hip}Z`} fill={top} stroke={OUTL} strokeWidth={4} strokeLinejoin="round" />}
							{look.top === 'coat' && <rect x={-bw + 12} y={hip - 30} width={bw * 2 - 24} height={26} fill={topD} stroke={OUTL} strokeWidth={3} />}
						</g>
					)}
					{look.top === 'sweater' && (
						<g>
							<path d={`M-34,${neckY + 4} Q0,${neckY + 30} 34,${neckY + 4} L34,${neckY + 26} Q0,${neckY + 48} -34,${neckY + 26}Z`} fill={topD} stroke={OUTL} strokeWidth={2.6} />
							{Array.from({length: 9}, (_, i) => <line key={i} x1={-bw + 20 + i * ((bw * 2 - 40) / 8)} y1={hip - 40} x2={-bw + 20 + i * ((bw * 2 - 40) / 8)} y2={hip} stroke={topD} strokeWidth={2} />)}
							<path d={`M${-bw + 30},${sh + 100} q20,30 10,80 M${bw - 40},${sh + 140} q-16,30 -6,70`} stroke={topD} strokeWidth={2.4} fill="none" />
						</g>
					)}
					{look.stripes && Array.from({length: 10}, (_, i) => <line key={i} x1={-bw + 14 + i * ((bw * 2 - 28) / 9)} y1={sh} x2={-bw + 14 + i * ((bw * 2 - 28) / 9)} y2={hip} stroke={topL} strokeWidth={1.4} opacity={0.5} />)}
					{look.scarf && <path d={`M-40,${neckY - 4} Q0,${neckY + 26} 40,${neckY - 4} L44,${neckY + 20} Q0,${neckY + 50} -44,${neckY + 20}Z M20,${neckY + 30} L40,${sh + 160} L10,${sh + 160}Z`} fill={look.scarf} stroke={OUTL} strokeWidth={3} />}
					{/* body cel shadow */}
					<path d={`M${shadeX * bw * 1.2},${sh - 60} L${shadeX * bw * 0.45},${sh - 60} Q${shadeX * bw * 0.6},${hip - 160} ${shadeX * bw * 0.4},${hip + 5} L${shadeX * bw * 1.2},${hip + 5}Z`} fill="#140a14" opacity={0.2} clipPath={`url(#${tid})`} />
					{/* arms */}
					<Arm p0={[-bw + 30, sh + 26]} a1={-p.aL} a2={-p.aL - p.bL} sleeve={top} cuff={look.shirt} hand={hand} h={p.hL} side={-1} hold={holdL} w={26 * (look.build ?? 1)} />
					<Arm p0={[bw - 30, sh + 26]} a1={p.aR} a2={p.aR + p.bR} sleeve={top} cuff={look.shirt} hand={hand} h={p.hR} side={1} hold={holdR} w={26 * (look.build ?? 1)} />
					{front}
					{/* head */}
					<g transform={`rotate(${p.tilt} ${tiltOrigin}) translate(0 ${neckY - 108 + p.nod * 4})`}>
						<HairBack look={look} t={p.turn} />
						<Head look={look} p={hp} light={light} f={onTwos(f)} rim={rim} />
						<HairFront look={look} t={p.turn} />
						<HatShape look={look} t={p.turn} />
						{look.phones && (
							<g>
								<path d="M-70,-10 Q-80,-118 0,-122 Q80,-118 70,-10" stroke={OUTL} strokeWidth={20} fill="none" />
								<path d="M-70,-10 Q-80,-118 0,-122 Q80,-118 70,-10" stroke={look.phones} strokeWidth={11} fill="none" />
								{[-1, 1].map((sd) => (
									<g key={sd}>
										<rect x={sd * 74 - 18} y={-34} width={36} height={62} rx={14} fill={look.phones} stroke={OUTL} strokeWidth={4} />
										<rect x={sd * 74 - (sd > 0 ? 22 : 6)} y={-24} width={8} height={42} rx={4} fill="#c9a24a" />
									</g>
								))}
							</g>
						)}
						{look.headlamp && (
							<g>
								<path d={`M-66,-70 Q0,-90 66,-70`} stroke="#222" strokeWidth={10} fill="none" />
								<rect x={-20} y={-96} width={40} height={28} rx={6} fill="#3a3a40" stroke={OUTL} strokeWidth={3} />
								<circle cx={0} cy={-82} r={9} fill="#fff6c8" stroke={OUTL} strokeWidth={2} />
							</g>
						)}
					</g>
				</g>
			</g>
		</g>
	);
};
