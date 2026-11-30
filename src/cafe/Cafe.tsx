// "Cafe" — first test of the 2D bean-head style (scratch voice). 6 shots, ~12 s.
import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CaptionsFor} from '../lebron/common';
import {camAt, Grade, INK, Look, pose, ramp, Sparkle, SpeedLines, Stage, Toon, walk} from '../toon/Toon';
import {BreakfastTower, CafeInterior, Chair, Croissant, Cup, depthScale, Egg, Jar, Palm, Plate, Street, Table} from './sets';
import timing from './timing.json';

const T = timing as {duration: number; lines: {text: string; s: number; e: number; words: {w: string; s: number; e: number}[]}[]};
const FPS = 30;
const sec = (s: number) => Math.round(s * FPS);
export const CAFE_FRAMES = sec(T.duration + 0.5);
const L = T.lines.map((l) => sec(l.s));
const W = (l: number, w: number) => sec(T.lines[l].words[w].s);
const cut = (f: number) => f - 2;

// ---------- cast ----------
export const GASTON: Look = {
	suit: '#6d2a44', suitDark: '#4a1a2e', shirt: '#f6efe2', tie: {kind: 'bow', color: '#e8b33c'}, pants: '#4a1a2e', shoes: '#2a1a14',
	pocket: '#f2c14e', belly: 0.55, width: 1.18, hat: {kind: 'boater', color: '#ecd08a', band: '#2a2a5a'},
	hair: {kind: 'none', color: '#3a2a20'}, brows: '#3a2a20', mustache: {kind: 'handlebar', color: '#3a2a20'}, monocle: true, pupil: '#1d3a5a',
};
export const HENRI: Look = {
	suit: '#f6f3ec', suitDark: '#d8d2c4', shirt: '#f6f3ec', vest: '#1f1d24', tie: {kind: 'bow', color: '#1f1d24'}, pants: '#1f1d24', shoes: '#111',
	apron: '#fbfaf6', width: 0.86, hair: {kind: 'slick', color: '#1c1a22'}, mustache: {kind: 'pencil', color: '#1c1a22'}, towel: true,
};
export const COLETTE: Look = {
	suit: '#3f7a7a', suitDark: '#2c5a5a', shirt: '#f6efe2', pants: '#3f7a7a', shoes: '#5a2a2a', width: 0.9,
	hat: {kind: 'cloche', color: '#c4566a', band: '#f2d27a'}, hair: {kind: 'bob', color: '#5a2f1f'}, pearls: true, blush: true, pupil: '#3a6a3a',
};
export const PAPA: Look = {
	suit: '#6a6a4a', suitDark: '#4a4a32', shirt: '#efe6d4', tie: {kind: 'long', color: '#7a2a2a'}, pants: '#4a4a32', shoes: '#2a1a14',
	hat: {kind: 'beret', color: '#2a2a3a'}, mustache: {kind: 'walrus', color: '#e8e4dc'}, brows: '#e8e4dc', belly: 0.3,
};

export const Newspaper: React.FC<{open?: number}> = ({open = 1}) => (
	<g transform="translate(0 -60)">
		<rect x={-150 * open} y={-130} width={300 * open} height={210} fill="#f1ead8" stroke={INK} strokeWidth={6} />
		<line x1={0} y1={-130} x2={0} y2={80} stroke="rgba(0,0,0,0.25)" strokeWidth={4} />
		<rect x={-130 * open} y={-112} width={110 * open} height={22} fill="#3a3530" />
		{[0, 1, 2, 3, 4].map((i) => (
			<g key={i}>
				<line x1={-130 * open} y1={-70 + i * 26} x2={-20 * open} y2={-70 + i * 26} stroke="#9a948a" strokeWidth={8} />
				<line x1={20 * open} y1={-100 + i * 30} x2={130 * open} y2={-100 + i * 30} stroke="#9a948a" strokeWidth={8} />
			</g>
		))}
	</g>
);
export const Bill: React.FC<{r?: number}> = ({r = 0}) => (
	<g transform={`rotate(${r}) translate(0 -70)`}>
		<rect x={-44} y={-70} width={88} height={130} fill="#fffdf4" stroke={INK} strokeWidth={5} />
		{[0, 1, 2, 3].map((i) => (
			<line key={i} x1={-30} y1={-46 + i * 22} x2={i === 3 ? 0 : 30} y2={-46 + i * 22} stroke="#8a8478" strokeWidth={6} />
		))}
		<text x={30} y={48} textAnchor="end" fontFamily='"Inter", sans-serif' fontWeight={800} fontSize={30} fill="#b8343c">
			40F
		</text>
	</g>
);
export const Key_: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s}) translate(0 -120)`}>
		<circle cx={0} cy={-40} r={40} fill="#e8b84a" stroke={INK} strokeWidth={7} />
		<circle cx={0} cy={-40} r={16} fill="#7a5212" stroke={INK} strokeWidth={5} />
		<rect x={-11} y={0} width={22} height={150} fill="#e8b84a" stroke={INK} strokeWidth={7} />
		<path d="M11,100 L48,100 L48,122 L30,122 L30,140 L11,140Z" fill="#e8b84a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<path d="M-20,-70 Q-4,-84 14,-74" stroke="#fff6c4" strokeWidth={7} fill="none" strokeLinecap="round" />
	</g>
);
export const Deed: React.FC = () => (
	<g transform="translate(0 -60) rotate(-6)">
		<rect x={-110} y={-150} width={220} height={260} fill="#f6ecd0" stroke={INK} strokeWidth={6} />
		<text x={0} y={-104} textAnchor="middle" fontFamily='"Limelight", serif' fontSize={30} fill="#3a2a1a">
			ACTE
		</text>
		{[0, 1, 2, 3].map((i) => (
			<line key={i} x1={-84} y1={-64 + i * 30} x2={84} y2={-64 + i * 30} stroke="#9a8a6a" strokeWidth={6} />
		))}
		<circle cx={60} cy={70} r={30} fill="#b8343c" stroke={INK} strokeWidth={5} />
		<path d="M50,96 l-10,34 l18,-12 l14,12 l-6,-34" fill="#b8343c" stroke={INK} strokeWidth={4} />
	</g>
);

// ---------- shots ----------
type ShotFC = React.FC<{f: number}>;

const PatronsBG: React.FC<{f: number}> = ({f}) => (
	<g>
		<Chair x={-760} y={-140} s={depthScale(-140) * 0.9} />
		<Toon look={PAPA} p={pose(f, [{f: 0, x: -760, y: -60, s: depthScale(-140) * 0.95, eyes: 'half', mouth: 'flat', aL: 34, bL: 70, aR: 34, bR: 70, tilt: -4}, {f: 60, tilt: 3}, {f: 120, tilt: -4}])} front={<Newspaper />} />
		<Table x={-760} y={-110} s={depthScale(-110) * 0.75} />
		<Chair x={700} y={-150} s={depthScale(-150) * 0.9} />
		<Toon look={COLETTE} p={pose(f, [{f: 0, x: 700, y: -70, s: depthScale(-150) * 0.9, turn: -0.6, eyes: 'happy', mouth: 'smile', aR: 20, bR: 120}, {f: 40, aR: 30, bR: 140, eyes: 'closed', mouth: 'o'}, {f: 80, aR: 20, bR: 120, eyes: 'happy', mouth: 'smile'}])} holdR={<Cup x={0} y={-10} s={0.6} />} />
		<Table x={700} y={-120} s={depthScale(-120) * 0.75}>
			<Croissant x={-60} y={-14} s={0.7} />
		</Table>
	</g>
);

const HeroTable: React.FC<{f: number; eaten?: number; cloth?: string}> = ({f, eaten = 0}) => (
	<Table x={60} y={150} s={1.25}>
		<BreakfastTower x={150} y={-10} s={0.62} eaten={eaten} />
		<Plate x={-110} y={8} s={1}>
			<Egg x={-20} y={-4} />
			<Egg x={34} y={-8} />
		</Plate>
		<Cup x={-200} y={2} s={0.8} steam={f / 30} />
		<Jar x={30} y={20} c="#b8343c" />
		<Jar x={-30} y={26} c="#e89b2a" />
	</Table>
);

/** S1: open on Gaston mid-bite behind the tower; slow push. */
const S1: ShotFC = ({f}) => {
	const bite = (k: number) => (k % 24 < 12 ? 'chew' : 'smile');
	const p = pose(f, [
		{f: 0, x: -60, y: 110, s: 1.12, aR: 60, bR: 100, aL: 20, bL: 40, eyes: 'happy', mouth: 'gasp', tilt: 6},
		{f: 8, aR: 40, bR: 120, mouth: 'chew', eyes: 'closed', e: 'back'},
		{f: 22, mouth: 'smile', eyes: 'happy', tilt: -4},
		{f: 34, mouth: 'chew', tilt: 4, aL: 50, bL: 90},
		{f: 48, mouth: 'smug', eyes: 'half', brow: -8, tilt: -2},
	]);
	if (f > 22 && f < 48) p.mouth = bite(f);
	const cam = camAt(f, {x: -20, y: -250, z: 1.3}, {x: 0, y: -290, z: 1.48}, 0, 60, 'out');
	return (
		<Stage cam={cam}>
			<CafeInterior f={f} patrons={<PatronsBG f={f} />} fg={<Palm x={-760} y={900} s={1.4} dark />}>
				<Chair x={-60} y={90} s={1.1} />
				<Toon look={GASTON} p={p} holdR={f < 22 ? <Croissant x={0} y={-30} s={0.9} r={30} /> : undefined} holdL={<g transform="translate(0 -40)"><rect x={-4} y={-70} width={8} height={90} fill="#c9c9c9" stroke={INK} strokeWidth={3} /></g>} />
				<HeroTable f={f} />
			</CafeInterior>
		</Stage>
	);
};

/** S2: insert — tilt up the tower ("biggest breakfast"). */
const S2: ShotFC = ({f}) => {
	const cam = camAt(f, {x: 240, y: -120, z: 2.3}, {x: 240, y: -500, z: 2.0}, 0, 40, 'io');
	const p = pose(f, [
		{f: 0, x: -60, y: 110, s: 1.12, aR: 70, bR: 80, eyes: 'wide', mouth: 'grin', lookX: 1, lookY: -0.6, tilt: 8},
		{f: 18, aR: 110, bR: 40, e: 'back'},
		{f: 30, mouth: 'open'},
	]);
	return (
		<Stage cam={cam}>
			<CafeInterior f={f} lamps>
				<Chair x={-60} y={90} s={1.1} />
				<Toon look={GASTON} p={p} />
				<HeroTable f={f} eaten={f > 26 ? 1 : 0} />
				<Sparkle x={250} y={-430} t={(f - 4) / 18} size={46} />
				<Sparkle x={370} y={-230} t={(f - 12) / 18} size={34} />
			</CafeInterior>
		</Stage>
	);
};

/** S3: he stands, tips hat, strolls to the door; Henri in FG with the bill does a double take. */
const S3: ShotFC = ({f}) => {
	const W1 = W(1, 4) - L[1]; // "walked" -> walking
	const D = W(1, 7) - L[1]; // "paying" -> double take
	const g0 = pose(f, [
		{f: 0, x: 0, y: 110, s: 1.12, eyes: 'half', mouth: 'smug', brow: -6, aR: 20, bR: 30},
		{f: 8, y: 40, sq: -0.04, aL: 150, bL: 30, eyes: 'happy', mouth: 'smile', e: 'back'},
		{f: 16, aL: 10, bL: 10},
	]);
	const wk = f > W1 ? walk(f - W1, 1, 1.3) : {};
	const gx = f > W1 ? ramp(f, W1, W1 + 44, 0, 1150, 'in') : 0;
	const gp = {...g0, ...wk, x: gx, y: 40 + (wk.bob ?? 0), bob: 0, mouth: 'whistle' as const, eyes: 'closed' as const, sq: 0};
	const henri = pose(f, [
		{f: 0, x: -340, y: 640, s: 1.75, turn: 0.8, aR: 60, bR: 80, eyes: 'open', mouth: 'smile', lookX: 1},
		{f: D - 6, eyes: 'open', mouth: 'flat', lookX: 1},
		{f: D, eyes: 'shock', mouth: 'gasp', brow: -14, browY: -16, sq: -0.08, tilt: -6, aR: 120, bR: 30, e: 'snap'},
		{f: D + 8, sq: 0, tilt: 4, e: 'back'},
	]);
	const cam = camAt(f, {x: 80, y: -150, z: 0.82}, {x: 240, y: -170, z: 0.86}, 0, 70, 'io');
	return (
		<Stage cam={cam}>
			<CafeInterior f={f} patrons={<PatronsBG f={f} />}>
				{f <= W1 && <Chair x={-60} y={90} s={1.1} />}
				<Toon look={GASTON} p={f > W1 ? gp : g0} />
				<HeroTable f={f} eaten={1} />
				<Toon look={HENRI} p={henri} holdR={<Bill r={-10} />} />
				{f > D && f < D + 14 && <SpeedLines y={-620} x={-330} f={f} dir={-1} n={5} len={90} spread={300} />}
			</CafeInterior>
		</Stage>
	);
};

/** S4: street truck — Gaston strolls, Henri bursts out and sprints; pigeons scatter. */
const S4: ShotFC = ({f}) => {
	const burst = W(2, 4) - L[2] - 4; // "waiter"
	const gx = ramp(f, 0, 86, 800, 1350, 'lin');
	const gw = walk(f, 1, 1);
	const gp = pose(f, [{f: 0, y: 0, s: 1, eyes: 'closed', mouth: 'whistle', brow: -4}]);
	const hx = f < burst ? 180 : ramp(f, burst, burst + 60, 380, 900, 'io');
	const hr = f >= burst ? walk(f, 1, 1.15, 1) : {};
	const hp = pose(f, [
		{f: 0, eyes: 'squint', mouth: 'grin', brow: 18},
		{f: burst + 40, eyes: 'squint', mouth: 'open', brow: 22},
	]);
	const cam = camAt(f, {x: 330, y: -215, z: 0.95}, {x: 1000, y: -225, z: 0.98}, 0, 76, 'io');
	return (
		<Stage cam={cam}>
			<Street f={f} pigeons={f > burst + 22 ? (f - burst - 22) / 26 : 0} fgLamps={[-260, 2300]}>
				<Toon look={GASTON} p={{...gp, ...gw, x: gx, y: gw.bob ?? 0, bob: 0, s: 1}} />
				{f >= burst - 2 && (
					<g>
						<Toon look={HENRI} p={{...hp, ...hr, x: hx, y: (hr.bob ?? 0) * 1.2, bob: 0, s: 1.04, aR: 160, bR: 10}} holdR={<Bill r={20} />} />
						<SpeedLines y={-300} x={hx - 60} f={f} dir={1} n={5} len={180} spread={360} />
					</g>
				)}
			</Street>
		</Stage>
	);
};

/** S5: Gaston turns and raises the key + deed; Henri skids. */
const S5: ShotFC = ({f}) => {
	const B = W(3, 3) - L[3]; // "bought"
	const g = pose(f, [
		{f: 0, x: 1350, y: 0, s: 1, turn: 0.6, eyes: 'closed', mouth: 'whistle', aL: 10, aR: 10},
		{f: 8, turn: -0.5, eyes: 'half', mouth: 'smug', brow: -10, e: 'back'},
		{f: B - 4, aR: 40, bR: 60, sq: 0.05},
		{f: B + 4, aR: 160, bR: -10, sq: -0.05, eyes: 'happy', mouth: 'grin', e: 'back'},
		{f: B + 30, aR: 150, bR: 0, sq: 0, tilt: -6},
	]);
	const h = pose(f, [
		{f: 0, x: 900, y: 0, s: 1.04, lean: -22, lL: 40, kL: 0, lR: 20, kR: 30, aL: 60, aR: 120, eyes: 'squint', mouth: 'open', brow: 20, turn: 0.7},
		{f: 10, x: 1010, lean: -10, e: 'out'},
		{f: 16, lean: 0, lL: -4, lR: 4, kR: 0, aL: 10, aR: 60, bR: 70, eyes: 'open', mouth: 'flat', brow: 6},
		{f: B + 2, eyes: 'wide', mouth: 'o', brow: -10, browY: -14, lookY: -1, lookX: 1},
	]);
	const cam = camAt(f, {x: 1180, y: -210, z: 0.95}, {x: 1250, y: -330, z: 1.18}, 0, 60, 'io');
	return (
		<Stage cam={cam}>
			<Street f={f + 90} pigeons={2} fgLamps={[2500]}>
				{f < 14 && [0, 1, 2].map((i) => <circle key={i} cx={960 - i * 40} cy={-10} r={30 + i * 10 - f} fill="#e6ddd0" opacity={0.8} />)}
				<Toon look={HENRI} p={h} holdR={<Bill r={-10} />} />
				<Toon look={GASTON} p={g} holdR={f > B - 2 ? <Key_ s={1.4} /> : undefined} holdL={<Deed />} />
				<Sparkle x={1470} y={-1000} t={(f - B - 4) / 16} size={60} />
				<Sparkle x={1560} y={-900} t={(f - B - 10) / 16} size={40} />
			</Street>
		</Stage>
	);
};

/** S6: Henri close-up — frozen, eye twitch, sweat, bill flutters down. */
const S6: ShotFC = ({f}) => {
	const h = pose(f, [
		{f: 0, x: 1010, y: 0, s: 1.04, eyes: 'wide', mouth: 'o', brow: -10, browY: -14, aR: 60, bR: 70},
		{f: 12, eyes: 'shock', mouth: 'wobble', sweat: 0.2},
		{f: 40, sweat: 1, tilt: -3, aR: 10, bR: 10},
		{f: 52, eyes: 'half', mouth: 'flat', brow: 10, browY: 0},
	], {}, true);
	const tw = f > 14 && f % 6 < 2 ? 4 : 0;
	const cam = camAt(f, {x: 1010, y: -470, z: 2.2}, {x: 1010, y: -480, z: 2.5}, 0, 60, 'io');
	const billY = f > 40 ? (f - 40) * 14 : 0;
	return (
		<Stage cam={{...cam, r: tw ? 0.4 : 0}}>
			<Street f={f + 160} pigeons={2} fgLamps={[]}>
				<Toon look={HENRI} p={{...h, browY: h.browY - tw}} holdR={f < 40 ? <Bill r={-10} /> : undefined} />
				{f >= 40 && (
					<g transform={`translate(${1120 + Math.sin(f / 3) * 30} ${-260 + billY}) rotate(${Math.sin(f / 4) * 30})`}>
						<Bill />
					</g>
				)}
			</Street>
		</Stage>
	);
};

type Tr = 'cut' | 'whip' | 'zoom';
const SHOTS: {at: number; C: ShotFC; tr: Tr}[] = [
	{at: 0, C: S1, tr: 'cut'},
	{at: cut(W(0, 6)), C: S2, tr: 'zoom'},
	{at: cut(L[1]), C: S3, tr: 'cut'},
	{at: cut(L[2]), C: S4, tr: 'whip'},
	{at: cut(L[3]), C: S5, tr: 'cut'},
	{at: cut(L[4]), C: S6, tr: 'zoom'},
];
const TLEN: Record<Tr, number> = {cut: 0, whip: 8, zoom: 6};

const ShotLayer: React.FC<{i: number}> = ({i}) => {
	const g = useCurrentFrame();
	const s = SHOTS[i];
	const f = g - s.at;
	const tl = TLEN[s.tr];
	let style: React.CSSProperties = {};
	if (tl && f < tl / 2) {
		const q = (f + tl / 2) / tl; // 0..1 over transition
		if (s.tr === 'whip') style = {transform: `translateX(${(1 - q) * 1080}px)`, filter: `blur(${(1 - q) * 30}px)`};
		if (s.tr === 'zoom') style = {transform: `scale(${1.25 - 0.25 * q})`, opacity: q, filter: `blur(${(1 - q) * 14}px)`};
	}
	const next = SHOTS[i + 1];
	if (next && TLEN[next.tr] && g >= next.at - TLEN[next.tr] / 2) {
		const q = (g - (next.at - TLEN[next.tr] / 2)) / TLEN[next.tr];
		if (next.tr === 'whip') style = {transform: `translateX(${-q * 1080}px)`, filter: `blur(${q * 30}px)`};
	}
	const C = s.C;
	return (
		<AbsoluteFill style={style}>
			<C f={f} />
		</AbsoluteFill>
	);
};

const CUES: {at: number; src: string; v: number; len?: number}[] = [
	{at: 0, src: 'bar_ambience', v: 0.25, len: L[2]},
	{at: 2, src: 'munch', v: 0.5},
	{at: 26, src: 'munch', v: 0.4},
	{at: cut(W(0, 6)), src: 'ding', v: 0.25},
	{at: cut(L[1]) + 8, src: 'pop', v: 0.3},
	{at: W(1, 7) - 2, src: 'bonk', v: 0.35},
	{at: cut(L[2]) - 4, src: 'whoosh', v: 0.35},
	{at: cut(L[2]), src: 'street', v: 0.3},
	{at: cut(L[2]) + W(2, 4) - L[2] - 4, src: 'bell', v: 0.35},
	{at: cut(L[2]) + W(2, 4) - L[2] + 20, src: 'rustle', v: 0.4},
	{at: cut(L[3]) + 2, src: 'slide', v: 0.4},
	{at: W(3, 3), src: 'ring', v: 0.3},
	{at: cut(L[4]), src: 'sadtrombone', v: 0.4},
];

export const Cafe: React.FC = () => {
	const [h] = React.useState(() => delayRender('fonts'));
	React.useEffect(() => {
		const fonts = [new FontFace('Limelight', `url(${staticFile('fonts/Limelight-Regular.ttf')})`), new FontFace('Lilita One', `url(${staticFile('fonts/LilitaOne-Regular.ttf')})`)];
		Promise.all(fonts.map((x) => x.load())).then((fs) => {
			fs.forEach((x) => document.fonts.add(x));
			continueRender(h);
		});
	}, [h]);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{SHOTS.map((s, i) => {
				const next = SHOTS[i + 1];
				const start = Math.max(0, s.at - TLEN[s.tr] / 2);
				const end = next ? next.at + TLEN[next.tr] / 2 : CAFE_FRAMES;
				return (
					<Sequence key={i} from={start} durationInFrames={end - start} layout="none">
						<Sequence from={-start} layout="none">
							<ShotLayer i={i} />
						</Sequence>
					</Sequence>
				);
			})}
			<Grade warm={0.12} vig={0.45} />
			<CaptionsFor timing={T} />
			<Audio src={staticFile('vo/cafe.wav')} />
			<Audio src={staticFile('sfx/bed_cafe.wav')} volume={0.32} />
			{CUES.map((c, i) => (
				<Sequence key={i} from={Math.max(0, c.at)} durationInFrames={c.len}>
					<Audio src={staticFile(`sfx/${c.src}.wav`)} volume={c.v} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
