// "Cafe" in 2.5D: the same 2D toon art staged as cards in real 3D space (CSS perspective),
// with dolly/orbit/crane cameras, depth of field, ground shadows and lit/shadow sides.
import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CaptionsFor} from '../lebron/common';
import {useSettle, Card, Cam3, ellipseXZ, lerpCam, Poly, quadXY, quadXZ, quadZY, Stage3D, V3} from '../toon/Stage3D';
import {ease, Ease, Grade, INK, Look, onTwos, Pose, pose, ramp, Sparkle, SpeedLines, Toon, walk} from '../toon/Toon';
import {Bill, COLETTE, Deed, GASTON, HENRI, Key_, Newspaper, PAPA} from './Cafe';
import {BreakfastTower, CafeBack, Chair, Croissant, Cup, Defs, Egg, Facade, Jar, Lamp, Lamppost, Palm, Pigeon, Plate, Shop, Baguette, Table} from './sets';
import timing from './timing.json';

const T = timing as {duration: number; lines: {text: string; s: number; e: number; words: {w: string; s: number; e: number}[]}[]};
const sec = (s: number) => Math.round(s * 30);
export const CAFE25_FRAMES = sec(T.duration + 0.5);
const L = T.lines.map((l) => sec(l.s));
const W = (l: number, w: number) => sec(T.lines[l].words[w].s);
const cut = (f: number) => f - 2;
const rnd = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
const cam = (f: number, a: Cam3, b: Cam3, f0: number, f1: number, e: Ease = 'io') => lerpCam(a, b, ease((f - f0) / (f1 - f0), e));

// ---------- actors ----------
/** A character as a billboard card at depth z, with a real shadow on the ground. */
const Actor: React.FC<{look: Look; p: Pose; z: number; light?: number; holdL?: React.ReactNode; holdR?: React.ReactNode; front?: React.ReactNode; shadow?: boolean; groundY?: number}> = ({look, p, z, light = 0.6, holdL, holdR, front, shadow = true, groundY = 0}) => (
	<>
		{shadow && (
			<Card x={p.x - light * 30} y={groundY - 1} z={z} vb={[-200, -60, 400, 120]} anchor={[0.5, 0.5]} rx={90} s={p.s} noDof>
				<ellipse cx={0} cy={0} rx={125 * (look.width ?? 1)} ry={42} fill="rgba(25,10,20,0.32)" />
			</Card>
		)}
		<Card x={p.x} y={p.y} z={z} vb={[-340, -1020, 680, 1080]} anchor={[0.5, 1020 / 1080]} s={p.s} billboard>
			<Toon look={look} p={{...p, x: 0, y: 0, s: 1}} shadow={false} light={light} holdL={holdL} holdR={holdR} front={front} />
		</Card>
	</>
);
const Prop: React.FC<{x: number; z: number; y?: number; w?: number; h?: number; s?: number; children: React.ReactNode}> = ({x, z, y = 0, w = 700, h = 900, s = 1, children}) => (
	<Card x={x} y={y} z={z} vb={[-w / 2, -h + 40, w, h]} anchor={[0.5, (h - 40) / h]} s={s} billboard>
		{children}
	</Card>
);

// ---------- CAFE set (3D diorama) ----------
const RW = 2970, BZ = -1100, NZ = 1500, CEIL = -2770;
export const CafeRoom: React.FC<{f: number; children?: React.ReactNode; skip?: string}> = ({f, children, skip = ''}) => (
	<>
		{/* back wall */}
		<Card x={0} y={0} z={BZ} vb={[-2200, -2300, 4400, 2050]} s={1.35} noDof res={0.6}>
			<CafeBack f={f} />
		</Card>
		{/* side-wall decor (small cards; the walls themselves are projected) */}
		<Card x={-RW} y={-1960} z={BZ + 450} vb={[450, -1960, 1600, 880]} anchor={[0, 0]} ry={-90} noDof res={0.6}>
			<rect x={500} y={-1900} width={900} height={800} fill="#a9c2c8" stroke="#b8904a" strokeWidth={26} />
			<path d="M560,-1120 L760,-1850 L840,-1850 L640,-1120Z" fill="rgba(255,255,255,0.3)" />
			{[1700, 1820, 1940].map((x, i) => (
				<g key={x}>
					<line x1={x} y1={-1500} x2={x} y2={-1420} stroke="#c9a24a" strokeWidth={14} />
					<rect x={x - 50} y={-1420 + i * 10} width={100} height={300} rx={40} fill={['#3a3a5a', '#7a2a2a', '#5a5a3a'][i]} stroke={INK} strokeWidth={6} />
				</g>
			))}
		</Card>
		<Card x={RW} y={-2050} z={BZ + 400} vb={[400, -2050, 1450, 1100]} anchor={[0, 0]} ry={-90} noDof res={0.6}>
			{[700, 1500].map((x, i) => (
				<g key={x}>
					<rect x={x - 230} y={-2000} width={460} height={620} fill="#c9a24a" stroke={INK} strokeWidth={8} />
					<rect x={x - 190} y={-1960} width={380} height={540} fill={i ? '#e9d7b0' : '#c7d9c0'} />
					<text x={x} y={-1700} textAnchor="middle" fontFamily='"Limelight", serif' fontSize={70} fill={i ? '#b8343c' : '#2f5a8a'}>
						{i ? 'BAL' : 'PARIS'}
					</text>
					<circle cx={x} cy={-1560} r={70} fill={i ? '#2f5a8a' : '#e8b84a'} stroke={INK} strokeWidth={6} />
				</g>
			))}
			<g transform="translate(1100 -1250)">
				<circle r={240} fill="url(#lampGlow)" />
				<rect x={-14} y={-10} width={28} height={70} fill="#c9a24a" stroke={INK} strokeWidth={5} />
				<path d="M-50,-10 L50,-10 L30,-90 L-30,-90Z" fill="#fbe7b8" stroke={INK} strokeWidth={6} />
			</g>
		</Card>
		{!skip.includes('lamps') && [-900, 0, 900].map((x, i) => (
			<Card key={x} x={x} y={CEIL} z={-300 + i * 250} vb={[-280, CEIL, 560, 1200]} anchor={[0.5, 0]} billboard noDof>
				<Lamp x={0} top={CEIL} y={-1720} />
			</Card>
		))}
		{children}
	</>
);

const Patrons: React.FC<{f: number}> = ({f}) => (
	<>
		<Prop x={-1300} z={-520}>
			<Chair x={0} y={0} s={0.95} />
		</Prop>
		<Actor look={PAPA} z={-500} light={0.5} p={pose(f, [{f: 0, x: -1300, y: 90, eyes: 'half', mouth: 'flat', aL: 34, bL: 70, aR: 34, bR: 70, tilt: -4}, {f: 60, tilt: 3}, {f: 120, tilt: -4}])} front={<Newspaper />} />
		<Prop x={-1300} z={-380} h={1000}>
			<Table x={0} y={-210} s={0.8} />
		</Prop>
		<Prop x={1500} z={-560}>
			<Chair x={0} y={0} s={0.95} />
		</Prop>
		<Actor look={COLETTE} z={-540} light={0.7} p={pose(f, [{f: 0, x: 1500, y: 90, turn: -0.6, eyes: 'happy', mouth: 'smile', aR: 20, bR: 120}, {f: 40, aR: 30, bR: 140, eyes: 'closed', mouth: 'o'}, {f: 80, aR: 20, bR: 120, eyes: 'happy', mouth: 'smile'}])} holdR={<Cup x={0} y={-10} s={0.6} />} />
		<Prop x={1500} z={-420} h={1000}>
			<Table x={0} y={-210} s={0.8}>
				<Croissant x={-60} y={-14} s={0.7} />
			</Table>
		</Prop>
	</>
);
const HeroTable: React.FC<{f: number; eaten?: number}> = ({f, eaten = 0}) => (
	<Prop x={60} z={260} w={900} h={1200}>
		<Table x={0} y={-262} s={1.25}>
			<BreakfastTower x={150} y={-10} s={0.62} eaten={eaten} />
			<Plate x={-110} y={8}>
				<Egg x={-20} y={-4} />
				<Egg x={34} y={-8} />
			</Plate>
			<Cup x={-200} y={2} s={0.8} steam={f / 30} />
			<Jar x={30} y={20} c="#b8343c" />
			<Jar x={-30} y={26} c="#e89b2a" />
		</Table>
	</Prop>
);
const Dust: React.FC<{f: number}> = ({f}) => (
	<>
		{Array.from({length: 10}, (_, i) => {
			const t = (f / 140 + rnd(i)) % 1;
			return (
				<Card key={i} x={300 + rnd(i + 9) * 900 + t * 100} y={-1500 + rnd(i + 3) * 1200 - t * 200} z={-700 + rnd(i + 5) * 1400} vb={[-10, -10, 20, 20]} anchor={[0.5, 0.5]} billboard noDof>
					<circle r={5 + rnd(i) * 4} fill="#fff6d8" opacity={Math.sin(t * Math.PI) * 0.9} />
				</Card>
			);
		})}
	</>
);

// ---------- STREET set ----------
const FZ = -420; // facade plane
const Awning: React.FC<{x: number; w: number; c: [string, string]}> = ({x, w, c}) => {
	const D = 320;
	const n = Math.floor(w / 70);
	return (
		<>
			<Card x={x} y={-900} z={FZ} vb={[-w / 2, 0, w, D]} anchor={[0.5, 0]} rx={58} noDof>
				<rect x={-w / 2} y={0} width={w} height={D} fill={c[0]} stroke={INK} strokeWidth={8} />
				{Array.from({length: n}, (_, i) => (i % 2 ? <rect key={i} x={-w / 2 + (i * w) / n} y={0} width={w / n} height={D} fill={c[1]} /> : null))}
				<rect x={-w / 2} y={0} width={w} height={D} fill="url(#awnShade)" />
			</Card>
			<Card x={x} y={-900 + D * Math.cos((58 * Math.PI) / 180)} z={FZ + D * Math.sin((58 * Math.PI) / 180)} vb={[-w / 2, 0, w, 90]} anchor={[0.5, 0]} noDof>
				{Array.from({length: n}, (_, i) => (
					<path key={i} d={`M${-w / 2 + (i * w) / n},0 l${w / n},0 l0,40 q${-w / n / 2},50 ${-w / n},0Z`} fill={i % 2 ? c[1] : c[0]} stroke={INK} strokeWidth={6} />
				))}
			</Card>
		</>
	);
};
const StreetSet: React.FC<{f: number; pigeons?: number; children?: React.ReactNode; lamps?: number[]}> = ({f, pigeons = 0, children, lamps = [-300, 2300]}) => (
	<>
		{/* clouds + far roofs */}
		<Card x={600} y={-3200} z={-7000} vb={[-3000, -800, 6000, 1200]} anchor={[0.5, 0.5]} s={2.4} noDof res={0.25}>
			{[[-1800, -300], [-200, 0], [1500, -400], [2600, 100]].map(([x, y], i) => (
				<g key={i} fill="#fffaf0" opacity={0.9}>
					<ellipse cx={x + ((f * 0.6) % 500)} cy={y} rx={300} ry={90} />
					<ellipse cx={x + 150 + ((f * 0.6) % 500)} cy={y - 60} rx={200} ry={100} />
				</g>
			))}
		</Card>
		<Card x={600} y={0} z={-3000} vb={[-4000, -3400, 8000, 3400]} s={1.2} haze={0.35} hazeColor="#cfe0ee" noDof res={0.3}>
			{Array.from({length: 16}, (_, i) => (
				<g key={i}>
					<rect x={-4000 + i * 520} y={-3000 + rnd(i) * 500} width={540} height={3000} fill="#c9b8a6" stroke="rgba(33,26,36,0.4)" strokeWidth={6} />
					<path d={`M${-4000 + i * 520},${-3000 + rnd(i) * 500} l40,-140 l460,0 l40,140Z`} fill="#8592a6" />
					<rect x={-3800 + i * 520} y={-3200 + rnd(i) * 500} width={50} height={110} fill="#a5776a" />
					{Array.from({length: 8}, (_, k) => (
						<rect key={k} x={-3950 + i * 520 + (k % 4) * 125} y={-2700 + rnd(i) * 500 + Math.floor(k / 4) * 400} width={60} height={160} fill="#7d8ea6" />
					))}
				</g>
			))}
		</Card>
		{/* facade row */}
		<Card x={-1500} y={0} z={FZ} vb={[-1500, -2900, 5100, 2650]} anchor={[0, 1]} noDof res={0.6}>
			{[-1500, -300, 1000, 2300].map((x, i) => (
				<Facade key={x} x={x} y={-2900} w={1300} h={1840} c={i % 2 ? '#e8d3ad' : '#efdfc0'} seed={i + 2} />
			))}
			<Shop x={-1500} w={820} name="CHAPEAUX" front="#5a2a3a" sign="#2a1520" />
			<Shop x={-680} w={1300} name="CAFÉ DU COIN" front="#24483c" sign="#14261f" window={<rect x={-680} y={-860} width={1300} height={480} fill="#ffcf85" />} />
			<Shop x={620} w={900} name="BOULANGERIE" front="#2f5a8a" sign="#1a3354" window={<g>{Array.from({length: 6}, (_, i) => <Baguette key={i} x={720 + (i % 3) * 170} y={-700 + Math.floor(i / 3) * 140} r={-20 + (i % 2) * 40} s={0.6} />)}</g>} />
			<Shop x={1520} w={880} name="FLEURS" front="#6a8a3a" sign="#34481a" window={<g>{Array.from({length: 14}, (_, i) => <circle key={i} cx={1590 + (i % 7) * 75} cy={-700 + Math.floor(i / 7) * 170} r={30} fill={['#e2453f', '#f2c14e', '#e98bb5', '#fff'][i % 4]} stroke={INK} strokeWidth={4} />)}</g>} />
			<Shop x={2400} w={1000} name="LIBRAIRIE" front="#7a4a2a" sign="#3e2416" />
		</Card>
		<Awning x={-30} w={1340} c={['#b8343c', '#f3ece0']} />
		<Awning x={1960} w={900} c={['#3f7a4a', '#f3ece0']} />
		{/* street furniture */}
		<Prop x={-150} z={-300} h={500}>
			<g>
				<path d="M-70,0 L-50,-300 L50,-300 L70,0" fill="#5a3322" stroke={INK} strokeWidth={6} />
				<rect x={-48} y={-280} width={96} height={230} fill="#26302c" />
				<text x={0} y={-220} textAnchor="middle" fontFamily='"Inter", sans-serif' fontWeight={700} fontSize={22} fill="#eee">
					CROISSANTS
				</text>
				<Croissant x={0} y={-130} s={0.6} />
			</g>
		</Prop>
		<Prop x={-560} z={-290} h={700}>
			<Table x={0} y={-115} s={0.55} cloth="#f3ece0">
				<Cup x={-60} y={-10} s={0.9} />
			</Table>
		</Prop>
		<Prop x={-780} z={-330} h={500}>
			<Chair x={0} y={0} s={0.6} />
		</Prop>
		<Prop x={1900} z={-330} w={500} h={400}>
			<g fill="none" stroke={INK} strokeWidth={8}>
				<circle cx={-110} cy={-70} r={70} />
				<circle cx={110} cy={-70} r={70} />
				<path d="M-110,-70 L-20,-70 L40,-180 L-60,-180 Z M40,-180 L110,-70 M-60,-180 L-70,-210 M40,-180 L50,-230 L90,-230" stroke="#2f5a8a" strokeWidth={10} />
			</g>
		</Prop>
		{[1050, 1170, 1280].map((x, i) => (
			<Prop key={x} x={x} z={40 + i * 60} w={300} h={300} s={1.1}>
				<Pigeon x={0} y={0} f={f} fly={Math.max(0, pigeons - i * 0.08)} flip={i % 2 ? 1 : -1} />
			</Prop>
		))}
		{lamps.map((x) => (
			<Prop key={x} x={x} z={700} w={400} h={1450}>
				<Lamppost x={0} y={0} />
			</Prop>
		))}
		{children}
	</>
);


// ---------- projected geometry ----------
const CAFE_POLYS: Poly[] = (() => {
	const o: Poly[] = [];
	o.push({pts: quadXZ(-RW, RW, BZ, NZ), fill: '#3b3036'});
	for (let r = 0; r < 9; r++) for (let c = 0; c < 20; c++) if ((r + c) % 2 === 0) o.push({pts: quadXZ(-RW + c * 300, -RW + (c + 1) * 300, BZ + r * 300, Math.min(NZ, BZ + (r + 1) * 300)), fill: '#efe4cc'});
	o.push({pts: [[190, 0, BZ], [1030, 0, BZ], [600, 0, -200], [-400, 0, -200]], fill: '#fff1c8', op: 0.3});
	[[60, 0.35], [150, 0.2], [260, 0.1]].forEach(([d, op]) => o.push({pts: quadXZ(-RW, RW, BZ, BZ + d), fill: '#150a10', op}));
	for (const sd of [-1, 1]) {
		const x = sd * RW;
		o.push({pts: quadZY(x, BZ, NZ, CEIL, -640), fill: '#28493f'});
		for (let z = BZ + 90; z < NZ; z += 180) for (let y = CEIL + 300; y < -700; y += 240) o.push({pts: [[x, y - 30, z], [x, y, z + 22], [x, y + 30, z], [x, y, z - 22]], fill: '#b8954a', op: 0.5});
		o.push({pts: quadZY(x, BZ, NZ, CEIL + 60, CEIL + 140), fill: '#d9c597', stroke: INK, sw: 2});
		o.push({pts: quadZY(x, BZ, NZ, -640, 0), fill: '#4e2c1c'});
		for (let z = BZ + 20; z < NZ - 160; z += 200) o.push({pts: quadZY(x, z, z + 160, -600, -60), fill: '#5e3722', stroke: '#2e180f', sw: 3});
		o.push({pts: quadZY(x, BZ, NZ, -680, -630), fill: '#8a5a33', stroke: INK, sw: 2});
		[[40, 0.4], [120, 0.2]].forEach(([d, op]) => o.push({pts: quadXZ(sd < 0 ? -RW : RW - d, sd < 0 ? -RW + d : RW, BZ, NZ), fill: '#150a10', op}));
	}
	return o;
})();
const rndP = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
const STREET_POLYS: Poly[] = (() => {
	const o: Poly[] = [];
	o.push({pts: quadXZ(-3500, 5500, FZ, 260), fill: '#d2c9bb'});
	for (let x = -3500; x < 5500; x += 140) o.push({pts: quadXZ(x, x + 6, FZ, 260), fill: '#b7ad9f'});
	for (const z of [-200, 50]) o.push({pts: quadXZ(-3500, 5500, z, z + 6), fill: '#b7ad9f'});
	[[50, 0.3], [140, 0.15]].forEach(([d, op]) => o.push({pts: quadXZ(-3500, 5500, FZ, FZ + d), fill: '#150a10', op}));
	o.push({pts: quadXY(-3500, 5500, 0, 46, 260), fill: '#a99f92', stroke: INK, sw: 3});
	o.push({pts: quadXZ(-3500, 5500, 260, 2600, 46), fill: '#6f665e'});
	for (let r = 0; r < 24; r++)
		for (let c = 0; c < 70; c++) {
			const x = -3000 + c * 120 + (r % 2) * 60, z = 280 + r * 92;
			o.push({pts: quadXZ(x, x + 104, z, z + 76, 46), fill: rndP(r * 70 + c) > 0.5 ? '#8a8078' : '#837970'});
		}
	return o;
})();
void ellipseXZ;

// ---------- shots ----------
type ShotFC = React.FC<{f: number}>;
const LIGHT = 0.65;

const S1: ShotFC = ({f}) => {
	const p = pose(f, [
		{f: 0, x: -60, y: 110, s: 1.12, aR: 60, bR: 100, aL: 20, bL: 40, eyes: 'happy', mouth: 'gasp', tilt: 6},
		{f: 8, aR: 40, bR: 120, mouth: 'chew', eyes: 'closed', e: 'back'},
		{f: 22, mouth: 'smile', eyes: 'happy', tilt: -4},
		{f: 34, mouth: 'chew', tilt: 4, aL: 50, bL: 90},
		{f: 48, mouth: 'smug', eyes: 'half', brow: -8, tilt: -2},
	]);
	if (f > 22 && f < 48) p.mouth = f % 24 < 12 ? 'chew' : 'smile';
	const c = cam(f, {x: -560, y: -620, z: 1950, yaw: 11, pitch: 3, focus: 1950, dof: 1}, {x: -150, y: -560, z: 1500, yaw: -2, pitch: 2, focus: 1500, dof: 1}, 0, 52, 'out');
	return (
		<Stage3D cam={c} ground={CAFE_POLYS}>
			<CafeRoom f={f}>
				<Patrons f={f} />
				<Prop x={-60} z={-60}>
					<Chair x={0} y={0} s={1.1} />
				</Prop>
				<Actor look={GASTON} z={0} light={LIGHT} p={p} holdR={f < 22 ? <Croissant x={0} y={-30} s={0.9} r={30} /> : undefined} />
				<HeroTable f={f} />
				<Dust f={f} />
				<Prop x={-1500} z={1150} w={900} h={1300} s={1}>
					<Palm x={0} y={0} s={1.2} dark />
				</Prop>
			</CafeRoom>
		</Stage3D>
	);
};

const S2: ShotFC = ({f}) => {
	const p = pose(f, [
		{f: 0, x: -60, y: 110, s: 1.12, aR: 70, bR: 80, eyes: 'wide', mouth: 'grin', lookX: 1, lookY: -0.6, tilt: 8},
		{f: 18, aR: 110, bR: 40, e: 'back'},
		{f: 30, mouth: 'open'},
	]);
	const c = cam(f, {x: 330, y: -420, z: 1150, yaw: 10, pitch: -2, focus: 890, dof: 2}, {x: 300, y: -800, z: 1250, yaw: 4, pitch: 10, focus: 990, dof: 2}, 0, 46, 'io');
	return (
		<Stage3D cam={c} ground={CAFE_POLYS}>
			<CafeRoom f={f}>
				<Patrons f={f} />
				<Prop x={-60} z={-60}>
					<Chair x={0} y={0} s={1.1} />
				</Prop>
				<Actor look={GASTON} z={0} light={LIGHT} p={p} />
				<HeroTable f={f} eaten={f > 26 ? 1 : 0} />
				<Card x={300} y={-700} z={300} vb={[-200, -300, 400, 600]} anchor={[0.5, 0.5]} billboard noDof>
					<Sparkle x={0} y={-150} t={(f - 4) / 18} size={46} />
					<Sparkle x={110} y={60} t={(f - 12) / 18} size={34} />
				</Card>
			</CafeRoom>
		</Stage3D>
	);
};

const S3: ShotFC = ({f}) => {
	const W1 = W(1, 4) - L[1];
	const D = W(1, 7) - L[1];
	const g0 = pose(f, [
		{f: 0, x: 0, y: 110, s: 1.12, eyes: 'half', mouth: 'smug', brow: -6, aR: 20, bR: 30},
		{f: 8, y: 40, sq: -0.04, aL: 150, bL: 30, eyes: 'happy', mouth: 'smile', e: 'back'},
		{f: 16, aL: 10, bL: 10},
	]);
	const wk = f > W1 ? walk(f - W1, 1, 1.3) : {};
	const gx = f > W1 ? ramp(f, W1, W1 + 44, 0, 1300, 'in') : 0;
	const gp = f > W1 ? {...g0, ...wk, x: gx, y: wk.bob ?? 0, bob: 0, mouth: 'whistle' as const, eyes: 'closed' as const, sq: 0} : g0;
	const henri = pose(f, [
		{f: 0, x: -170, y: 0, s: 1.1, turn: 0.8, aR: 60, bR: 80, eyes: 'open', mouth: 'smile', lookX: 1},
		{f: D - 6, eyes: 'open', mouth: 'flat', lookX: 1},
		{f: D, eyes: 'shock', mouth: 'gasp', brow: -14, browY: -16, sq: -0.08, tilt: -6, aR: 120, bR: 30, e: 'snap'},
		{f: D + 8, sq: 0, tilt: 4, e: 'back'},
	]);
	// rack focus from Gaston to Henri on the double take
	const rf = ease((f - D + 6) / 10, 'io');
	const base = cam(f, {x: -60, y: -620, z: 2300, yaw: 6, pitch: 3, dof: 1.2}, {x: 160, y: -600, z: 2200, yaw: -2, pitch: 3, dof: 1.2}, 0, 66, 'io');
	const c = {...base, focus: 2300 - rf * 1150};
	return (
		<Stage3D cam={c} ground={CAFE_POLYS}>
			<CafeRoom f={f}>
				<Patrons f={f} />
				{f <= W1 && (
					<Prop x={-60} z={-60}>
						<Chair x={0} y={0} s={1.1} />
					</Prop>
				)}
				<Actor look={GASTON} z={0} light={LIGHT} p={gp} />
				<HeroTable f={f} eaten={1} />
				<Actor look={HENRI} z={1000} light={LIGHT} p={henri} holdR={<Bill r={-10} />} />
				{f > D && f < D + 14 && (
					<Card x={-170} y={-700} z={1000} vb={[-300, -200, 600, 400]} anchor={[0.5, 0.5]} billboard noDof>
						<SpeedLines y={0} x={0} f={f} dir={-1} n={5} len={90} spread={300} />
					</Card>
				)}
			</CafeRoom>
		</Stage3D>
	);
};

const S4: ShotFC = ({f}) => {
	const burst = W(2, 4) - L[2] - 4;
	const gx = ramp(f, 0, 86, 800, 1350, 'lin');
	const gw = walk(f, 1, 1);
	const gp = pose(f, [{f: 0, eyes: 'closed', mouth: 'whistle', brow: -4}]);
	const hx = f < burst ? 380 : ramp(f, burst, burst + 60, 380, 900, 'io');
	const hr = f >= burst ? walk(f, 1, 1.15, 1) : {};
	const hp = pose(f, [
		{f: 0, eyes: 'squint', mouth: 'grin', brow: 18},
		{f: burst + 40, eyes: 'squint', mouth: 'open', brow: 22},
	]);
	const base = cam(f, {x: 0, y: -560, z: 1850, yaw: 7, pitch: 2, focus: 1850, dof: 0.8}, {x: 0, y: -540, z: 1800, yaw: 2, pitch: 2, focus: 1800, dof: 0.8}, 0, 80, 'io');
	const c = {...base, x: 0.5 * (gx + Math.min(hx, gx - 200)) + 40};
	return (
		<Stage3D cam={c} bg="linear-gradient(#8fc3e8, #f8e0b8 70%, #ffd3a1)" ground={STREET_POLYS}>
			<StreetSet f={f} pigeons={f > burst + 22 ? (f - burst - 22) / 26 : 0}>
				<Actor look={GASTON} z={0} light={LIGHT} p={{...gp, ...gw, x: gx, y: gw.bob ?? 0, bob: 0, s: 1}} />
				{f >= burst - 2 && (
					<>
						<Actor look={HENRI} z={60} light={LIGHT} p={{...hp, ...hr, x: hx, y: (hr.bob ?? 0) * 1.2, bob: 0, s: 1.04, aR: 160, bR: 10} as Pose} holdR={<Bill r={20} />} />
						<Card x={hx - 60} y={-300} z={60} vb={[-300, -200, 600, 400]} anchor={[0.5, 0.5]} billboard noDof>
							<SpeedLines y={0} x={0} f={f} dir={1} n={5} len={180} spread={360} />
						</Card>
					</>
				)}
			</StreetSet>
		</Stage3D>
	);
};

const S5: ShotFC = ({f}) => {
	const B = W(3, 3) - L[3];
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
	const c = cam(f, {x: 1250, y: -300, z: 1900, yaw: -8, pitch: -6, focus: 1900, dof: 0.8}, {x: 1260, y: -420, z: 1450, yaw: 4, pitch: -8, focus: 1450, dof: 0.8}, 0, 60, 'io');
	return (
		<Stage3D cam={c} bg="linear-gradient(#8fc3e8, #f8e0b8 70%, #ffd3a1)" ground={STREET_POLYS}>
			<StreetSet f={f + 90} pigeons={2} lamps={[2300]}>
				{f < 14 && (
					<Card x={940} y={0} z={60} vb={[-150, -100, 300, 120]} billboard noDof>
						{[0, 1, 2].map((i) => <circle key={i} cx={20 - i * 40} cy={-30} r={30 + i * 10 - f} fill="#e6ddd0" opacity={0.8} />)}
					</Card>
				)}
				<Actor look={HENRI} z={60} light={LIGHT} p={h} holdR={<Bill r={-10} />} />
				<Actor look={GASTON} z={0} light={LIGHT} p={g} holdR={f > B - 2 ? <Key_ s={1.4} /> : undefined} holdL={<Deed />} />
				<Card x={1500} y={-950} z={20} vb={[-200, -200, 400, 400]} anchor={[0.5, 0.5]} billboard noDof>
					<Sparkle x={-30} y={-50} t={(f - B - 4) / 16} size={60} />
					<Sparkle x={60} y={50} t={(f - B - 10) / 16} size={40} />
				</Card>
			</StreetSet>
		</Stage3D>
	);
};

const S6: ShotFC = ({f}) => {
	const h = pose(f, [
		{f: 0, x: 1010, y: 0, s: 1.04, eyes: 'wide', mouth: 'o', brow: -10, browY: -14, aR: 60, bR: 70},
		{f: 12, eyes: 'shock', mouth: 'wobble', sweat: 0.2},
		{f: 40, sweat: 1, tilt: -3, aR: 10, bR: 10},
		{f: 52, eyes: 'half', mouth: 'flat', brow: 10, browY: 0},
	]);
	const tw = f > 14 && f % 6 < 2 ? 4 : 0;
	const c = cam(f, {x: 1010, y: -480, z: 1000, yaw: -6, pitch: 0, focus: 940, dof: 2.5}, {x: 1010, y: -490, z: 860, yaw: 2, pitch: 0, roll: 0, focus: 800, dof: 2.5}, 0, 62, 'io');
	const billY = f > 40 ? (f - 40) * 14 : 0;
	return (
		<Stage3D cam={{...c, roll: tw ? 0.5 : 0}} bg="linear-gradient(#8fc3e8, #f8e0b8 70%, #ffd3a1)" ground={STREET_POLYS}>
			<StreetSet f={f + 160} pigeons={2} lamps={[]}>
				<Actor look={HENRI} z={60} light={LIGHT} p={{...h, browY: h.browY - tw}} holdR={f < 40 ? <Bill r={-10} /> : undefined} />
				{f >= 40 && (
					<Card x={1120 + Math.sin(f / 3) * 30} y={-260 + billY} z={120} vb={[-100, -200, 200, 260]} anchor={[0.5, 0.5]} billboard rz={Math.sin(f / 4) * 30} noDof>
						<Bill />
					</Card>
				)}
			</StreetSet>
		</Stage3D>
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
		const q = (f + tl / 2) / tl;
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

export const Cafe25: React.FC = () => {
	useSettle(4);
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
			<svg width={0} height={0} style={{position: 'absolute'}}>
				<Defs />
				<defs>
					<linearGradient id="aoz" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stopColor="#150a10" stopOpacity={0.55} />
						<stop offset="100%" stopColor="#150a10" stopOpacity={0} />
					</linearGradient>
					<linearGradient id="aox" x1="0" y1="0" x2="1" y2="0">
						<stop offset="0%" stopColor="#150a10" stopOpacity={0.5} />
						<stop offset="100%" stopColor="#150a10" stopOpacity={0} />
					</linearGradient>
					<linearGradient id="aox2" x1="1" y1="0" x2="0" y2="0">
						<stop offset="0%" stopColor="#150a10" stopOpacity={0.5} />
						<stop offset="100%" stopColor="#150a10" stopOpacity={0} />
					</linearGradient>
					<linearGradient id="awnShade" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stopColor="#000" stopOpacity={0.25} />
						<stop offset="100%" stopColor="#fff" stopOpacity={0.12} />
					</linearGradient>
				</defs>
			</svg>
			{SHOTS.map((s, i) => {
				const next = SHOTS[i + 1];
				const start = Math.max(0, s.at - TLEN[s.tr] / 2);
				const end = next ? next.at + TLEN[next.tr] / 2 : CAFE25_FRAMES;
				return (
					<Sequence key={i} from={start} durationInFrames={end - start} layout="none">
						<Sequence from={-start} layout="none">
							<ShotLayer i={i} />
						</Sequence>
					</Sequence>
				);
			})}
			<Grade warm={0.12} vig={0.5} />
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
void onTwos;
