// Antwerp heist — remake in the illustrated-recap style: semi-realistic cast (real/Person), 2.5D sets,
// two-pass depth of field, lots of B-roll inserts; names appear inside the world (street plate, badge,
// lease, door glass, mugshot), no title cards or hanging signs.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CaptionsFor} from '../lebron/common';
import {Float, Prop, rnd} from '../toon/Actors';
import {Cam3, lerpCam, Poly, quadXZ, Stage3D, useSettle} from '../toon/Stage3D';
import {ease, Ease, Grade, INK} from '../toon/Toon';
import {Bubble, RActor} from '../real/Graphics';
import {useRealFonts, talk} from '../real/RealScene';
import {Look, Pose} from '../real/Person';
import {rpose, RKey, rwalk} from '../real/anim';
import {DETECTIVE, ELS, GENIUS, JAN, KEYS, LEO, LOCAL, MONSTER, SPEEDY, WARDEN} from '../real/cast';
import {Diamond, Dog, Envelope, Flies, Hairspray, Key, Sandwich, TapeRoll, TrashBag, VHSTape} from '../antwerp/props';
import {AwDefs, BoardWall, CarFront, CarFrontFG, Cell, cellPolys, Closet, closetPolys, Corridor, corridorPolys, CrossSection, CZ0, Forest, forestPolys, Highway, highwayPolys, Lobby, lobbyPolys, Office, officePolys, Snow, Street, streetPolys, Vault, vaultPolys, VZ0} from '../antwerp/sets';
import {IBadge, IBite, ICalendar, IClaim, IClock, IDial, IDNA, IDuffel, IElevator, ILease, IMugshot, INewspaper, IPen, IStreetSign} from './inserts';
import timing from '../antwerp/timing.json';

const T = timing as {duration: number; lines: {text: string; s: number; e: number; words: {w: string; s: number; e: number}[]}[]};
const sec = (s: number) => Math.round(s * 30);
export const REMAKE_FRAMES = sec(T.duration + 0.8);
const S0 = 1; // characters at full size: sets (doors ~1300, desks ~540) are built for ~1000-unit people
const cam = (f: number, a: Cam3, b: Cam3, f0: number, f1: number, e: Ease = 'io') => lerpCam(a, b, ease((f - f0) / (f1 - f0), e));
const ramp = (f: number, f0: number, f1: number, a: number, b: number, e: Ease = 'io') => a + (b - a) * ease((f - f0) / (f1 - f0), e);
const NIGHT_BG = 'linear-gradient(#060b18, #0d1830 55%, #1a2438)';
const DAY_FOREST_BG = 'linear-gradient(#b9c8c6, #e4e6da 60%, #efe8d4)';
const STREET_BG = 'linear-gradient(#8ea2b6, #c9d3dc 60%, #dfe3e6)';
type FC = React.FC<{f: number}>;
const P = (f: number, keys: RKey[], base: Partial<Pose> = {}) => rpose(f, keys, {s: S0, ...base});

/** Two-pass depth of field: background stage blurred, foreground stage sharp, same camera. */
const TwoPass: React.FC<{c: Cam3; bg?: string; ground?: Poly[]; blur?: number; back: React.ReactNode; front: React.ReactNode}> = ({c, bg = '#000', ground, blur = 7, back, front}) => (
	<>
		<div style={{position: 'absolute', inset: 0, filter: `blur(${blur}px)`}}>
			<Stage3D cam={c} bg={bg} ground={ground}>
				{back}
			</Stage3D>
		</div>
		<Stage3D cam={c} bg="transparent">
			{front}
		</Stage3D>
	</>
);
const Beam: React.FC<{x: number; y: number; z: number; r?: number; op?: number}> = ({x, y, z, r = 220, op = 0.8}) => (
	<Float x={x} y={y} z={z} w={r * 2} h={r * 2}>
		<circle r={r} fill="url(#glowW)" opacity={op} />
	</Float>
);
const Box: React.FC = () => (
	<g transform="translate(0 -560)">
		<rect x={-150} y={-130} width={300} height={190} fill="#c9985a" stroke={INK} strokeWidth={7} />
		<path d="M-150,-130 L-110,-176 L190,-176 L150,-130Z" fill="#b8844a" stroke={INK} strokeWidth={6} />
		<rect x={-60} y={-220} width={90} height={70} fill="#3a3d44" stroke={INK} strokeWidth={5} />
		<rect x={50} y={-250} width={60} height={120} fill="#2f6e4a" stroke={INK} strokeWidth={5} transform="rotate(14 80 -190)" />
		<line x1={-150} y1={-60} x2={150} y2={-60} stroke="#a87a3a" strokeWidth={10} />
	</g>
);
const Loupe: React.FC = () => (
	<g transform="translate(0 30)">
		<rect x={-10} y={-10} width={20} height={56} rx={8} fill="#2a2a30" stroke={INK} strokeWidth={4} />
		<circle cx={0} cy={-34} r={30} fill="rgba(200,230,255,0.5)" stroke="#c9a24a" strokeWidth={8} />
	</g>
);
const Coffee: React.FC = () => (
	<g transform="translate(0 40)">
		<path d="M-26,-50 L26,-50 L20,10 L-20,10Z" fill="#f2efe6" stroke={INK} strokeWidth={5} />
		<rect x={-28} y={-62} width={56} height={14} rx={4} fill="#5a3a20" stroke={INK} strokeWidth={4} />
		<rect x={-22} y={-30} width={44} height={18} fill="#b8343c" />
	</g>
);
const Umbrella: React.FC = () => (
	<g transform="translate(0 20)">
		<path d="M0,-30 Q-26,-40 -22,-10" stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
		<line x1={0} y1={-30} x2={0} y2={330} stroke={INK} strokeWidth={9} />
		<path d="M0,40 L-30,300 L0,330 L30,300Z" fill="#2f5a8a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<path d="M-12,120 L12,120 M-20,200 L20,200" stroke="#1e3e64" strokeWidth={4} />
	</g>
);
const Wheel: React.FC<{f: number}> = ({f}) => (
	<g transform={`translate(0 -560) rotate(${Math.sin(f / 4) * 8})`}>
		<ellipse rx={190} ry={70} fill="none" stroke={INK} strokeWidth={30} />
		<ellipse rx={190} ry={70} fill="none" stroke="#2a2420" strokeWidth={18} />
		<path d="M-60,10 L60,10 L30,60 L-30,60Z" fill="#2a2420" stroke={INK} strokeWidth={6} />
	</g>
);
const Tray: React.FC = () => (
	<g transform="translate(0 -520)">
		<rect x={-220} y={-30} width={440} height={40} rx={8} fill="#9aa0a8" stroke={INK} strokeWidth={6} />
		<g transform="translate(-60 -30) scale(0.6)">
			<Sandwich />
		</g>
		<path d="M100,-30 L160,-30 L154,-90 L106,-90Z" fill="#e8e4dc" stroke={INK} strokeWidth={5} />
	</g>
);
/** Red security-HUD corner brackets around a device. */
const Bracket: React.FC<{x: number; y: number; z: number; w: number; h: number; t: number}> = ({x, y, z, w, h, t}) => {
	if (t <= 0) return null;
	const k = Math.min(1, t);
	const s = 1.4 - 0.4 * k;
	return (
		<Float x={x} y={y} z={z} w={w * 1.6} h={h * 1.6} s={s}>
			<g opacity={k} stroke="#ff3a3a" strokeWidth={10} fill="none">
				{[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => <path key={i} d={`M${(sx * w) / 2},${(sy * h) / 2 - sy * 40} L${(sx * w) / 2},${(sy * h) / 2} L${(sx * w) / 2 - sx * 40},${(sy * h) / 2}`} />)}
			</g>
		</Float>
	);
};

// ======================================================================= shots
const S_Hook: FC = ({f}) => {
	const tx = ramp(f, 0, 30, -450, 0, 'out');
	const c = cam(f, {x: 60, y: -330, z: 980, pitch: -12}, {x: 0, y: -300, z: 860, pitch: -14}, 0, 46, 'io');
	return (
		<Stage3D cam={c} bg={NIGHT_BG} ground={forestPolys(true, [tx, 0])}>
			<Forest night f={f} ferns={false} />
			<Prop x={-520} z={-500} w={500} h={400}>
				<TrashBag torn seed={2} />
			</Prop>
			<Prop x={460} z={-700} w={500} h={400}>
				<TrashBag seed={1} />
			</Prop>
			<Prop x={0} z={0} w={500} h={460} noDof>
				<Sandwich />
				<Flies f={f} n={5} />
			</Prop>
			<Prop x={250} z={150} w={300} h={200} noDof>
				<g transform="rotate(-20)">
					<VHSTape s={0.7} />
				</g>
			</Prop>
			<Float x={tx - 500} y={-900} z={200} w={1800} h={1600}>
				<path d="M-700,-800 L-560,-800 L700,800 L200,800Z" fill="url(#beamY)" opacity={0.35} />
			</Float>
		</Stage3D>
	);
};
const S_Street: FC = ({f}) => {
	const c = cam(f, {x: -1000, y: -1500, z: 3000, pitch: 4}, {x: -900, y: -900, z: 2700, pitch: 0}, 0, 36, 'io');
	return (
		<>
			<Stage3D cam={c} bg={STREET_BG} ground={streetPolys()}>
				<Street f={f} van={ramp(f, 0, 36, 0.4, 1, 'out')} />
				{[LOCAL, DETECTIVE, ELS].map((lk, i) => {
					const wk = rwalk(f + i * 7, 0.9);
					return <RActor key={i} look={{...lk, hat: i === 2 ? 'none' : lk.hat}} z={-150 + i * 120} f={f} p={{...P(f, [{f: 0}]), ...wk, x: -1900 + i * 750 + (i % 2 ? -1 : 1) * f * 8, y: 0, turn: i % 2 ? -0.6 : 0.6} as Pose} />;
				})}
			</Stage3D>
			<Snow f={f} />
		</>
	);
};
const S_Cross: FC = ({f}) => {
	const c = cam(f, {x: 0, y: -900, z: 3400}, {x: 0, y: 1700, z: 2900}, 0, 84, 'io');
	return (
		<Stage3D cam={c} bg={STREET_BG}>
			<CrossSection f={f} label={ramp(f, 60, 72, 0, 1)} />
		</Stage3D>
	);
};
const DEVICES: [number, number, number, number][] = [
	[-760, -1450, 140, 120],
	[760, -1450, 110, 110],
	[560, -760, 200, 90],
	[0, -760, 900, 900],
];
const S_Layers: FC = ({f}) => {
	const c = cam(f, {x: 0, y: -820, z: 2700, pitch: 2}, {x: 0, y: -860, z: 1500, pitch: 2}, 0, 49, 'out');
	return (
		<Stage3D cam={c} bg="#000" ground={corridorPolys(0)}>
			<Corridor f={f} />
			{DEVICES.map(([x, y, w, h], i) => <Bracket key={i} x={x} y={y} z={CZ0 + 30} w={w} h={h} t={(f - 6 - i * 9) / 6} />)}
		</Stage3D>
	);
};
const sensorCam = (x: number, y: number, f: number, n: number): Cam3 => cam(f, {x: x - 60, y: y + 20, z: CZ0 + 820}, {x: x + 40, y, z: CZ0 + 680}, 0, n, 'io');
const S_Heat: FC = ({f}) => (
	<Stage3D cam={sensorCam(-760, -1400, f, 31)} bg="#000" ground={corridorPolys(0)}>
		<Corridor f={f} heat={f % 16 < 12 ? 1 : 0.6} />
	</Stage3D>
);
const S_Light: FC = ({f}) => (
	<Stage3D cam={sensorCam(760, -1450, f, 28)} bg="#000" ground={corridorPolys(0)}>
		<Corridor f={f} />
	</Stage3D>
);
const S_Magnet: FC = ({f}) => (
	<Stage3D cam={sensorCam(560, -760, f, 43)} bg="#000" ground={corridorPolys(0)}>
		<Corridor f={f} field={ramp(f, 2, 14, 0, 1)} />
	</Stage3D>
);
const S_Door: FC = ({f}) => {
	const c = cam(f, {x: -260, y: -260, z: CZ0 + 1900, pitch: 8}, {x: 120, y: -560, z: CZ0 + 1500, pitch: 2}, 0, 86, 'io');
	return (
		<Stage3D cam={c} bg="#000" ground={corridorPolys(0)}>
			<Corridor f={f} dial={f * 5} sliced={ramp(f, 46, 64, 0, 1, 'out')} />
		</Stage3D>
	);
};
/** Leo walks along the diamond street toward the Centre (camera tracks, background blurred). */
const S_LeoWalk: FC = ({f}) => {
	const wk = rwalk(f, 1);
	const x = ramp(f, 0, 25, -1500, -1150, 'lin');
	const c = cam(f, {x: -1420, y: -820, z: 1500, yaw: 6}, {x: -1150, y: -820, z: 1380, yaw: 0}, 0, 25, 'io');
	return (
		<>
			<TwoPass c={c} bg={STREET_BG} ground={streetPolys()} blur={5} back={<Street f={f + 40} />} front={<RActor look={LEO} z={0} f={f} p={{...P(f, [{f: 0, turn: 0.55, mouth: 'smirk', eyes: 'open'}]), ...wk, x} as Pose} />} />
			<Snow f={f + 40} />
		</>
	);
};
const S_MoveIn: FC = ({f}) => {
	const wk = rwalk(f, 1.1);
	const x = ramp(f, 0, 34, -650, 100, 'lin');
	const c = cam(f, {x: -320, y: -820, z: 1500, yaw: 3}, {x: 40, y: -820, z: 1400, yaw: -2}, 0, 34);
	return (
		<Stage3D cam={c} bg="#000" ground={lobbyPolys('#e8f2ff')}>
			<Lobby f={f} light={f > 16 ? '#4ae08a' : '#ff4a3a'} />
			<RActor look={JAN} z={-600} f={f} p={P(f, [{f: 0, x: -1250, turn: 0.5, mouth: 'smile', eyes: 'open'}, {f: 18, aR: 120, bR: 40, hR: 'open'}])} />
			<RActor look={LEO} z={-80} f={f} p={{...P(f, [{f: 0, mouth: 'smile', turn: 0.5}]), ...wk, aL: 20, bL: -110, aR: 20, bR: -110, hL: 'hold', hR: 'hold', x} as Pose} front={<Box />} />
		</Stage3D>
	);
};
const S_Office: FC = ({f}) => {
	const p = P(f, [
		{f: 0, x: -150, y: 40, eyes: 'open', mouth: 'smile', aR: 120, bR: 70, hR: 'hold', lookX: 0.4, lookY: 0.8, tilt: 6, turn: 0.3},
		{f: 14, eyes: 'wide', mouth: 'o', tilt: 10, browUp: 1},
		{f: 22, eyes: 'half', mouth: 'smirk', tilt: -2, browUp: 0},
	]);
	const c = cam(f, {x: -330, y: -860, z: 700, yaw: 8}, {x: -180, y: -860, z: 560, yaw: 2}, 0, 28, 'io');
	return (
		<Stage3D cam={c} bg="#000" ground={officePolys()}>
			<Office f={f} />
			<RActor look={LEO} z={-450} f={f} p={p} holdR={<Loupe />} />
		</Stage3D>
	);
};
const greet = (lk: Look, hold: React.ReactNode, bubble: string, win: string, guard: Look) => {
	const G: FC = ({f}) => {
		const wk = rwalk(f, 1);
		const x = ramp(f, 0, 48, 120, 380, 'lin');
		const c = cam(f, {x: 80, y: -860, z: 1700, yaw: -2}, {x: 120, y: -860, z: 1620, yaw: 2}, 0, 48);
		return (
			<>
				<TwoPass
					c={c}
					ground={lobbyPolys(win)}
					blur={4}
					back={
						<>
							<Lobby f={f} />
							<RActor look={guard} z={-300} f={f} p={P(f, [{f: 0, x: -260, turn: 0.4, mouth: 'smile'}, {f: 6, aR: 150, bR: 20, hR: 'open', mouth: talk(f, true)}, {f: 26, mouth: 'smile'}])} />
						</>
					}
					front={<RActor look={lk} z={350} f={f} p={{...P(f, [{f: 0, mouth: 'grin', eyes: 'half', turn: -0.5}]), ...wk, aL: 150, bL: 20, hL: 'open', x} as Pose} holdR={hold} light={-0.6} />}
				/>
				<Bubble text={bubble} x={300} y={520} tx={250} ty={740} t={f - 6} w={480} />
			</>
		);
	};
	return G;
};
const S_Greet1 = greet(LEO, <Coffee />, 'Morning, Leo!', '#e8f2ff', JAN);
const S_Greet2 = greet({...LEO, scarf: '#7a2030'}, <Umbrella />, 'Lovely weather,\nMr. N!', '#8fa0b2', ELS);
const S_RecPov: FC = ({f}) => {
	const c = cam(f, {x: -100, y: -820, z: CZ0 + 2200, roll: -2}, {x: 60, y: -780, z: CZ0 + 1700, roll: 1}, 0, 40, 'io');
	return (
		<>
			<Stage3D cam={{...c, x: c.x + Math.sin(f / 4) * 10}} bg="#000" ground={corridorPolys(0)}>
				<Corridor f={f} />
			</Stage3D>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<rect width={1080} height={1920} fill="#0a1a10" opacity={0.25} />
				{[[80, 300, 1, 1], [1000, 300, -1, 1], [80, 1620, 1, -1], [1000, 1620, -1, -1]].map(([x, y, sx, sy], i) => <path key={i} d={`M${x},${y + sy * 90} L${x},${y} L${x + sx * 90},${y}`} stroke="#fff" strokeWidth={10} fill="none" />)}
				<circle cx={150} cy={390} r={22} fill="#ff2a2a" opacity={Math.floor(f / 8) % 2 ? 1 : 0.15} />
				<text x={190} y={404} fontFamily='"Oswald", sans-serif' fontWeight={700} fontSize={44} fill="#fff">
					REC
				</text>
				<text x={1000} y={1580} textAnchor="end" fontFamily='"Oswald", sans-serif' fontWeight={700} fontSize={36} fill="#fff">
					{`09:14:${String(10 + Math.floor(f / 30)).padStart(2, '0')}`}
				</text>
			</svg>
		</>
	);
};
const CREW: [Look, number][] = [
	[SPEEDY, -560],
	[GENIUS, -200],
	[MONSTER, 180],
	[KEYS, 520],
];
const S_Crew: FC = ({f}) => {
	const c = cam(f, {x: 0, y: -760, z: 2300, pitch: -2}, {x: 0, y: -760, z: 2050, pitch: -2}, 0, 42);
	const zz = (i: number) => ramp(f, 0, 42, -700, -100) + i * 50;
	return (
		<Stage3D cam={c} bg="#000" ground={[...corridorPolys(1), ...CREW.map(([, x], i) => ({pts: quadXZ(x - 220, x + 220, zz(i) + 40, zz(i) + 520), fill: '#fff3c8', op: 0.16}))]}>
			<Corridor f={f} dark={1} />
			{CREW.map(([lk, x], i) => {
				const wk = rwalk(f + i * 5, 0.8);
				return (
					<React.Fragment key={i}>
						<RActor look={lk} z={zz(i)} f={f} dim={0.12} light={0.4} rim="#9ad0ff" p={{...P(f, [{f: 0, eyes: i === 0 ? 'wide' : 'half', mouth: i === 0 ? 'grit' : 'closed', brow: 0.6, sweat: i === 0 ? 1 : 0, turn: 0}]), ...wk, x, s: S0 * (lk.build ?? 1) ** 0.2} as Pose} holdR={i === 1 ? <g transform="translate(0 60) scale(0.7)"><Hairspray /></g> : i === 3 ? <g transform="translate(0 70) scale(0.5)"><Key /></g> : undefined} />
						{lk.headlamp && <Beam x={x} y={-1020} z={zz(i) + 30} r={150} op={0.45} />}
					</React.Fragment>
				);
			})}
		</Stage3D>
	);
};
const S_Spray: FC = ({f}) => (
	<Stage3D cam={sensorCam(-760, -1400, f, 60)} bg="#000" ground={corridorPolys(1)}>
		<Corridor f={f} dark={0.6} heat={1 - ramp(f, 18, 30, 0, 1)} heatFog={ramp(f, 6, 30, 0, 1)} />
		<Float x={-430 + ramp(f, 0, 8, 200, 0, 'out')} y={-1330} z={CZ0 + 220} w={500} h={500} rz={-40}>
			<g transform="translate(0 100)">
				<Hairspray s={1.3} />
			</g>
		</Float>
		{[0, 1, 2, 3, 4, 5].map((i) => {
			const t = (f - 8 - i * 3) / 20;
			if (t < 0 || t > 1) return null;
			return (
				<Float key={i} x={-560 - t * 180} y={-1420 - t * 40 + i * 6} z={CZ0 + 150} w={300} h={300}>
					<circle r={18 + t * 50} fill="#fff" opacity={(1 - t) * 0.5} />
				</Float>
			);
		})}
		<Beam x={-560} y={-1350} z={CZ0 + 300} r={260} op={0.4} />
	</Stage3D>
);
const S_Tape: FC = ({f}) => (
	<Stage3D cam={sensorCam(760, -1450, f, 40)} bg="#000" ground={corridorPolys(1)}>
		<Corridor f={f} dark={0.6} light={1 - ramp(f, 14, 22, 0, 1)} taped={ramp(f, 4, 20, 0, 1, 'out')} />
		<Float x={980 - ramp(f, 0, 20, 0, 160)} y={-1420} z={CZ0 + 160} w={300} h={300}>
			<TapeRoll s={1.2} />
		</Float>
		<Beam x={760} y={-1400} z={CZ0 + 300} r={260} op={0.4} />
	</Stage3D>
);
const S_Plate: FC = ({f}) => (
	<Stage3D cam={sensorCam(560, -760, f, 70)} bg="#000" ground={corridorPolys(1)}>
		<Corridor f={f} dark={0.6} field={1 - ramp(f, 34, 50, 0, 1)} plate={ramp(f, 8, 40, 0, 1, 'io')} />
		<Beam x={560} y={-760} z={CZ0 + 300} r={300} op={0.45} />
	</Stage3D>
);
const S_Keyhole: FC = ({f}) => {
	const c = cam(f, {x: 260, y: -800, z: CZ0 + 1700}, {x: 260, y: -800, z: CZ0 + 1550}, 0, 36);
	return (
		<TwoPass
			c={c}
			ground={corridorPolys(1)}
			blur={5}
			back={
				<>
					<Corridor f={f} dark={0.55} heat={0} light={0} taped={1} plate={1} />
					<Beam x={250} y={-760} z={CZ0 + 300} r={240} op={0.5} />
				</>
			}
			front={
				<>
					<RActor look={GENIUS} z={CZ0 + 700} f={f} dim={0.2} light={0.4} rim="#9ad0ff" p={P(f, [{f: 0, x: 140, turn: 0.6, eyes: 'open', lookX: 1, mouth: 'closed'}, {f: 14, eyes: 'wide', mouth: 'o', browUp: 1}])} />
					<RActor look={KEYS} z={CZ0 + 720} f={f} dim={0.2} light={0.4} rim="#9ad0ff" p={P(f, [{f: 0, x: 380, turn: -0.6, eyes: 'open', lookX: -1, mouth: 'closed'}, {f: 18, eyes: 'half', mouth: 'smirk'}])} />
				</>
			}
		/>
	);
};
const S_Closet: FC = ({f}) => {
	const c = cam(f, {x: 0, y: -780, z: 1900}, {x: 120, y: -780, z: 1650}, 0, 72);
	return (
		<Stage3D cam={c} bg="#000" ground={closetPolys()}>
			<Closet f={f} open={ramp(f, 34, 46, 0, 1, 'back')} keyGlint={ramp(f, 46, 54, 0, 1)} />
			<RActor look={KEYS} z={250} f={f} light={0.4} p={P(f, [{f: 0, x: 280, turn: -0.6, eyes: 'half', mouth: 'smirk', aR: 40, bR: 60}, {f: 44, eyes: 'open', mouth: 'grin', aR: 30, bR: 160, hR: 'hold', e: 'back'}])} holdR={<g transform="translate(0 60) scale(0.5)"><Key /></g>} />
		</Stage3D>
	);
};
const S_Monday: FC = ({f}) => {
	const drop = f > 16;
	const c = cam(f, {x: 0, y: -820, z: 1450}, {x: 0, y: -820, z: 1300}, 0, 34);
	return (
		<Stage3D cam={c} bg="#000" ground={vaultPolys(1)}>
			<Vault f={f} opened={1} />
			<RActor look={JAN} z={-200} f={f} p={P(f, [{f: 0, x: 0, eyes: 'open', mouth: 'closed', aR: 60, bR: 70, hR: 'hold'}, {f: 12, eyes: 'wide', mouth: 'open', aL: 150, bL: 30, aR: 150, bR: 30, hR: 'open', hL: 'open', browUp: 1, sweat: 1, e: 'back'}])} holdR={drop ? undefined : <Coffee />} />
			{drop && (
				<Float x={260} y={-560 + Math.min(540, (f - 16) * 34)} z={-120} w={200} h={200} rz={(f - 16) * 20}>
					<g transform="scale(1.4)">
						<Coffee />
					</g>
				</Float>
			)}
		</Stage3D>
	);
};
const S_Boxes: FC = ({f}) => {
	const c = cam(f, {x: 0, y: -700, z: 900}, {x: 0, y: -1100, z: 2300, pitch: 6}, 0, 63, 'io');
	return (
		<Stage3D cam={c} bg="#000" ground={vaultPolys(1)}>
			<Vault f={f} opened={1} />
		</Stage3D>
	);
};
const S_Gone: FC = ({f}) => {
	const c = cam(f, {x: -380, y: -1000, z: VZ0 + 900}, {x: -380, y: -1000, z: VZ0 + 760}, 0, 24);
	return (
		<Stage3D cam={c} bg="#000" ground={vaultPolys(1)}>
			<Vault f={f} opened={1} />
			<Float x={-300 + Math.sin(f / 5) * 60} y={-1100 + f * 6} z={VZ0 + 300} w={260} h={260} rz={Math.sin(f / 6) * 40}>
				<Envelope s={0.6} />
			</Float>
		</Stage3D>
	);
};
const S_Car: FC = ({f}) => {
	const c = cam(f, {x: 700, y: -500, z: 2500, yaw: -6}, {x: 300, y: -700, z: 2200, yaw: 2}, 0, 51);
	return (
		<Stage3D cam={c} bg={NIGHT_BG} ground={highwayPolys(f)}>
			<Highway f={f} carX={400 + Math.sin(f / 20) * 30} />
		</Stage3D>
	);
};
const S_Panic: FC = ({f}) => {
	const sh = Math.sin(f * 1.7) * 6;
	const c = cam(f, {x: -300, y: -800, z: 1450}, {x: -320, y: -800, z: 1300}, 0, 55);
	return (
		<Stage3D cam={{...c, x: c.x + sh, roll: Math.sin(f / 5) * 0.8}} bg="#000">
			<CarFront f={f} />
			<RActor look={SPEEDY} z={0} f={f} light={0.5} rim="#4aff9a" shadow={false} front={<Wheel f={f} />} p={P(f, [{f: 0, x: -330, y: 40, eyes: 'wide', mouth: 'grit', aL: 14, bL: -100, aR: 14, bR: -100, hL: 'fist', hR: 'fist', sweat: 0.4, brow: -0.5, browUp: 1}, {f: 20, eyes: 'wide', mouth: 'open', sweat: 1, tilt: 6, lookX: 1}, {f: 34, tilt: -6, lookX: -1, mouth: 'grit'}])} />
			<RActor look={MONSTER} z={-40} f={f} light={0.5} rim="#4aff9a" shadow={false} p={P(f, [{f: 0, x: 380, y: 60, s: S0 * 1.05, eyes: 'closed', mouth: 'o', tilt: 14}])} />
			<CarFrontFG f={f} />
		</Stage3D>
	);
};
const S_PullOver: FC = ({f}) => {
	const x = ramp(f, 0, 24, -1800, -300, 'out');
	const c = cam(f, {x: -500, y: -500, z: 2600}, {x: -300, y: -520, z: 2400}, 0, 27);
	return (
		<Stage3D cam={c} bg={NIGHT_BG} ground={forestPolys(true, [x + 900, 200])}>
			<Forest night f={f} />
			<Prop x={x} z={0} w={1500} h={700}>
				<g>
					<ellipse cx={0} cy={6} rx={620} ry={36} fill="rgba(0,0,0,0.5)" />
					<path d="M-640,-110 L-640,-300 Q-620,-340 -520,-350 L-330,-520 Q-300,-540 -250,-540 L200,-540 Q260,-540 300,-500 L440,-350 L600,-330 Q650,-320 650,-280 L650,-110Z" fill="#2e3a4a" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
					<path d="M-300,-500 L-40,-500 L-40,-360 L-470,-360Z M0,-500 L260,-500 L380,-360 L0,-360Z" fill="#0e141c" stroke={INK} strokeWidth={6} />
					{[-420, 420].map((cx) => <circle key={cx} cx={cx} cy={-110} r={105} fill="#141414" stroke={INK} strokeWidth={8} />)}
					<rect x={600} y={-310} width={50} height={40} fill="#fff3b0" stroke={INK} strokeWidth={4} />
					<path d="M650,-290 L1500,-480 L1500,-60Z" fill="url(#beamY)" opacity={0.6} />
				</g>
			</Prop>
		</Stage3D>
	);
};
const S_Dump: FC = ({f}) => {
	const th = 22;
	const p = P(f, [
		{f: 0, x: -200, eyes: 'wide', mouth: 'grit', aR: 30, bR: 40, sweat: 1, lookX: -1, turn: -0.5},
		{f: th - 6, aR: -20, bR: 20, lean: -8},
		{f: th, aR: 160, bR: 10, lean: 10, e: 'snap'},
		{f: th + 10, eyes: 'wide', mouth: 'open', turn: 0.6, lean: 0},
	]);
	const run = f > th + 14 ? rwalk(f, 1.6) : {};
	const x = f > th + 14 ? ramp(f, th + 14, th + 50, -200, 1200, 'in') : -200;
	const by = ramp(f, th, th + 18, 0, 1);
	const c = cam(f, {x: -100, y: -800, z: 1700}, {x: 100, y: -800, z: 1550}, 0, 61);
	return (
		<Stage3D cam={c} bg={NIGHT_BG} ground={forestPolys(true, [x + 300, 300])}>
			<Forest night f={f} />
			<RActor look={SPEEDY} z={0} f={f} light={0.4} rim="#9ad0ff" p={{...p, ...run, x} as Pose} holdR={f < th ? <g transform="translate(0 120) scale(0.6) rotate(180)"><TrashBag /></g> : undefined} />
			{f >= th && (
				<Prop x={-200 - by * 420} y={-Math.sin(by * Math.PI) * 500} z={-200 - by * 300} w={500} h={400} rz={by * 200}>
					<TrashBag seed={1} />
				</Prop>
			)}
			<Prop x={-760} z={-560} w={500} h={400}>
				<TrashBag torn seed={2} />
			</Prop>
			<Beam x={x + 300} y={-700} z={600} r={300} op={0.5} />
		</Stage3D>
	);
};
const S_Local: FC = ({f}) => {
	const stop = 24;
	const wk = f < stop ? rwalk(f, 0.9) : {};
	const x = f < stop ? ramp(f, 0, stop, -1100, -450, 'lin') : -450;
	const p = P(f, [{f: 0, turn: 0.6, mouth: 'closed'}, {f: stop, eyes: 'wide', mouth: 'o', lean: 14, browUp: 1, lookY: 1, e: 'back'}]);
	const c = cam(f, {x: -300, y: -760, z: 2300, yaw: 4}, {x: -150, y: -740, z: 2050, yaw: -2}, 0, 44);
	return (
		<Stage3D cam={c} bg={DAY_FOREST_BG} ground={forestPolys(false)}>
			<Forest night={false} f={f} />
			<Prop x={300} z={-300} w={500} h={400}>
				<TrashBag torn seed={2} c="#2a2a32" />
			</Prop>
			<Prop x={550} z={-450} w={500} h={400}>
				<TrashBag seed={1} c="#2a2a32" />
			</Prop>
			<Prop x={x + 380 + (f < stop ? 0 : Math.min(200, (f - stop) * 10))} z={60} w={420} h={340}>
				<Dog f={f} sniff={f > stop ? 1 : 0} />
			</Prop>
			<RActor look={LOCAL} z={0} f={f} light={0.5} p={{...p, ...wk, x} as Pose} />
		</Stage3D>
	);
};
const tarpPolys = () => [...forestPolys(false), {pts: quadXZ(-900, 1100, -500, 400), fill: '#2f6ea8'}, ...Array.from({length: 8}, (_, i) => ({pts: quadXZ(-900, 1100, -500 + i * 115, -495 + i * 115), fill: '#245a8a'}))];
const EvidenceTarp: React.FC<{f: number; glint?: number}> = ({f, glint = 0}) => (
	<>
		<Forest night={false} f={f} clear={1400} ferns={false} />
		{[-650, -380].map((x, i) => (
			<Prop key={x} x={x} z={-120 + i * 60} w={320} h={160} noDof>
				<VHSTape s={0.9} label={i ? 'CAM 2' : 'VAULT'} />
			</Prop>
		))}
		{[0, 180].map((x, i) => (
			<Prop key={x} x={x} z={-200 + i * 120} w={300} h={200} noDof>
				<Envelope s={0.9} r={i ? 8 : -6} />
			</Prop>
		))}
		<Prop x={650} z={0} w={500} h={460} noDof>
			<Sandwich glint={glint} />
			<Flies f={f} n={3} r={100} />
		</Prop>
	</>
);
const tarpCam = (x0: number, x1: number, f: number, n: number): Cam3 => cam(f, {x: x0, y: -420, z: 1150, pitch: -18}, {x: x1, y: -400, z: 1050, pitch: -18}, 0, n, 'io');
const S_Tapes: FC = ({f}) => (
	<Stage3D cam={tarpCam(-640, -440, f, 29)} bg={DAY_FOREST_BG} ground={tarpPolys()}>
		<EvidenceTarp f={f} />
	</Stage3D>
);
const S_Env: FC = ({f}) => (
	<Stage3D cam={tarpCam(-20, 200, f, 45)} bg={DAY_FOREST_BG} ground={tarpPolys()}>
		<EvidenceTarp f={f} />
	</Stage3D>
);
const S_Sand: FC = ({f}) => {
	const c = cam(f, {x: 650, y: -380, z: 1250, pitch: -16}, {x: 650, y: -300, z: 880, pitch: -16}, 0, 36, 'io');
	return (
		<Stage3D cam={c} bg={DAY_FOREST_BG} ground={tarpPolys()}>
			<EvidenceTarp f={f} glint={ramp(f, 30, 36, 0, 1)} />
		</Stage3D>
	);
};
const S_Cell: FC = ({f}) => {
	const c = cam(f, {x: -250, y: -820, z: 2000}, {x: -300, y: -820, z: 1800}, 0, 46);
	return (
		<Stage3D cam={{...c, x: c.x + (f > 8 && f < 16 ? Math.sin(f * 3) * 12 : 0)}} bg="#000" ground={cellPolys()}>
			<Cell f={f} bars={ramp(f, 0, 8, 0, 1, 'in')} />
			<RActor look={{...LEO, top: 'sweater', topC: '#c97a2a', shirt: '#c97a2a', tie: undefined, stripes: false}} z={-350} f={f} light={-0.5} p={P(f, [{f: 0, x: -300, y: 0, eyes: 'half', mouth: 'frown', brow: 0.4, tilt: 6}, {f: 10, eyes: 'closed', sweat: 0}, {f: 24, eyes: 'half', mouth: 'frown'}])} />
		</Stage3D>
	);
};
const S_Glint: FC = ({f}) => {
	const c = cam(f, {x: 0, y: -260, z: 1100, pitch: -14}, {x: 0, y: -220, z: 820, pitch: -14}, 0, 56);
	return (
		<Stage3D cam={c} bg={NIGHT_BG} ground={forestPolys(true)}>
			<Forest night f={f} ferns={false} />
			<Prop x={0} z={0} w={300} h={260} noDof>
				<g transform="translate(0 -6)">
					<Diamond s={0.9} tw={Math.abs(Math.sin(f / 7))} />
				</g>
				{[-60, -10, 50].map((x, i) => <ellipse key={x} cx={x} cy={-6 - i * 4} rx={50} ry={16} fill={['#3a2a1c', '#4a3420', '#2e2418'][i]} stroke={INK} strokeWidth={3} transform={`rotate(${-20 + i * 25} ${x} -6)`} />)}
			</Prop>
			<Beam x={0} y={-60} z={20} r={260} op={0.35 + 0.3 * Math.abs(Math.sin(f / 7))} />
		</Stage3D>
	);
};
const S_Lunch: FC = ({f}) => {
	const lunch = 98;
	const p = P(f, [
		{f: 0, x: -200, y: 0, eyes: 'half', mouth: 'closed', aR: 18, bR: -106, aL: 18, bL: -106, hL: 'hold', hR: 'hold', lookY: 1, turn: 0.2},
		{f: 40, eyes: 'open', mouth: 'closed', lookY: 1},
		{f: lunch - 4, eyes: 'wide', mouth: 'o', browUp: 1, e: 'back'},
		{f: lunch + 20, eyes: 'closed', mouth: 'frown', tilt: -6, brow: -0.4},
	]);
	const c = cam(f, {x: -180, y: -860, z: 1900}, {x: -200, y: -880, z: 1250}, 0, lunch + 10, 'io');
	return (
		<Stage3D cam={c} bg="#000" ground={cellPolys()}>
			<Cell f={f} bars={0} />
			<RActor look={{...LEO, top: 'sweater', topC: '#c97a2a', shirt: '#c97a2a', tie: undefined, stripes: false}} z={-200} f={f} light={-0.5} p={p} front={<Tray />} />
		</Stage3D>
	);
};
const S_Board: FC = ({f}) => {
	const c = cam(f, {x: -300, y: -1250, z: 1600}, {x: -200, y: -1200, z: 1200}, 0, 33);
	return (
		<Stage3D cam={{...c, focus: c.z + 800, dof: 0.6}} bg="#000">
			<BoardWall f={f} match={ramp(f, 20, 28, 0, 1, 'back')} string={ramp(f, 2, 20, 0, 1)} leo={undefined as never} />
		</Stage3D>
	);
};
void S_Board;
void DETECTIVE;

// ======================================================================= edit
type Tr = 'cut' | 'whip' | 'dip' | 'flash';
const TLEN: Record<Tr, number> = {cut: 0, whip: 8, dip: 10, flash: 6};
const at = (fr: number) => Math.max(0, fr - 2);
const SHOTS: {at: number; C: FC; tr: Tr}[] = [
	{at: 0, C: S_Hook, tr: 'cut'},
	{at: at(48), C: IBite, tr: 'cut'},
	{at: at(125), C: IStreetSign, tr: 'dip'},
	{at: at(143), C: S_Street, tr: 'cut'},
	{at: at(160), C: INewspaper, tr: 'cut'},
	{at: at(192), C: IElevator, tr: 'whip'},
	{at: at(235), C: S_Cross, tr: 'cut'},
	{at: at(312), C: S_Layers, tr: 'cut'},
	{at: at(361), C: S_Heat, tr: 'cut'},
	{at: at(392), C: S_Light, tr: 'whip'},
	{at: at(420), C: S_Magnet, tr: 'whip'},
	{at: at(463), C: IDial, tr: 'cut'},
	{at: at(502), C: S_Door, tr: 'cut'},
	{at: at(588), C: S_LeoWalk, tr: 'flash'},
	{at: at(615), C: IBadge, tr: 'cut'},
	{at: at(680), C: S_MoveIn, tr: 'cut'},
	{at: at(714), C: ILease, tr: 'whip'},
	{at: at(756), C: S_Office, tr: 'cut'},
	{at: at(784), C: ICalendar, tr: 'cut'},
	{at: at(818), C: S_Greet1, tr: 'cut'},
	{at: at(850), C: S_Greet2, tr: 'cut'},
	{at: at(897), C: IPen, tr: 'cut'},
	{at: at(914), C: S_RecPov, tr: 'cut'},
	{at: at(956), C: IClock, tr: 'dip'},
	{at: at(988), C: S_Crew, tr: 'cut'},
	{at: at(1030), C: S_Spray, tr: 'cut'},
	{at: at(1095), C: S_Tape, tr: 'whip'},
	{at: at(1137), C: S_Plate, tr: 'whip'},
	{at: at(1209), C: S_Keyhole, tr: 'cut'},
	{at: at(1245), C: S_Closet, tr: 'cut'},
	{at: at(1317), C: S_Monday, tr: 'flash'},
	{at: at(1351), C: S_Boxes, tr: 'cut'},
	{at: at(1414), C: IDuffel, tr: 'cut'},
	{at: at(1447), C: IClaim, tr: 'cut'},
	{at: at(1497), C: S_Gone, tr: 'cut'},
	{at: at(1521), C: S_Car, tr: 'dip'},
	{at: at(1572), C: S_Panic, tr: 'cut'},
	{at: at(1627), C: S_PullOver, tr: 'cut'},
	{at: at(1656), C: S_Dump, tr: 'cut'},
	{at: at(1715), C: S_Local, tr: 'dip'},
	{at: at(1759), C: S_Tapes, tr: 'cut'},
	{at: at(1788), C: S_Env, tr: 'whip'},
	{at: at(1833), C: S_Sand, tr: 'cut'},
	{at: at(1888), C: IDNA, tr: 'flash'},
	{at: at(1923), C: IMugshot, tr: 'cut'},
	{at: at(1960), C: S_Cell, tr: 'cut'},
	{at: at(2006), C: S_Glint, tr: 'dip'},
	{at: at(2062), C: S_Lunch, tr: 'cut'},
];
const ShotLayer: React.FC<{i: number}> = ({i}) => {
	const g = useCurrentFrame();
	const s = SHOTS[i];
	const f = g - s.at;
	const tl = TLEN[s.tr];
	let style: React.CSSProperties = {};
	let over: React.ReactNode = null;
	if (tl && f < tl / 2) {
		const q = (f + tl / 2) / tl;
		if (s.tr === 'whip') style = {transform: `translateX(${(1 - q) * 1080}px)`, filter: `blur(${(1 - q) * 30}px)`};
		if (s.tr === 'dip') style = {opacity: Math.max(0, q * 2 - 1)};
		if (s.tr === 'flash') over = <AbsoluteFill style={{background: '#fff', opacity: 1 - q}} />;
	}
	const next = SHOTS[i + 1];
	if (next && TLEN[next.tr] && g >= next.at - TLEN[next.tr] / 2) {
		const q = (g - (next.at - TLEN[next.tr] / 2)) / TLEN[next.tr];
		if (next.tr === 'whip') style = {transform: `translateX(${-q * 1080}px)`, filter: `blur(${q * 30}px)`};
		if (next.tr === 'dip') style = {opacity: Math.max(0, 1 - q * 2)};
	}
	const C = s.C;
	return (
		<AbsoluteFill style={style}>
			<C f={f} />
			{over}
		</AbsoluteFill>
	);
};
const CUES: {at: number; src: string; v: number; len?: number}[] = [
	{at: 0, src: 'night_forest', v: 0.35, len: 123},
	{at: 0, src: 'flies', v: 0.3, len: 123},
	{at: 4, src: 'click', v: 0.4},
	{at: at(125), src: 'street', v: 0.25, len: 70},
	{at: at(192) + 14, src: 'ding', v: 0.35},
	{at: at(235), src: 'whoosh', v: 0.3},
	...[312, 361, 392, 420].map((x) => ({at: at(x) + 4, src: 'beep', v: 0.25})),
	{at: at(463), src: 'tick', v: 0.35},
	{at: at(502), src: 'vaultdoor', v: 0.45},
	{at: at(502) + 44, src: 'shutter', v: 0.35},
	{at: at(588), src: 'street', v: 0.2, len: 30},
	{at: at(615) + 6, src: 'click', v: 0.5},
	{at: at(680) + 16, src: 'beep', v: 0.35},
	{at: at(714) + 4, src: 'scribble', v: 0.45},
	{at: at(714) + 32, src: 'stamp', v: 0.5},
	{at: at(784), src: 'paper', v: 0.4},
	{at: at(784) + 11, src: 'paper', v: 0.4},
	{at: at(784) + 22, src: 'paper', v: 0.4},
	{at: at(897), src: 'beep', v: 0.2},
	{at: at(956), src: 'tick', v: 0.4},
	{at: at(988), src: 'step', v: 0.4},
	{at: at(988) + 14, src: 'step', v: 0.35},
	{at: at(1030) + 8, src: 'spray', v: 0.5},
	{at: at(1095) + 4, src: 'tape', v: 0.5},
	{at: at(1137) + 8, src: 'slide', v: 0.4},
	{at: at(1245) + 30, src: 'creak', v: 0.45},
	{at: at(1245) + 46, src: 'keys', v: 0.45},
	{at: at(1317) + 16, src: 'glass', v: 0.45},
	{at: at(1317) + 12, src: 'notice', v: 0.4},
	{at: at(1414), src: 'coins', v: 0.45},
	{at: at(1447) + 26, src: 'stamp', v: 0.55},
	{at: at(1521), src: 'engine', v: 0.35, len: 135},
	{at: at(1572), src: 'wipers', v: 0.35, len: 55},
	{at: at(1627), src: 'brakes', v: 0.4},
	{at: at(1656), src: 'night_forest', v: 0.3, len: 60},
	{at: at(1656) + 22, src: 'rustle', v: 0.5},
	{at: at(1715), src: 'birds', v: 0.3, len: 170},
	{at: at(1715) + 26, src: 'bark', v: 0.45},
	{at: 1862, src: 'sting', v: 0.5},
	{at: at(1888) + 22, src: 'ding', v: 0.4},
	{at: at(1923) + 4, src: 'shutter', v: 0.55},
	{at: at(1960) + 6, src: 'slam', v: 0.55},
	{at: at(2006), src: 'night_forest', v: 0.25, len: 56},
	{at: at(2006) + 10, src: 'chime', v: 0.25},
	{at: 2158, src: 'sadtrombone', v: 0.35},
];

export const AntwerpRemake: React.FC = () => {
	useSettle(4);
	useRealFonts();
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AwDefs />
			{SHOTS.map((s, i) => {
				const next = SHOTS[i + 1];
				const start = Math.max(0, s.at - TLEN[s.tr] / 2);
				const end = next ? next.at + TLEN[next.tr] / 2 : REMAKE_FRAMES;
				return (
					<Sequence key={i} from={start} durationInFrames={end - start} layout="none">
						<Sequence from={-start} layout="none">
							<ShotLayer i={i} />
						</Sequence>
					</Sequence>
				);
			})}
			<Grade warm={0.06} vig={0.55} />
			<CaptionsFor timing={T} />
			<Audio src={staticFile('vo/antwerp.wav')} />
			<Audio src={staticFile('sfx/bed_antwerp.wav')} volume={0.3} />
			{CUES.map((c, i) => (
				<Sequence key={i} from={Math.max(0, c.at)} durationInFrames={c.len}>
					<Audio src={staticFile(`sfx/${c.src}.wav`)} volume={c.v} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
void rnd;
