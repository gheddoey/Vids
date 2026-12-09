// Chalk line icons (100×100 boxes), drawn on stroke by stroke.
import React from 'react';
import {C, E, prog, useT} from './chalk';

const c = (cx: number, cy: number, r: number) => `M${cx - r},${cy} a${r},${r} 0 1,0 ${r * 2},0 a${r},${r} 0 1,0 ${-r * 2},0`;
const rr = (x: number, y: number, w: number, h: number, r = 6) =>
	`M${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} H${x + r} Q${x},${y + h} ${x},${y + h - r} V${y + r} Q${x},${y} ${x + r},${y} Z`;
const peso = (cx: number, cy: number, s: number) =>
	`M${cx - s * 0.3},${cy + s} V${cy - s} H${cx + s * 0.1} a${s * 0.5},${s * 0.5} 0 0 1 0,${s} H${cx - s * 0.3} M${cx - s * 0.6},${cy - s * 0.55} H${cx + s * 0.7} M${cx - s * 0.6},${cy - s * 0.2} H${cx + s * 0.7}`;

export const ICONS: Record<string, string[]> = {
	cart: ['M6,20 H20 L30,64 H78 L90,32 H24', c(38, 78, 6), c(70, 78, 6), 'M34,44 H84'],
	coin: [c(50, 50, 36), peso(50, 50, 20)],
	peso: [peso(50, 50, 34)],
	phone: [rr(28, 8, 44, 84, 8), 'M44,80 H56', 'M36,20 H64 V68 H36 Z'],
	pill: ['M24,64 L52,36 a14,14 0 0 1 20,20 L44,84 a14,14 0 0 1 -20,-20 Z', 'M38,50 L58,70'],
	cup: ['M20,40 H70 V70 a14,14 0 0 1 -14,14 H34 a14,14 0 0 1 -14,-14 Z', 'M70,48 h8 a10,10 0 0 1 0,20 h-8', 'M36,30 q-6,-8 0,-16 M50,30 q-6,-8 0,-16 M64,30 q-6,-8 0,-16', 'M14,92 H80'],
	sugar: [rr(18, 30, 64, 58, 6), 'M18,44 H82', 'M30,20 L38,30 M70,20 L62,30', 'M36,62 l10,-8 l10,8 l-10,8 z', 'M52,74 l8,-6 l8,6 l-8,6 z'],
	noodles: ['M12,48 H88 a38,38 0 0 1 -76,0 Z', 'M24,40 q8,-10 16,0 q8,10 16,0 q8,-10 16,0', 'M60,10 L40,46 M74,10 L52,46'],
	can: ['M14,40 a36,12 0 0 0 72,0 a36,12 0 0 0 -72,0', 'M14,40 V66 a36,12 0 0 0 72,0 V40', 'M24,44 q14,-6 28,0 q-8,8 -20,6'],
	gift: [rr(16, 40, 68, 48, 4), 'M10,28 H90 V40 H10 Z', 'M50,28 V88', 'M50,28 q-24,-24 -26,-6 q2,10 26,6 q24,-24 26,-6 q-2,10 -26,6'],
	calendar: [rr(12, 18, 76, 72, 6), 'M12,36 H88', 'M30,10 V26 M70,10 V26', 'M28,52 h8 M46,52 h8 M64,52 h8 M28,70 h8 M46,70 h8'],
	factory: ['M8,90 V44 L30,56 V44 L52,56 V44 L74,56 V22 H88 V90 Z', 'M20,74 h10 M42,74 h10 M64,74 h10', 'M80,14 q8,-6 2,-12'],
	stall: ['M10,36 L18,14 H82 L90,36 Z', 'M10,36 q10,10 20,0 q10,10 20,0 q10,10 20,0 q10,10 20,0', 'M18,40 V90 M82,40 V90', 'M10,70 H90', c(36, 62, 6), c(54, 62, 6), c(70, 62, 5)],
	house: ['M10,48 L50,12 L90,48', 'M20,40 V90 H80 V40', 'M42,90 V64 H58 V90', 'M28,52 h12 v10 h-12 z'],
	bank: ['M8,34 L50,10 L92,34 Z', 'M14,40 H86', 'M22,44 V80 M40,44 V80 M60,44 V80 M78,44 V80', 'M10,84 H90 M6,92 H94'],
	gov: ['M10,90 H90', 'M16,84 V54 H84 V84', 'M28,54 a22,22 0 0 1 44,0', 'M50,32 V12 L66,18 L50,24', 'M28,62 V82 M44,62 V82 M56,62 V82 M72,62 V82'],
	globe: [c(50, 50, 38), 'M12,50 H88', 'M50,12 a20,38 0 0 0 0,76 a20,38 0 0 0 0,-76', 'M20,30 H80 M20,70 H80'],
	crate: [rr(14, 22, 72, 62, 3), 'M14,44 H86 M14,64 H86', 'M30,22 V84 M70,22 V84'],
	ship: ['M8,62 H92 L80,84 H22 Z', 'M24,62 V44 H72 V62', 'M34,44 V32 H58 V44', 'M6,94 q8,-6 16,0 q8,6 16,0 q8,-6 16,0 q8,6 16,0 q8,-6 16,0'],
	rice: ['M30,22 q20,-10 40,0 L78,36 q10,40 -4,54 H26 q-14,-14 -4,-54 Z', 'M30,22 q20,8 40,0', 'M36,56 l4,4 M52,50 l4,4 M44,70 l4,4 M60,66 l4,4 M66,52 l2,4'],
	pump: [rr(14, 22, 44, 70, 4), 'M20,32 H52 V50 H20 Z', 'M58,36 H68 q8,0 8,8 V74 q0,6 6,6 q6,0 6,-6 V40 L80,30', 'M8,92 H64'],
	jeep: ['M8,70 V48 L18,30 H78 L90,48 V70 Z', 'M22,48 V34 M40,48 V34 M58,48 V34 M76,48 V34', 'M8,48 H90', c(26, 76, 9), c(72, 76, 9)],
	tv: [rr(10, 22, 80, 54, 6), 'M38,8 L50,20 L62,8', 'M30,90 L36,76 M70,90 L64,76'],
	piggy: ['M18,54 a32,24 0 1 0 64,0 a32,24 0 1 0 -64,0', 'M82,50 h8 v10 h-8', 'M30,74 v14 M66,74 v14', 'M42,32 H60', 'M30,34 L24,22 L38,30', c(70, 46, 2)],
	briefcase: [rr(10, 30, 80, 56, 6), 'M36,30 V20 H64 V30', 'M10,52 H90', 'M44,52 V60 H56 V52'],
	search: [c(42, 42, 26), 'M62,62 L88,88'],
	cap: ['M6,40 L50,20 L94,40 L50,60 Z', 'M24,48 V70 q26,16 52,0 V48', 'M88,42 V68'],
	book: ['M50,24 q-20,-10 -40,0 V84 q20,-10 40,0 q20,-10 40,0 V24 q-20,-10 -40,0 Z', 'M50,24 V84'],
	lamp: ['M40,94 H60', 'M50,94 V22 q0,-12 14,-12 H78', 'M70,10 h16 l-4,12 h-8 z', 'M78,28 l-4,8 M78,28 l4,8 M78,28 V38'],
	shield: ['M50,8 L86,22 V48 q0,30 -36,44 q-36,-14 -36,-44 V22 Z', 'M34,50 L46,62 L68,38'],
	syringe: ['M20,80 L64,36', 'M58,30 L70,42', 'M28,62 L38,72 M36,54 L46,64 M44,46 L54,56', 'M64,36 L82,18 M76,12 L88,24', 'M20,80 L10,90'],
	smoke: ['M14,90 V58 H40 V90', 'M24,58 V30 H34 V58', 'M28,24 q-14,-6 -4,-16 q12,-8 20,2 q14,-6 18,8 q10,6 -2,14 q-10,6 -18,-2 q-8,4 -14,-6'],
	gear: [c(50, 50, 14), 'M50,14 V26 M50,74 V86 M14,50 H26 M74,50 H86 M25,25 L33,33 M67,67 L75,75 M75,25 L67,33 M33,67 L25,75', c(50, 50, 26)],
	warehouse: ['M8,90 V40 L50,14 L92,40 V90 Z', 'M24,90 V56 H76 V90', 'M24,68 H76 M24,80 H76'],
	lock: [rr(22, 44, 56, 46, 6), 'M34,44 V30 a16,16 0 0 1 32,0 V44', c(50, 64, 5), 'M50,70 V78'],
	mega: ['M14,40 H30 L70,16 V84 L30,60 H14 Z', 'M30,60 L36,86 H46 L42,62', 'M80,36 q8,14 0,28 M88,28 q14,22 0,44'],
	tower: ['M50,24 L30,92 M50,24 L70,92 M38,64 H62 M42,46 H58 M34,80 H66', c(50, 18, 5), 'M32,8 q-10,10 0,20 M68,8 q10,10 0,20 M24,2 q-16,16 0,32 M76,2 q16,16 0,32'],
	crown: ['M14,74 L8,28 L32,48 L50,18 L68,48 L92,28 L86,74 Z', 'M14,86 H86', c(50, 54, 5)],
	scale: ['M50,12 V86', 'M30,90 H70', 'M14,26 H86', 'M14,26 L4,56 H24 Z M86,26 L76,56 H96 Z', c(50, 12, 4)],
	heart: ['M50,86 L14,50 a18,18 0 0 1 36,-24 a18,18 0 0 1 36,24 Z'],
	chartup: ['M10,90 H92 M10,90 V10', 'M22,90 V66 M40,90 V54 M58,90 V40 M76,90 V26', 'M18,56 L40,40 L56,46 L84,16 M70,16 H84 V30'],
	chartdown: ['M10,90 H92 M10,90 V10', 'M16,22 L36,32 L50,26 L64,60 L86,78', 'M74,80 H88 V64'],
	pie: [c(50, 50, 38), 'M50,50 V12', 'M50,50 L84,66', 'M50,50 L24,78'],
	clock: [c(50, 50, 38), 'M50,24 V50 L68,62'],
	sun: [c(50, 50, 16), 'M50,10 V22 M50,78 V90 M10,50 H22 M78,50 H90 M22,22 L30,30 M70,70 L78,78 M78,22 L70,30 M30,70 L22,78'],
	rain: ['M24,56 a16,16 0 0 1 8,-30 a20,20 0 0 1 38,4 a14,14 0 0 1 4,26 Z', 'M32,66 l-6,14 M50,66 l-6,14 M68,66 l-6,14'],
	robot: [rr(22, 26, 56, 46, 8), c(40, 46, 5), c(60, 46, 5), 'M40,60 H60', 'M50,26 V14', c(50, 10, 4), 'M30,72 V88 M70,72 V88', 'M22,46 H12 M78,46 H88'],
	plane: ['M8,52 L92,30 L62,58 Z', 'M62,58 L56,86 L46,60', 'M8,52 L30,58'],
	moneybag: ['M30,30 Q12,56 22,80 Q30,92 50,92 Q70,92 78,80 Q88,56 70,30 Z', 'M34,30 L28,14 Q50,22 72,14 L66,30', peso(50, 62, 14)],
	wallet: [rr(10, 28, 80, 56, 8), 'M60,46 H90 V66 H60 a10,10 0 0 1 0,-20', c(66, 56, 3)],
	doc: ['M20,8 H62 L80,26 V92 H20 Z', 'M62,8 V26 H80', 'M30,42 H70 M30,56 H70 M30,70 H56'],
	laptop: [rr(18, 20, 64, 46, 4), 'M8,80 H92 L84,66 H16 Z'],
	ballot: [rr(14, 46, 72, 44, 4), 'M34,56 H66', 'M36,46 V12 H64 V46', 'M42,26 L48,32 L58,20'],
	snail: ['M14,80 H86 q6,0 6,-8 L80,50', c(46, 56, 22), 'M46,56 m-10,0 a10,10 0 1 0 10,-10', 'M80,50 L84,34 M78,52 L72,36'],
	crab: ['M26,60 a24,16 0 0 0 48,0 a24,16 0 0 0 -48,0', 'M26,60 L12,70 M26,66 L14,80 M74,60 L88,70 M74,66 L86,80', 'M34,46 L24,26 M66,46 L76,26', 'M24,26 q-12,-10 -6,-18 l8,8 l4,-10 q10,8 -6,20 M76,26 q12,-10 6,-18 l-8,8 l-4,-10 q-10,8 6,20', c(42, 54, 2), c(58, 54, 2)],
	shirt: ['M30,14 L10,28 L20,46 L30,40 V90 H70 V40 L80,46 L90,28 L70,14 Q50,28 30,14 Z'],
	bottle: ['M40,8 H60 V20 H40 Z', 'M42,20 V30 Q24,40 24,60 V88 H76 V60 Q76,40 58,30 V20', 'M32,60 H68 M32,74 H68'],
	drum: ['M20,16 a30,8 0 0 0 60,0 a30,8 0 0 0 -60,0', 'M20,16 V84 a30,8 0 0 0 60,0 V16', 'M20,40 a30,8 0 0 0 60,0 M20,62 a30,8 0 0 0 60,0'],
	placard: [rr(14, 10, 72, 44, 4), 'M50,54 V94', 'M26,26 H74 M26,38 H62'],
	bulb: ['M36,64 Q20,50 24,32 Q30,10 50,10 Q70,10 76,32 Q80,50 64,64 V74 H36 Z', 'M38,82 H62 M42,90 H58', 'M44,64 V48 L50,54 L56,48 V64'],
	star: ['M50,8 L61,38 L94,38 L67,57 L77,90 L50,70 L23,90 L33,57 L6,38 L39,38 Z'],
	arrowup: ['M50,90 V14 M24,40 L50,12 L76,40'],
	arrowdown: ['M50,10 V86 M24,60 L50,88 L76,60'],
	question: ['M32,32 Q32,12 50,12 Q70,12 70,30 Q70,44 54,50 Q50,52 50,64', c(50, 82, 3)],
	brain: ['M50,16 Q30,8 22,26 Q8,30 14,48 Q6,64 22,72 Q26,90 50,84 Q74,90 78,72 Q94,64 86,48 Q92,30 78,26 Q70,8 50,16 Z', 'M50,16 V84', 'M30,40 q10,4 14,14 M70,40 q-10,4 -14,14'],
	box: ['M14,34 L50,18 L86,34 L50,50 Z', 'M14,34 V74 L50,90 V50 M86,34 V74 L50,90'],
	people: [c(30, 30, 10), 'M14,74 q0,-30 16,-30 q16,0 16,30', c(70, 30, 10), 'M54,74 q0,-30 16,-30 q16,0 16,30', c(50, 46, 10), 'M34,92 q0,-28 16,-28 q16,0 16,28'],
	kiosk: [rr(26, 8, 48, 84, 6), 'M34,18 H66 V52 H34 Z', 'M40,64 H60 M40,74 H60'],
	sack: ['M24,30 q26,-12 52,0 L84,86 H16 Z', 'M28,30 L22,16 H78 L72,30', peso(50, 60, 14)],
	wheat: ['M50,92 V30', 'M50,40 q-14,-4 -16,-18 q14,2 16,18 M50,40 q14,-4 16,-18 q-14,2 -16,18', 'M50,58 q-14,-4 -16,-18 q14,2 16,18 M50,58 q14,-4 16,-18 q-14,2 -16,18', 'M50,30 q-4,-12 0,-22 q4,10 0,22'],
	bell: ['M22,70 Q24,30 50,26 Q76,30 78,70 Z', 'M14,70 H86', 'M50,26 V16', c(50, 80, 5)],
	chain: [c(30, 50, 14), c(56, 50, 14), c(82, 50, 14)],
	ladder: ['M30,92 V8 M70,92 V8', 'M30,24 H70 M30,44 H70 M30,64 H70 M30,84 H70'],
	ruler: [rr(8, 36, 84, 28, 3), 'M20,36 V48 M32,36 V44 M44,36 V48 M56,36 V44 M68,36 V48 M80,36 V44'],
	flag: ['M20,92 V8', 'M20,12 H78 L66,28 L78,44 H20'],
	battery: [rr(12, 30, 66, 40, 5), 'M78,42 h8 v16 h-8', 'M26,40 v20 M38,40 v20 M50,40 v20'],
	tag: ['M10,50 L44,16 H86 V58 L52,92 Z', c(70, 32, 6)],
	pin: ['M50,92 Q20,56 20,38 a30,30 0 0 1 60,0 Q80,56 50,92 Z', c(50, 38, 10)],
};

export const Icon: React.FC<{name: keyof typeof ICONS | string; at: number; x: number; y: number; s?: number; color?: string; out?: number; dur?: number; float?: number; rot?: number; fill?: string}> = ({
	name,
	at,
	x,
	y,
	s = 140,
	color = C.white,
	out,
	dur = 0.7,
	float = 3,
	rot = 0,
}) => {
	const {t, minAt} = useT();
	const a = Math.max(at, minAt);
	if (t < a) return null;
	const paths = ICONS[name];
	if (!paths) throw new Error(`no icon ${name}`);
	const o = out !== undefined ? 1 - prog(t, out, 0.3) : 1;
	const sc = 0.85 + 0.15 * E.back(prog(t, a, 0.45));
	const bob = Math.sin((t - a) * 2 + x * 0.013) * float;
	const step = (dur * 0.5) / paths.length;
	const sw = 5.5 * (100 / s) * 1.25;
	return (
		<svg
			width={s}
			height={s}
			viewBox="-6 -6 112 112"
			style={{position: 'absolute', left: x - s / 2, top: y - s / 2 + bob, overflow: 'visible', opacity: o, transform: `scale(${sc}) rotate(${rot}deg)`, filter: `drop-shadow(0 0 3px ${color}55)`}}
		>
			{paths.map((d, i) => {
				const p = E.out(prog(t, a + i * step, dur * 0.6));
				return <path key={i} d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />;
			})}
		</svg>
	);
};

// Stick figure with accessories; pose: stand | wave | happy | sad | point | think | walk.
export const Stick: React.FC<{
	at: number;
	x: number;
	y: number;
	s?: number;
	color?: string;
	pose?: 'stand' | 'wave' | 'happy' | 'sad' | 'point' | 'think' | 'walk' | 'cheer';
	hat?: 'cap' | 'hard' | 'grad' | 'none';
	hair?: 'none' | 'long' | 'spike' | 'bun';
	glasses?: boolean;
	out?: number;
	flip?: boolean;
	hold?: string;
	holdColor?: string;
	mood?: 'smile' | 'frown' | 'o' | 'flat';
}> = ({at, x, y, s = 200, color = C.white, pose = 'stand', hat = 'none', hair = 'none', glasses, out, flip, hold, holdColor, mood}) => {
	const {t, minAt} = useT();
	const a = Math.max(at, minAt);
	if (t < a) return null;
	const lt = t - a;
	const o = out !== undefined ? 1 - prog(t, out, 0.3) : 1;
	const p = E.out(prog(t, a, 0.6));
	const sw = 5.5 * (200 / s);
	const bob = Math.sin(lt * 3 + x * 0.01) * 1.5;
	const wave = Math.sin(lt * 9) * 14;
	const walk = Math.sin(lt * 8) * 16;
	const m = mood ?? (pose === 'sad' ? 'frown' : pose === 'happy' || pose === 'cheer' || pose === 'wave' ? 'smile' : 'flat');
	// arms from shoulder (50,62)
	const arms: Record<string, string> = {
		stand: 'M50,62 L34,96 M50,62 L66,96',
		wave: `M50,62 L34,96 M50,62 L${72 + wave * 0.2},${36 + wave * 0.3}`,
		happy: 'M50,62 L30,86 M50,62 L70,86',
		cheer: `M50,62 L${30 - wave * 0.2},${32} M50,62 L${70 + wave * 0.2},${32}`,
		sad: 'M50,62 L40,100 M50,62 L60,100',
		point: 'M50,62 L34,96 M50,62 L86,56',
		think: 'M50,62 L34,96 M50,62 L66,80 L56,48',
		walk: `M50,62 L${42 - walk * 0.5},96 M50,62 L${58 + walk * 0.5},96`,
	};
	const legs = pose === 'walk' ? `M50,104 L${42 + walk * 0.6},146 M50,104 L${58 - walk * 0.6},146` : 'M50,104 L38,146 M50,104 L62,146';
	const mouth = m === 'smile' ? 'M42,34 Q50,42 58,34' : m === 'frown' ? 'M42,40 Q50,32 58,40' : m === 'o' ? 'M48,36 a3,3 0 1 0 0.1,0' : 'M43,37 H57';
	const head = pose === 'sad' ? 4 : 0;
	const hats: Record<string, string> = {
		cap: 'M30,16 Q50,-2 70,16 Z M66,16 H84',
		hard: 'M28,18 Q50,-6 72,18 Z M24,18 H76',
		grad: 'M24,8 L50,-2 L76,8 L50,18 Z M70,10 V22',
		none: '',
	};
	const hairs: Record<string, string> = {
		none: '',
		long: 'M30,22 Q30,2 50,2 Q70,2 70,22 M30,22 Q26,40 32,50 M70,22 Q74,40 68,50',
		spike: 'M32,14 L36,2 L42,10 L48,0 L54,10 L60,0 L64,12 L70,6',
		bun: 'M32,14 Q50,0 68,14 M50,2 a7,7 0 1 0 0.1,0',
	};
	const parts = [
		`M50,${24 + head} m-20,0 a20,20 0 1,0 40,0 a20,20 0 1,0 -40,0`,
		'M50,44 V104',
		arms[pose],
		legs,
		mouth,
		hats[hat],
		hairs[hair],
		glasses ? 'M36,26 h10 v6 h-10 z M54,26 h10 v6 h-10 z M46,28 h8' : '',
	].filter(Boolean);
	const handPos: Record<string, [number, number]> = {stand: [66, 96], wave: [72, 36], happy: [70, 86], cheer: [70, 32], sad: [60, 100], point: [86, 56], think: [56, 48], walk: [58, 96]};
	const hp = handPos[pose];
	return (
		<div style={{position: 'absolute', left: x - s / 2, top: y - s * 0.75 + bob, width: s, height: s * 1.5, opacity: o, transform: flip ? 'scaleX(-1)' : undefined}}>
			<svg width={s} height={s * 1.5} viewBox="0 -6 100 156" style={{overflow: 'visible', filter: `drop-shadow(0 0 3px ${color}55)`}}>
				{parts.map((d, i) => (
					<path key={i} d={d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp(p * 1.4 - i * 0.05)} />
				))}
				{m !== 'o' ? (
					<>
						<circle cx={42} cy={22 + head} r={2.6} fill={color} opacity={p} />
						<circle cx={58} cy={22 + head} r={2.6} fill={color} opacity={p} />
					</>
				) : null}
				{hold && ICONS[hold] ? (
					<g transform={`translate(${hp[0] - 14},${hp[1] - 26}) scale(0.3)`}>
						{ICONS[hold].map((d, i) => (
							<path key={i} d={d} fill="none" stroke={holdColor ?? C.yellow} strokeWidth={sw * 2.6} strokeLinecap="round" strokeLinejoin="round" opacity={p} />
						))}
					</g>
				) : null}
			</svg>
		</div>
	);
};

const clamp = (v: number) => Math.max(0, Math.min(1, v));
