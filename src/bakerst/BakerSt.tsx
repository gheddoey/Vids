// Baker Street robbery (1971) — 2.5D experiment, opening 4 lines (scratch voice).
// Strong multiplane depth: camera flies through a window, parallax rooftops, a cross-section tunnel,
// and 2.5D inserts where knobs, reels and fingers are separate depth cards.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CaptionsFor} from '../lebron/common';
import {Float, Prop, rnd} from '../toon/Actors';
import {Cam3, Card, lerpCam, Poly, quadXY, quadXZ, Stage3D, useSettle} from '../toon/Stage3D';
import {ease, Ease, Grade} from '../toon/Toon';
import {RActor} from '../real/Graphics';
import {useRealFonts} from '../real/RealScene';
import {Look, OUTL, Pose} from '../real/Person';
import {rpose, RKey} from '../real/anim';
import {AwDefs, lightPatch, roomPolys} from '../antwerp/sets';
import timing from './timing.json';

const T = timing as {duration: number; lines: {text: string; s: number; e: number; words: {w: string; s: number; e: number}[]}[]};
const sec = (s: number) => Math.round(s * 30);
export const BAKER_FRAMES = sec(T.duration + 0.6);
const W = (l: number, w: number) => sec(T.lines[l].words[w].s);
const cam = (f: number, a: Cam3, b: Cam3, f0: number, f1: number, e: Ease = 'io') => lerpCam(a, b, ease((f - f0) / (f1 - f0), e));
const ramp = (f: number, f0: number, f1: number, a: number, b: number, e: Ease = 'io') => a + (b - a) * ease((f - f0) / (f1 - f0), e);
const P = (f: number, keys: RKey[], base: Partial<Pose> = {}) => rpose(f, keys, base);
const COND = '"Oswald", sans-serif';
const NIGHT = 'linear-gradient(#070b1c, #121c38 55%, #24304e)';
type FC = React.FC<{f: number}>;

// ------------------------------------------------------------------ cast
const ROBERT: Look = {skin: '#eec39e', hair: '#5a3a22', hairStyle: 'short', eye: '#3a5a7a', jaw: 0.95, beard: 'mustache', phones: '#2a2a30',
	top: 'sweater', topC: '#8a5a2a', shirt: '#d8c7a0', pants: '#4a3a2a', shoes: '#2a1a14', build: 0.95};
const LOOKOUT: Look = {skin: '#dcae88', hair: '#3a2a20', hairStyle: 'short', eye: '#4a4a3a', stubble: 0.5, hat: 'flatcap', hatColor: '#4a4036', scarf: '#7a2a2a',
	top: 'coat', topC: '#3a3a30', shirt: '#2a2a2a', pants: '#2a2a2a', shoes: '#141414', build: 1.0, gloves: '#2a2a2a'};
const DIGGER1: Look = {skin: '#d8a482', hair: '#2a2018', hairStyle: 'cropped', eye: '#3a2a1a', stubble: 0.7, hat: 'beanie', hatColor: '#3a4a3a',
	top: 'sweater', topC: '#4a4a40', shirt: '#4a4a40', pants: '#3a3428', shoes: '#2a1e14', build: 1.1};
const DIGGER2: Look = {skin: '#e6bc98', hair: '#8a6a3a', hairStyle: 'curly', eye: '#4a6a3a', stubble: 0.4, headlamp: true,
	top: 'sweater', topC: '#5a3a2a', shirt: '#5a3a2a', pants: '#3a3428', shoes: '#2a1e14', build: 0.95};

// ------------------------------------------------------------------ props
export const Radio: React.FC<{f: number; on?: number}> = ({f, on = 1}) => {
	const needle = -50 + ((f * 1.6) % 100);
	return (
		<g>
			<rect x={-300} y={-330} width={600} height={330} rx={18} fill="#5a3a24" stroke={OUTL} strokeWidth={8} />
			<rect x={-280} y={-310} width={560} height={290} rx={10} fill="#2a2420" />
			{/* dial window */}
			<rect x={-250} y={-290} width={300} height={110} rx={8} fill={on ? '#f2d58a' : '#5a4a30'} stroke={OUTL} strokeWidth={6} />
			{on > 0 && <rect x={-250} y={-290} width={300} height={110} rx={8} fill="url(#glowW)" opacity={0.6} />}
			{Array.from({length: 21}, (_, i) => <line key={i} x1={-235 + i * 13.5} y1={-280} x2={-235 + i * 13.5} y2={i % 5 ? -262 : -250} stroke="#3a2a12" strokeWidth={3} />)}
			{['MW', 'SW', 'VHF'].map((t, i) => (
				<text key={t} x={-230} y={-226 + i * 18} fontFamily={COND} fontWeight={700} fontSize={14} fill="#3a2a12">
					{t}
				</text>
			))}
			<line x1={-100 + needle} y1={-288} x2={-100 + needle} y2={-182} stroke="#c0242f" strokeWidth={5} />
			{/* VU meter */}
			<rect x={80} y={-290} width={170} height={110} rx={8} fill="#f6efdc" stroke={OUTL} strokeWidth={6} />
			<path d="M100,-200 A70,70 0 0 1 230,-200" stroke="#3a2a12" strokeWidth={3} fill="none" />
			<path d="M200,-240 A70,70 0 0 1 230,-200" stroke="#c0242f" strokeWidth={6} fill="none" />
			<line x1={165} y1={-190} x2={165 + Math.sin(((Math.sin(f * 0.9) * 0.5 + 0.5) * 1.4 - 0.7)) * 70 * on} y2={-190 - Math.cos((Math.sin(f * 0.9) * 0.5 + 0.5) * 1.4 - 0.7) * 70} stroke={OUTL} strokeWidth={4} />
			{/* speaker grille */}
			<rect x={-250} y={-160} width={300} height={120} rx={10} fill="#3a2e24" stroke={OUTL} strokeWidth={5} />
			{Array.from({length: 8}, (_, i) => <line key={i} x1={-240} y1={-148 + i * 14} x2={40} y2={-148 + i * 14} stroke="#1a1410" strokeWidth={6} />)}
			{/* knobs */}
			{[110, 200].map((x, i) => (
				<g key={x} transform={`translate(${x} -100) rotate(${i ? f * 3 : -30})`}>
					<circle r={36} fill="#1a1a1a" stroke={OUTL} strokeWidth={6} />
					<circle r={26} fill="#2e2e2e" />
					<rect x={-4} y={-32} width={8} height={20} fill="#e8e8e8" />
				</g>
			))}
			<circle cx={260} cy={-40} r={9} fill={on ? '#ff3a2a' : '#4a1a1a'} />
			<path d="M-270,-320 L270,-320" stroke="#8a6040" strokeWidth={6} />
		</g>
	);
};
const Microphone: React.FC = () => (
	<g>
		<ellipse cx={0} cy={0} rx={70} ry={16} fill="#2a2a30" stroke={OUTL} strokeWidth={5} />
		<rect x={-8} y={-230} width={16} height={230} fill="#8a8e96" stroke={OUTL} strokeWidth={4} />
		<rect x={-30} y={-330} width={60} height={110} rx={28} fill="#c4c9d0" stroke={OUTL} strokeWidth={6} />
		{Array.from({length: 5}, (_, i) => <line key={i} x1={-24} y1={-310 + i * 18} x2={24} y2={-310 + i * 18} stroke="#6a6e76" strokeWidth={3} />)}
	</g>
);
const DeskLamp: React.FC<{on?: number}> = ({on = 1}) => (
	<g>
		<circle cx={60} cy={-330} r={360} fill="url(#glowO)" opacity={on * 0.75} />
		<ellipse cx={0} cy={0} rx={80} ry={18} fill="#2a5a3a" stroke={OUTL} strokeWidth={5} />
		<path d="M0,-10 L-40,-260 L80,-380" stroke={OUTL} strokeWidth={14} fill="none" strokeLinejoin="round" />
		<path d="M0,-10 L-40,-260 L80,-380" stroke="#2f6e4a" strokeWidth={7} fill="none" strokeLinejoin="round" />
		<path d="M40,-420 L170,-360 L130,-290 L10,-350Z" fill="#2f6e4a" stroke={OUTL} strokeWidth={6} strokeLinejoin="round" />
		<ellipse cx={80} cy={-310} rx={40} ry={14} fill="#fff3c8" />
	</g>
);
const Mug: React.FC = () => (
	<g>
		<path d="M-40,0 L-44,-100 L44,-100 L40,0Z" fill="#e8e0cc" stroke={OUTL} strokeWidth={5} />
		<path d="M44,-80 Q80,-80 74,-46 Q70,-24 42,-28" fill="none" stroke={OUTL} strokeWidth={6} />
		<rect x={-44} y={-70} width={88} height={20} fill="#2f5a8a" />
		<ellipse cx={0} cy={-100} rx={44} ry={9} fill="#5a3420" stroke={OUTL} strokeWidth={3} />
	</g>
);
const Logbook: React.FC = () => (
	<g transform="rotate(-6)">
		<rect x={-130} y={-30} width={260} height={30} fill="#7a2a1a" stroke={OUTL} strokeWidth={5} />
		<path d="M-120,-30 L120,-30 L110,-50 L-110,-50Z" fill="#f2ead6" stroke={OUTL} strokeWidth={4} />
		<line x1={0} y1={-50} x2={0} y2={-30} stroke={OUTL} strokeWidth={3} />
	</g>
);

// ------------------------------------------------------------------ Robert's flat (interior, 1971)
const RX = 1000, RZ0 = -900, RZ1 = 1300, RH = 1800;
const flatPolys = (): Poly[] => [
	...roomPolys({x: RX, z0: RZ0, z1: RZ1, h: RH, floor: ['#6a4a30', '#5e4229'], tile: 160, wall: '#6a7a5a', wallLow: '#4e5a40', low: 160, ceil: '#d8cdb0'}),
	{pts: quadXZ(-600, 500, -500, 500), fill: '#7a2a2a', op: 0.9},
	{pts: quadXZ(-560, 460, -460, 460), fill: '#9a4a2a', op: 0.6},
	lightPatch(-150, -400, 700, 500, 0.22, '#ffcf8a'),
];
const Flat: React.FC<{f: number}> = ({f}) => (
	<>
		<Card x={0} y={0} z={RZ0 + 2} vb={[-RX, -RH, RX * 2, RH]} noDof res={0.6}>
			{/* wallpaper */}
			<rect x={-RX} y={-RH} width={RX * 2} height={RH} fill="#6a7a5a" />
			{Array.from({length: 22}, (_, i) => (
				<g key={i}>
					<rect x={-RX + i * 92} y={-RH} width={46} height={RH} fill="#73845f" />
					{Array.from({length: 9}, (_, k) => <circle key={k} cx={-RX + 23 + i * 92} cy={-RH + 100 + k * 190} r={14} fill="#c9a24a" opacity={0.4} />)}
				</g>
			))}
			<rect x={-RX} y={-160} width={RX * 2} height={160} fill="#4e5a40" />
			{/* window with London night */}
			<rect x={-260} y={-1520} width={620} height={860} fill="#0e1830" stroke="#e8e2d2" strokeWidth={24} />
			<rect x={-248} y={-1508} width={596} height={836} fill={NIGHT_SKY} />
			{[[-240, 260], [-110, 200], [10, 300], [150, 230], [260, 280]].map(([x, h], i) => (
				<g key={i}>
					<rect x={x} y={-672 - h} width={120} height={h} fill="#1a2236" />
					{Array.from({length: 4}, (_, k) => <rect key={k} x={x + 16 + (k % 2) * 50} y={-640 - h + 30 + Math.floor(k / 2) * 70} width={24} height={36} fill={rnd(i * 7 + k) > 0.5 ? '#ffcf7a' : '#2a3452'} />)}
					<rect x={x + 30} y={-700 - h} width={20} height={40} fill="#1a2236" />
				</g>
			))}
			<rect x={-30} y={-1500} width={50} height={520} fill="#2a3452" />
			<rect x={-50} y={-1520} width={90} height={30} fill="#2a3452" />
			<circle cx={260} cy={-1400} r={44} fill="#f2ecd6" />
			{Array.from({length: 30}, (_, i) => <line key={i} x1={-240 + rnd(i) * 580} y1={-1500 + ((rnd(i + 4) * 820 + f * 18) % 820)} x2={-246 + rnd(i) * 580} y2={-1470 + ((rnd(i + 4) * 820 + f * 18) % 820)} stroke="#9ab0d0" strokeWidth={3} opacity={0.6} />)}
			<line x1={50} y1={-1508} x2={50} y2={-672} stroke="#e8e2d2" strokeWidth={16} />
			<line x1={-248} y1={-1090} x2={348} y2={-1090} stroke="#e8e2d2" strokeWidth={16} />
			<path d="M-248,-1508 L-120,-1508 Q-140,-1100 -248,-680Z M348,-1508 L220,-1508 Q240,-1100 348,-680Z" fill="#c98a4a" opacity={0.92} stroke={OUTL} strokeWidth={4} />
			<rect x={-300} y={-680} width={700} height={30} fill="#e8e2d2" stroke={OUTL} strokeWidth={5} />
			{/* bookshelf */}
			<rect x={-940} y={-1500} width={500} height={1340} fill="#5a3a24" stroke={OUTL} strokeWidth={7} />
			{[0, 1, 2, 3].map((r) => (
				<g key={r}>
					<rect x={-930} y={-1180 + r * 300} width={480} height={20} fill="#7a5034" />
					{Array.from({length: 10}, (_, k) => <rect key={k} x={-920 + k * 46} y={-1180 + r * 300 - 180 - (k % 3) * 20} width={40} height={180 + (k % 3) * 20} fill={['#7a2a2a', '#2f5a8a', '#c9a24a', '#3f7a4a', '#5a3a6a'][(k + r) % 5]} stroke={OUTL} strokeWidth={3} />)}
				</g>
			))}
			{/* QSL cards pinned on the wall */}
			{Array.from({length: 6}, (_, i) => (
				<g key={i} transform={`translate(${520 + (i % 3) * 140} ${-1420 + Math.floor(i / 3) * 140}) rotate(${(rnd(i) - 0.5) * 14})`}>
					<rect x={-56} y={-40} width={112} height={80} fill={['#f2ead6', '#e6f0f6', '#f6e6e6'][i % 3]} stroke={OUTL} strokeWidth={3} />
					<text x={0} y={8} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={26} fill={['#b8343c', '#2f5a8a', '#3f7a4a'][i % 3]}>
						{['G3ABC', 'W2XY', 'DL4RT', 'F6KQ', 'PA0NL', 'EI7GG'][i]}
					</text>
					<circle cx={0} cy={-34} r={5} fill="#c0242f" />
				</g>
			))}
			{/* wall clock */}
			<g transform="translate(840 -880)">
				<circle r={70} fill="#f2efe6" stroke="#5a3a24" strokeWidth={12} />
				<line x1={0} y1={0} x2={0} y2={-44} stroke={OUTL} strokeWidth={6} transform="rotate(330)" />
				<line x1={0} y1={0} x2={0} y2={-56} stroke={OUTL} strokeWidth={4} transform={`rotate(${f * 6})`} />
			</g>
		</Card>
		{/* desk with the radio station */}
		<Prop x={-260} z={-520} w={1500} h={1100} noDof>
			<rect x={-620} y={-520} width={1240} height={50} rx={8} fill="#7a5034" stroke={OUTL} strokeWidth={8} />
			<rect x={-600} y={-470} width={1200} height={470} fill="#5a3a24" stroke={OUTL} strokeWidth={7} />
			{[0, 1].map((i) => <rect key={i} x={-570 + i * 640} y={-440} width={500} height={180} rx={6} fill="#6a4430" stroke="#3a2014" strokeWidth={5} />)}
			<g transform="translate(-260 -520)">
				<Radio f={f} />
			</g>
			<g transform="translate(-20 -520)">
				<Microphone />
			</g>
			<g transform="translate(470 -520)">
				<DeskLamp />
			</g>
			<g transform="translate(330 -520)">
				<Mug />
			</g>
			<g transform="translate(150 -510)">
				<Logbook />
			</g>
		</Prop>
		<Prop x={720} z={-560} w={500} h={1200}>
			<rect x={-30} y={-900} width={60} height={900} fill="#3a2a1a" stroke={OUTL} strokeWidth={5} />
			<path d="M-200,-900 L200,-900 L130,-1100 L-130,-1100Z" fill="#e8c88a" stroke={OUTL} strokeWidth={6} />
			<ellipse cx={0} cy={0} rx={140} ry={26} fill="#3a2a1a" stroke={OUTL} strokeWidth={5} />
		</Prop>
	</>
);
const NIGHT_SKY = '#16224a';

/** Georgian terrace facade with a window hole the camera flies through (front plane z = RZ1). */
const Facade: React.FC<{f: number}> = ({f}) => {
	const hole = 'M-280,-1560 L380,-1560 L380,-640 L-280,-640Z';
	return (
		<Card x={0} y={0} z={RZ1} vb={[-2600, -3600, 5200, 3640]} anchor={[0.5, 3600 / 3640]} noDof res={0.5}>
			<path d={`M-2600,-3600 L2600,-3600 L2600,40 L-2600,40Z ${hole}`} fill="#7a3a2a" fillRule="evenodd" />
			<clipPath id="wallHole">
				<path d={`M-2600,-3600 L2600,-3600 L2600,40 L-2600,40Z ${hole}`} clipRule="evenodd" />
			</clipPath>
			<g clipPath="url(#wallHole)">
				{Array.from({length: 92}, (_, r) => <line key={r} x1={-2600} y1={-3600 + r * 40} x2={2600} y2={-3600 + r * 40} stroke="#6a3022" strokeWidth={3} />)}
				{Array.from({length: 120}, (_, i) => <line key={`r${i}`} x1={-2600 + rnd(i) * 5200} y1={-3600 + ((rnd(i + 2) * 3600 + f * 60) % 3600)} x2={-2612 + rnd(i) * 5200} y2={-3540 + ((rnd(i + 2) * 3600 + f * 60) % 3600)} stroke="#9ab0d0" strokeWidth={4} opacity={0.5} />)}
			</g>
			{/* other windows */}
			{[-1500, 1500].map((x) => [-1560, -2900].map((y) => (
				<g key={`${x}${y}`}>
					<rect x={x - 330} y={y} width={660} height={920} fill="#1a2440" stroke="#efe9dc" strokeWidth={30} />
					<line x1={x} y1={y} x2={x} y2={y + 920} stroke="#efe9dc" strokeWidth={14} />
					<line x1={x - 330} y1={y + 460} x2={x + 330} y2={y + 460} stroke="#efe9dc" strokeWidth={14} />
					{rnd(x + y) > 0.5 && <rect x={x - 300} y={y + 30} width={600} height={400} fill="#ffcf7a" opacity={0.8} />}
				</g>
			)))}
			<g>
				<rect x={-280} y={-2900} width={660} height={920} fill="#1a2440" stroke="#efe9dc" strokeWidth={30} />
				<line x1={50} y1={-2900} x2={50} y2={-1980} stroke="#efe9dc" strokeWidth={14} />
			</g>
			{/* the lit window frame (our window) */}
			<path d={hole} fill="none" stroke="#efe9dc" strokeWidth={36} />
			<rect x={-320} y={-640} width={740} height={40} fill="#efe9dc" stroke={OUTL} strokeWidth={6} />
			<path d="M-330,-1600 L430,-1600 L400,-1560 L-300,-1560Z" fill="#efe9dc" stroke={OUTL} strokeWidth={5} />
			{/* door with fanlight, railings, house number */}
			<g transform="translate(1500 0)">
				<rect x={-260} y={-1100} width={520} height={1100} fill="#1a1a22" stroke="#efe9dc" strokeWidth={24} />
				<path d="M-260,-1100 A260,260 0 0 1 260,-1100Z" fill="#ffcf7a" stroke="#efe9dc" strokeWidth={20} />
				<circle cx={160} cy={-560} r={18} fill="#c9a24a" />
				<text x={0} y={-760} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={60} fill="#c9a24a">
					48
				</text>
			</g>
			{Array.from({length: 40}, (_, i) => <line key={i} x1={-2600 + i * 90} y1={-500} x2={-2600 + i * 90} y2={40} stroke="#141414" strokeWidth={12} />)}
			<line x1={-2600} y1={-500} x2={1200} y2={-500} stroke="#141414" strokeWidth={14} />
		</Card>
	);
};
const streetPolysB = (): Poly[] => [
	{pts: quadXZ(-4000, 4000, RZ1, RZ1 + 700), fill: '#4a4a50'},
	{pts: quadXY(-4000, 4000, 0, 40, RZ1 + 700), fill: '#3a3a40'},
	{pts: quadXZ(-4000, 4000, RZ1 + 700, 9000, 40), fill: '#1e2028'},
	lightPatch(1800, RZ1 + 1400, 700, 400, 0.25, '#ffcf7a', 39),
	...Array.from({length: 20}, (_, i) => lightPatch(-3000 + i * 330, RZ1 + 1200 + (i % 3) * 300, 90, 30, 0.25, '#8aa0c8', 39)),
];

// ------------------------------------------------------------------ shots
const ShotWindow: FC = ({f}) => {
	// street → through the window → over the desk
	const c = cam(f, {x: 60, y: -1100, z: RZ1 + 2600, pitch: 2}, {x: -300, y: -860, z: RZ1 - 460, pitch: 3}, 0, 100, 'lin');
	const c2 = f > 100 ? cam(f, {x: -300, y: -860, z: RZ1 - 460, pitch: 3}, {x: -310, y: -860, z: RZ1 - 560, pitch: 3}, 100, 130, 'out') : c;
	const C = f > 100 ? c2 : c;
	const showFacade = C.z > RZ1 + 160;
	return (
		<Stage3D cam={C} bg={NIGHT} ground={[...streetPolysB(), ...flatPolys()]}>
			<Flat f={f} />
			<RActor look={ROBERT} z={-720} f={f} light={-0.5} rim="#9ab4ff" p={P(f, [{f: 0, x: -90, y: 0, turn: -0.5, lean: 4, eyes: 'half', mouth: 'closed', lookX: -1, lookY: 0.5, tilt: -3}, {f: 90, tilt: 3, lean: 8}])} />
			{showFacade && <Facade f={f} />}
			{showFacade && (
				<Prop x={1900} z={RZ1 + 900} w={500} h={2100}>
					<rect x={-24} y={-1900} width={48} height={1900} fill="#1a1a22" stroke={OUTL} strokeWidth={6} />
					<path d="M-90,-1900 L90,-1900 L70,-2040 L-70,-2040Z" fill="#ffe2a0" stroke={OUTL} strokeWidth={6} />
					<circle cx={0} cy={-1960} r={260} fill="url(#glowO)" />
				</Prop>
			)}
		</Stage3D>
	);
};
const ShotRadio: FC = ({f}) => {
	// 2.5D insert: face plate, knobs and needle cards at different depths, camera drifts → parallax.
	const lock = ramp(f, 40, 52, 0, 1);
	const c = cam(f, {x: -140, y: -180, z: 900}, {x: 120, y: -200, z: 760}, 0, 72, 'io');
	return (
		<Stage3D cam={c} bg="#140e0a">
			<Card x={0} y={300} z={-1400} vb={[-1400, -1200, 2800, 1600]} anchor={[0.5, 1]} blur={10} noDof res={0.3}>
				<rect x={-1400} y={-1200} width={2800} height={1600} fill="#4e5a40" />
				<circle cx={600} cy={-500} r={600} fill="url(#glowO)" />
				{Array.from({length: 8}, (_, i) => <rect key={i} x={-1300 + i * 330} y={-1100} width={100} height={900} fill="#5a6a4a" />)}
			</Card>
			<Card x={0} y={20} z={-60} vb={[-900, -60, 1800, 400]} anchor={[0.5, 0]} rx={80} noDof>
				<rect x={-900} y={-60} width={1800} height={400} fill="#7a5034" />
				{Array.from({length: 10}, (_, i) => <path key={i} d={`M-900,${-40 + i * 40} q900,${i % 2 ? 10 : -10} 1800,0`} stroke="#6a4430" strokeWidth={5} fill="none" />)}
			</Card>
			<Card x={0} y={0} z={0} vb={[-320, -350, 640, 360]} noDof>
				<Radio f={f * (1 - lock) + 40 * lock} on={1} />
			</Card>
			{/* knob cards stick out in front of the panel */}
			{[110, 200].map((x, i) => (
				<Card key={x} x={x} y={-100} z={40} vb={[-50, -50, 100, 100]} anchor={[0.5, 0.5]} noDof rz={i ? f * 4 * (1 - lock) : -30}>
					<circle r={42} fill="#111" stroke={OUTL} strokeWidth={6} />
					<circle r={30} fill="#333" />
					<rect x={-5} y={-38} width={10} height={22} fill="#eee" />
				</Card>
			))}
			{/* sound waves from the speaker once it locks on */}
			{lock > 0 &&
				[0, 1, 2].map((k) => {
					const t = ((f - 44) / 18 + k / 3) % 1;
					return (
						<Float key={k} x={-100} y={-100} z={20 + t * 300} w={600} h={400}>
							<ellipse rx={120 + t * 200} ry={60 + t * 100} fill="none" stroke="#ffd36a" strokeWidth={10} opacity={(1 - t) * 0.8} />
						</Float>
					);
				})}
			<Card x={-560} y={60} z={260} vb={[-200, -500, 400, 520]} blur={9} noDof>
				<Microphone />
			</Card>
		</Stage3D>
	);
};
const ShotLive: FC = ({f}) => {
	const c = cam(f, {x: 20, y: -940, z: 620}, {x: 0, y: -940, z: 520}, 0, 18, 'out');
	return (
		<>
			<div style={{position: 'absolute', inset: 0, filter: 'blur(8px)'}}>
				<Stage3D cam={c} bg={NIGHT} ground={flatPolys()}>
					<Flat f={f + 140} />
				</Stage3D>
			</div>
			<Stage3D cam={c} bg="transparent">
				<RActor look={ROBERT} z={0} f={f} light={-0.5} rim="#ffcf8a" shadow={false} p={P(f, [{f: 0, x: 0, turn: -0.2, eyes: 'half', mouth: 'closed', lookX: -1}, {f: 4, eyes: 'wide', mouth: 'o', browUp: 1, lookX: -1, lean: 3, e: 'back'}])} />
			</Stage3D>
		</>
	);
};
const ShotSpeaker: FC = ({f}) => {
	// speaker grille ECU; sound rings fly at the camera on separate depth cards.
	const c = cam(f, {x: -120, y: -110, z: 560}, {x: -80, y: -110, z: 440}, 0, 60, 'io');
	return (
		<Stage3D cam={c} bg="#140e0a">
			<Card x={0} y={0} z={0} vb={[-320, -350, 640, 360]} noDof>
				<Radio f={40} />
			</Card>
			{[0, 1, 2, 3].map((k) => {
				const t = ((f / 22) + k / 4) % 1;
				return (
					<Float key={k} x={-100} y={-100} z={10 + t * 380} w={700} h={500}>
						<ellipse rx={110 + t * 160} ry={60 + t * 90} fill="none" stroke="#ffd36a" strokeWidth={7} opacity={(1 - t) * 0.85} />
					</Float>
				);
			})}
		</Stage3D>
	);
};
const ShotRooftop: FC = ({f}) => {
	const c = cam(f, {x: -400, y: -1050, z: 1600, yaw: 8}, {x: 150, y: -1000, z: 1400, yaw: -4}, 0, 42, 'io');
	const roof: Poly[] = [
		{pts: quadXZ(-3000, 3000, -3000, 2000), fill: '#2a2c34'},
		...Array.from({length: 12}, (_, i) => ({pts: quadXZ(-3000, 3000, -3000 + i * 420, -2996 + i * 420), fill: '#22242a'})),
		lightPatch(0, 100, 400, 300, 0.12, '#9ab0d0'),
	];
	return (
		<Stage3D cam={c} bg="linear-gradient(#050816, #101a36 60%, #2a2a48)" ground={roof}>
			<Card x={0} y={-2600} z={-14000} vb={[-6000, -1800, 12000, 2400]} anchor={[0.5, 0.5]} s={3} noDof res={0.15}>
				{Array.from({length: 90}, (_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 12000} cy={-1700 + rnd(i + 3) * 1100} r={4 + rnd(i) * 6} fill="#fff" opacity={0.6} />)}
				<circle cx={3000} cy={-1200} r={160} fill="#f2ecd6" />
				<circle cx={3000} cy={-1200} r={420} fill="url(#glowW)" opacity={0.4} />
				{/* Post Office Tower silhouette + rooftops */}
				<g transform="translate(-1200 600)">
					<rect x={-60} y={-1500} width={120} height={1500} fill="#141c30" />
					{[0, 1, 2, 3].map((k) => <rect key={k} x={-110} y={-1400 + k * 110} width={220} height={60} fill="#1c2640" />)}
					<rect x={-10} y={-1760} width={20} height={260} fill="#141c30" />
					<circle cx={0} cy={-1770} r={10} fill="#ff3a3a" opacity={Math.floor(f / 15) % 2 ? 1 : 0.3} />
				</g>
				{Array.from({length: 24}, (_, i) => <rect key={i} x={-6000 + i * 520} y={600 - 300 - rnd(i) * 400} width={500} height={1000} fill="#121a2c" />)}
				{Array.from({length: 60}, (_, i) => <rect key={i} x={-5800 + rnd(i) * 11600} y={420 - rnd(i + 2) * 300} width={30} height={40} fill="#ffcf7a" opacity={0.7} />)}
			</Card>
			{/* chimney stacks + TV aerials at several depths */}
			{[[-800, -2600], [700, -2000], [-1150, -900], [950, -500]].map(([x, z], i) => (
				<Prop key={i} x={x} z={z} w={700} h={1400} haze={Math.min(0.6, (-z) / 4000)} hazeColor="#0a1024">
					<rect x={-220} y={-700} width={440} height={700} fill="#5a3a2e" stroke={OUTL} strokeWidth={8} />
					{Array.from({length: 17}, (_, r) => <line key={r} x1={-220} y1={-700 + r * 42} x2={220} y2={-700 + r * 42} stroke="#4a2e24" strokeWidth={4} />)}
					{[-120, 0, 120].map((px) => <rect key={px} x={px - 36} y={-820} width={72} height={130} fill="#a85a3a" stroke={OUTL} strokeWidth={6} />)}
					<line x1={0} y1={-820} x2={0} y2={-1300} stroke="#1a1a1a" strokeWidth={8} />
					{[-1240, -1180, -1120].map((y, k) => <line key={y} x1={-160 + k * 30} y1={y} x2={160 - k * 30} y2={y} stroke="#1a1a1a" strokeWidth={6} />)}
				</Prop>
			))}
			<RActor look={LOOKOUT} z={0} f={f} light={0.6} rim="#9ab0d0" p={P(f, [{f: 0, x: 0, turn: 0.5, eyes: 'half', mouth: 'talkA', aR: 30, bR: 120, hR: 'hold', lookX: 1, brow: 0.4}, {f: 10, mouth: 'talkB'}, {f: 20, mouth: 'talkA'}, {f: 30, mouth: 'closed', lookX: -1}])} holdR={<WalkieTalkie />} />
			{/* foreground chimney pot sliding past */}
			<Prop x={-650} z={900} w={500} h={900} noDof>
				<g style={{filter: 'blur(6px)'}}>
					<rect x={-150} y={-700} width={300} height={700} fill="#4a2e24" stroke={OUTL} strokeWidth={8} />
					<rect x={-90} y={-860} width={180} height={170} fill="#8a4a30" stroke={OUTL} strokeWidth={8} />
				</g>
			</Prop>
		</Stage3D>
	);
};
export const WalkieTalkie: React.FC = () => (
	<g transform="translate(0 40) rotate(180)">
		<rect x={-34} y={-40} width={68} height={150} rx={10} fill="#2a2a2a" stroke={OUTL} strokeWidth={5} />
		<rect x={-10} y={-120} width={8} height={84} fill="#555" stroke={OUTL} strokeWidth={2} />
		{Array.from({length: 5}, (_, i) => <line key={i} x1={-22} y1={-20 + i * 14} x2={22} y2={-20 + i * 14} stroke="#555" strokeWidth={4} />)}
		<circle cx={18} cy={-30} r={5} fill="#ff3a2a" />
	</g>
);
const ShotTunnel: FC = ({f}) => {
	// cross-section: street above (y −1500 .. −1400), soil, tunnel at y 0. Camera tilts down through the layers.
	const c = cam(f, {x: 0, y: -3000, z: 8000}, {x: -130, y: -620, z: 2550}, 0, 40, 'io');
	const hit = Math.floor(f / 10) % 2;
	return (
		<Stage3D cam={c} bg="#0a0806">
			{/* soil back wall + strata */}
			<Card x={0} y={640} z={-500} vb={[-2600, -3200, 5200, 3600]} anchor={[0.5, 1]} s={1.6} noDof res={0.3}>
				<rect x={-2600} y={-3200} width={5200} height={3600} fill="#5a4230" />
				{Array.from({length: 120}, (_, i) => <ellipse key={i} cx={(rnd(i) - 0.5) * 5200} cy={-1500 + rnd(i + 9) * 1900} rx={30 + rnd(i + 3) * 60} ry={14 + rnd(i) * 24} fill={i % 2 ? '#6a5038' : '#4a3424'} />)}
				{[-1300, -900, -500].map((y, i) => <path key={y} d={`M-2600,${y} Q0,${y + 50} 2600,${y - 30}`} stroke="#3e2c1e" strokeWidth={22} fill="none" opacity={0.5 + i * 0.1} />)}
				{/* street above */}
				<rect x={-2600} y={-3200} width={5200} height={1700} fill="#1a2238" />
				<rect x={-2600} y={-1560} width={5200} height={60} fill="#6a6a70" stroke={OUTL} strokeWidth={6} />
				<g>
					<rect x={-2000} y={-2700} width={1300} height={1140} fill="#3a2a2a" stroke={OUTL} strokeWidth={8} />
					<rect x={-1900} y={-2640} width={1100} height={150} fill="#111" stroke="#c9a24a" strokeWidth={5} />
					<text x={-1350} y={-2540} textAnchor="middle" fontFamily='"Limelight", serif' fontSize={90} fill="#e8c35a">
						LE SAC
					</text>
					<rect x={-1900} y={-2440} width={700} height={700} fill="#ffcf85" opacity={0.25} stroke={OUTL} strokeWidth={6} />
					<rect x={-560} y={-2500} width={900} height={940} fill="#4a3a2a" stroke={OUTL} strokeWidth={8} />
					<text x={-110} y={-2400} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={70} fill="#f2d58a">
						CHICKEN INN
					</text>
					<rect x={480} y={-2900} width={1700} height={1340} fill="#c9c2b0" stroke={OUTL} strokeWidth={8} />
					<rect x={560} y={-2840} width={1540} height={140} fill="#1a3a2a" />
					<text x={1330} y={-2745} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={84} fill="#e8f0e8" letterSpacing={8}>
						LLOYDS BANK
					</text>
					{[0, 1, 2].map((k) => <rect key={k} x={620 + k * 500} y={-2600} width={360} height={600} fill="#2a3452" stroke={OUTL} strokeWidth={6} />)}
					{/* the vault under the bank */}
					<rect x={700} y={-1300} width={1300} height={900} fill="#7a7c80" stroke={OUTL} strokeWidth={10} />
					{Array.from({length: 4}, (_, r) => Array.from({length: 9}, (_, k) => <rect key={`${r}${k}`} x={740 + k * 136} y={-1260 + r * 120} width={120} height={100} fill="#c9a24a" stroke={OUTL} strokeWidth={4} />))}
				</g>
				{/* the tunnel cavity */}
				<path d="M-2000,-1500 L-1700,-1500 L-1700,-900 Q-1600,-700 -1300,-700 L700,-700 L700,-400 L900,-400 L900,0 L-1700,0 L-1700,-1500Z" fill="#1e140c" />
				<path d="M-1700,-900 Q-1600,-700 -1300,-700 L700,-700" stroke="#2e2014" strokeWidth={30} fill="none" />
				{/* props struts */}
				{[-1300, -700, -100, 500].map((x) => <rect key={x} x={x - 14} y={-700} width={28} height={700} fill="#8a6a42" stroke={OUTL} strokeWidth={5} />)}
				{[-1300, -700, -100, 500].map((x) => <rect key={`b${x}`} x={x - 80} y={-720} width={160} height={30} fill="#8a6a42" stroke={OUTL} strokeWidth={5} />)}
				{[-1000, 200].map((x) => (
					<g key={x}>
						<line x1={x} y1={-700} x2={x} y2={-620} stroke="#222" strokeWidth={4} />
						<circle cx={x} cy={-600} r={24} fill="#fff3c8" />
						<circle cx={x} cy={-600} r={240} fill="url(#glowO)" />
					</g>
				))}
			</Card>
			<RActor look={DIGGER1} z={0} f={f} light={0.6} rim="#ffb46a" shadow={false} p={P(f, [{f: 0, x: 250, y: 0, s: 0.9, turn: 0.5, lean: 18, kneeL: 30, kneeR: 30, legL: -14, legR: 10, eyes: 'squint', mouth: 'grit', aR: hit ? 160 : 100, bR: hit ? 10 : 60, aL: hit ? 150 : 90, bL: hit ? 20 : 60, hR: 'fist', hL: 'fist', sweat: 1}])} holdR={<Pick />} />
			<RActor look={DIGGER2} z={60} f={f} light={0.6} rim="#ffb46a" shadow={false} p={P(f, [{f: 0, x: -700, y: 0, s: 0.9, turn: 0.4, eyes: 'open', mouth: 'closed', aR: 40, bR: 70, hR: 'hold', lookX: 1}])} holdR={<Bucket />} />
			{/* foreground root/soil edge */}
			<Card x={0} y={300} z={500} vb={[-1500, -200, 3000, 500]} anchor={[0.5, 1]} blur={8} noDof>
				<path d="M-1500,-120 Q-800,-60 -200,-140 Q400,-80 1500,-150 L1500,300 L-1500,300Z" fill="#2a1c12" />
				<path d="M-900,-100 q60,-200 -20,-420 M600,-120 q-40,-180 30,-380" stroke="#3a2a1a" strokeWidth={14} fill="none" />
			</Card>
			{f % 10 < 3 && hit === 1 && (
				<Float x={560} y={-560} z={40} w={300} h={300}>
					{[0, 1, 2, 3].map((k) => <circle key={k} cx={(k - 1.5) * 30} cy={-k * 14} r={8} fill="#6a5038" />)}
				</Float>
			)}
		</Stage3D>
	);
};
export const Pick: React.FC = () => (
	<g transform="translate(0 20) rotate(180)">
		<rect x={-8} y={-10} width={16} height={300} fill="#8a6a42" stroke={OUTL} strokeWidth={4} />
		<path d="M-120,-20 Q0,-60 120,-20 L110,0 Q0,-36 -110,0Z" fill="#8a8e96" stroke={OUTL} strokeWidth={5} />
	</g>
);
export const Bucket: React.FC = () => (
	<g transform="translate(0 150)">
		<path d="M-70,-110 L70,-110 L56,40 L-56,40Z" fill="#6a6e76" stroke={OUTL} strokeWidth={5} />
		<ellipse cx={0} cy={-110} rx={70} ry={16} fill="#4a3424" stroke={OUTL} strokeWidth={4} />
		<path d="M-70,-110 Q0,-200 70,-110" stroke={OUTL} strokeWidth={5} fill="none" />
	</g>
);
const ShotTape: FC = ({f}) => {
	const press = ramp(f, W(3, 6) - W(3, 0) - 6, W(3, 6) - W(3, 0) + 2, 0, 1);
	const spin = press >= 1 ? (f - (W(3, 6) - W(3, 0) + 2)) * 9 : 0;
	const c = cam(f, {x: 40, y: -80, z: 820, pitch: -6}, {x: 120, y: -60, z: 700, pitch: -6}, 0, 60, 'io');
	return (
		<Stage3D cam={c} bg="#140e0a">
			<Card x={0} y={300} z={-1400} vb={[-1400, -1200, 2800, 1600]} anchor={[0.5, 1]} blur={10} noDof res={0.3}>
				<rect x={-1400} y={-1200} width={2800} height={1600} fill="#4e5a40" />
				<circle cx={-600} cy={-500} r={700} fill="url(#glowO)" />
			</Card>
			<Card x={0} y={20} z={-60} vb={[-900, -60, 1800, 400]} anchor={[0.5, 0]} rx={80} noDof>
				<rect x={-900} y={-60} width={1800} height={400} fill="#7a5034" />
			</Card>
			{/* the deck */}
			<Card x={0} y={0} z={0} vb={[-360, -460, 720, 470]} noDof>
				<rect x={-350} y={-450} width={700} height={450} rx={16} fill="#c9c4b4" stroke={OUTL} strokeWidth={8} />
				<rect x={-330} y={-430} width={660} height={300} rx={8} fill="#2a2a2e" />
				<rect x={-200} y={-150} width={400} height={60} rx={6} fill="#1a1a1e" stroke={OUTL} strokeWidth={4} />
				{['◀◀', '▶', '■', '▶▶'].map((t, i) => (
					<g key={i}>
						<rect x={-190 + i * 80} y={-80} width={64} height={50} rx={6} fill="#e8e4d8" stroke={OUTL} strokeWidth={4} />
						<text x={-158 + i * 80} y={-46} textAnchor="middle" fontSize={22} fill={OUTL}>
							{t}
						</text>
					</g>
				))}
				<rect x={140} y={-80 + press * 10} width={70} height={50 - press * 10} rx={6} fill="#c0242f" stroke={OUTL} strokeWidth={4} />
				<text x={175} y={-48 + press * 6} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={18} fill="#fff">
					REC
				</text>
				<circle cx={290} cy={-60} r={14} fill={press >= 1 ? '#ff3a2a' : '#4a1a1a'} stroke={OUTL} strokeWidth={3} />
				{press >= 1 && <circle cx={290} cy={-60} r={50} fill="#ff3a2a" opacity={0.3} />}
				<path d="M-150,-280 L150,-280" stroke="#6a4a2a" strokeWidth={6} />
			</Card>
			{/* reels stand proud of the deck */}
			{[-160, 160].map((x) => (
				<Card key={x} x={x} y={-280} z={30} vb={[-140, -140, 280, 280]} anchor={[0.5, 0.5]} rz={spin} noDof>
					<circle r={130} fill="#8a8e96" stroke={OUTL} strokeWidth={7} />
					<circle r={92} fill="#4a2e1e" />
					{[0, 120, 240].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 60} cy={Math.sin((a * Math.PI) / 180) * 60} r={28} fill="#c9c4b4" stroke={OUTL} strokeWidth={4} />)}
					<circle r={18} fill="#2a2a2e" />
				</Card>
			))}
			{/* finger (foreground card) */}
			<Card x={175 + (1 - press) * 120} y={-62 - (1 - press) * 260} z={100 + (1 - press) * 140} vb={[-70, -20, 140, 700]} anchor={[0.5, 20 / 700]} rz={168} noDof>
				<path d="M-50,660 L-44,40 Q-44,0 0,0 Q44,0 44,40 L50,660Z" fill="#eec39e" stroke={OUTL} strokeWidth={7} />
				<path d="M-26,24 Q0,8 26,24 L22,70 Q0,78 -22,70Z" fill="#f6dcc4" stroke="#b88a6a" strokeWidth={3} />
				<path d="M-50,420 L-60,700 L60,700 L50,420Z" fill="#8a5a2a" stroke={OUTL} strokeWidth={7} />
			</Card>
		</Stage3D>
	);
};

// ------------------------------------------------------------------ edit
const cut = (f: number) => Math.max(0, f - 2);
const SHOTS: {at: number; C: FC}[] = [
	{at: 0, C: ShotWindow},
	{at: cut(W(0, 13)), C: ShotRadio},
	{at: cut(W(1, 0)), C: ShotLive},
	{at: cut(W(2, 0)), C: ShotSpeaker},
	{at: cut(W(2, 6)), C: ShotRooftop},
	{at: cut(W(2, 11)), C: ShotTunnel},
	{at: cut(W(3, 0)), C: ShotTape},
];
const CUES: {at: number; src: string; v: number; len?: number}[] = [
	{at: 0, src: 'rain', v: 0.35, len: cut(W(0, 13))},
	{at: cut(W(0, 13)), src: 'radio', v: 0.45, len: 70},
	{at: cut(W(1, 0)), src: 'notice', v: 0.35},
	{at: cut(W(2, 6)), src: 'wind', v: 0.35, len: 40},
	{at: cut(W(2, 11)), src: 'thud', v: 0.4},
	{at: cut(W(2, 11)) + 10, src: 'thud', v: 0.35},
	{at: cut(W(2, 11)) + 20, src: 'thud', v: 0.35},
	{at: W(3, 6) + 2, src: 'click', v: 0.55},
	{at: W(3, 6) + 4, src: 'spool', v: 0.35},
];
const Layer: React.FC<{i: number}> = ({i}) => {
	const g = useCurrentFrame();
	const C = SHOTS[i].C;
	return (
		<AbsoluteFill>
			<C f={g - SHOTS[i].at} />
		</AbsoluteFill>
	);
};
export const BakerSt: React.FC = () => {
	useSettle(4);
	useRealFonts();
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AwDefs />
			{SHOTS.map((s, i) => {
				const end = SHOTS[i + 1]?.at ?? BAKER_FRAMES;
				return (
					<Sequence key={i} from={s.at} durationInFrames={end - s.at} layout="none">
						<Sequence from={-s.at} layout="none">
							<Layer i={i} />
						</Sequence>
					</Sequence>
				);
			})}
			<Grade warm={0.05} vig={0.6} tint="#ffb070" />
			<CaptionsFor timing={T} />
			<Audio src={staticFile('vo/bakerst.wav')} />
			<Audio src={staticFile('sfx/tension.wav')} volume={0.18} />
			{CUES.map((c, i) => (
				<Sequence key={i} from={c.at} durationInFrames={c.len}>
					<Audio src={staticFile(`sfx/${c.src}.wav`)} volume={c.v} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
