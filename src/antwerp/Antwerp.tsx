// "The Heist of the Century Was Solved by a Sandwich" — Antwerp 2003, 2.5D toon style.
import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {CaptionsFor} from '../lebron/common';
import {Actor, Float, Prop, rnd} from '../toon/Actors';
import {Cam3, lerpCam, quadXZ, Stage3D, useSettle} from '../toon/Stage3D';
import {ease, Ease, Grade, INK, Key as PoseKey, Look, Pose, pose, ramp, Sparkle, SpeedLines, walk} from '../toon/Toon';
import {DETECTIVE, ELS, GENIUS, JAN, KEYS, LEO, LOCAL, MONSTER, SPEEDY, WALKERS, WARDEN} from './cast';
import {BigText, Diamond, Dog, Envelope, Flies, Hairspray, Key, Label, Sandwich, TapeRoll, TrashBag, VHSTape} from './props';
import {
	AwDefs, BoardWall, CarFront, CarFrontFG, Cell, cellPolys, Closet, closetPolys, Corridor, corridorPolys, CrossSection, CZ0, Forest, forestPolys,
	Highway, highwayPolys, Lobby, lobbyPolys, Office, officePolys, Snow, Street, streetPolys, Vault, vaultPolys, VZ0,
} from './sets';
import timing from './timing.json';

const T = timing as {duration: number; lines: {text: string; s: number; e: number; words: {w: string; s: number; e: number}[]}[]};
const sec = (s: number) => Math.round(s * 30);
export const ANTWERP_FRAMES = sec(T.duration + 0.7);
const L = T.lines.map((l) => sec(l.s));
const W = (l: number, w: number) => sec(T.lines[l].words[Math.min(w, T.lines[l].words.length - 1)].s);
const cut = (f: number) => Math.max(0, f - 2);
const cam = (f: number, a: Cam3, b: Cam3, f0: number, f1: number, e: Ease = 'io') => lerpCam(a, b, ease((f - f0) / (f1 - f0), e));
const NIGHT_BG = 'linear-gradient(#060b18, #0d1830 55%, #1a2438)';
const DAY_FOREST_BG = 'linear-gradient(#b9c8c6, #e4e6da 60%, #efe8d4)';
const STREET_BG = 'linear-gradient(#8ea2b6, #c9d3dc 60%, #dfe3e6)';
const LIGHT = 0.55;
type ShotFC = React.FC<{f: number}>;
const P = (f: number, keys: PoseKey[], base: Partial<Pose> = {}) => pose(f, keys, base);

// ------------------------------------------------------------------ small held props
const Box: React.FC = () => (
	<g transform="translate(0 -110)">
		<rect x={-130} y={-120} width={260} height={170} fill="#c9985a" stroke={INK} strokeWidth={7} />
		<path d="M-130,-120 L-90,-160 L170,-160 L130,-120Z" fill="#b8844a" stroke={INK} strokeWidth={6} />
		<rect x={-40} y={-200} width={80} height={60} fill="#3a3d44" stroke={INK} strokeWidth={5} />
		<rect x={30} y={-230} width={60} height={110} fill="#2f6e4a" stroke={INK} strokeWidth={5} transform="rotate(14 60 -175)" />
		<line x1={-130} y1={-60} x2={130} y2={-60} stroke="#a87a3a" strokeWidth={10} />
	</g>
);
const Loupe: React.FC = () => (
	<g transform="translate(0 -40)">
		<rect x={-12} y={-10} width={24} height={60} rx={8} fill="#2a2a30" stroke={INK} strokeWidth={4} />
		<circle cx={0} cy={-36} r={34} fill="rgba(200,230,255,0.5)" stroke="#c9a24a" strokeWidth={9} />
	</g>
);
const Coffee: React.FC = () => (
	<g transform="translate(0 -30)">
		<path d="M-30,-60 L30,-60 L24,10 L-24,10Z" fill="#f2efe6" stroke={INK} strokeWidth={5} />
		<rect x={-32} y={-72} width={64} height={14} rx={4} fill="#5a3a20" stroke={INK} strokeWidth={4} />
		<rect x={-26} y={-34} width={52} height={20} fill="#b8343c" />
	</g>
);
const Umbrella: React.FC = () => (
	<g transform="translate(0 -10)">
		<line x1={0} y1={0} x2={0} y2={-420} stroke={INK} strokeWidth={10} />
		<path d="M-260,-400 Q0,-640 260,-400 Q195,-440 130,-400 Q65,-440 0,-400 Q-65,-440 -130,-400 Q-195,-440 -260,-400Z" fill="#2f5a8a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
	</g>
);
const PenCam: React.FC<{f: number}> = ({f}) => (
	<g transform="translate(-30 -268)">
		<rect x={-8} y={-50} width={16} height={60} rx={6} fill="#1a1a1a" stroke={INK} strokeWidth={3} />
		<circle cx={0} cy={-40} r={6} fill="#ff3a3a" opacity={Math.floor(f / 8) % 2 ? 1 : 0.2} />
	</g>
);
const Tray: React.FC = () => (
	<g transform="translate(0 -250)">
		<rect x={-200} y={-30} width={400} height={40} rx={8} fill="#9aa0a8" stroke={INK} strokeWidth={6} />
		<g transform="translate(-60 -30) scale(0.55)">
			<Sandwich />
		</g>
		<path d="M90,-30 L150,-30 L144,-90 L96,-90Z" fill="#e8e4dc" stroke={INK} strokeWidth={5} />
	</g>
);
const Beam: React.FC<{x: number; y: number; z: number; r?: number; op?: number}> = ({x, y, z, r = 220, op = 0.8}) => (
	<Float x={x} y={y} z={z} w={r * 2} h={r * 2}>
		<circle r={r} fill="url(#glowW)" opacity={op} />
	</Float>
);

// ------------------------------------------------------------------ shots
/** 1 — L0: sandwich on the forest floor in torchlight. */
const S1: ShotFC = ({f}) => {
	const tx = ramp(f, 0, 40, -450, 0, 'out');
	const c = cam(f, {x: 60, y: -330, z: 980, pitch: -12}, {x: 0, y: -300, z: 820, pitch: -14}, 0, 120, 'io');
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
				<Sandwich glint={ramp(f, 96, 110, 0, 1)} />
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

/** 2 — L1: Antwerp 2003, crane down the gables to the Diamond Centre. */
const S2: ShotFC = ({f}) => {
	const c = cam(f, {x: -1300, y: -2700, z: 3600, pitch: 6}, {x: -1000, y: -900, z: 3300, pitch: 0}, 0, 50, 'io');
	return (
		<>
			<Stage3D cam={c} bg={STREET_BG} ground={streetPolys()}>
				<Street f={f} van={ramp(f, 0, 50, 0.4, 1, 'out')} />
				{WALKERS.map((lk, i) => {
					const wk = walk(f + i * 7, i % 2 ? -1 : 1, 0.9);
					return <Actor key={i} look={lk} z={-260 + i * 90} light={LIGHT} p={{...P(f, [{f: 0}]), ...wk, x: -1900 + i * 900 + (i % 2 ? -1 : 1) * f * 9, y: wk.bob ?? 0, bob: 0, eyes: 'open', mouth: 'smile'} as Pose} />;
				})}
			</Stage3D>
			<Snow f={f} />
		</>
	);
};

/** 3 — L2: slice-open cross-section, tilt down to the vault at −2. */
const S3: ShotFC = ({f}) => {
	const lab = W(2, 12) - L[2];
	const c = cam(f, {x: 0, y: -2300, z: 3500}, {x: 0, y: 1700, z: 2900}, 0, 110, 'io');
	return (
		<Stage3D cam={c} bg={STREET_BG}>
			<CrossSection f={f} label={ramp(f, lab - 10, lab, 0, 1)} />
			{f > lab - 6 && (
				<Float x={560} y={1220} z={200} w={700} h={260} s={ramp(f, lab - 6, lab + 4, 0.3, 1, 'back')}>
					<Label t="VAULT −2" w={560} />
				</Float>
			)}
		</Stage3D>
	);
};

/** 4 — L3: ten layers of security — dolly down the corridor, numbered tags pop. */
const S4: ShotFC = ({f}) => {
	const c = cam(f, {x: 0, y: -820, z: 2700, pitch: 2}, {x: 0, y: -860, z: 1300, pitch: 2}, 0, 52, 'out');
	return (
		<Stage3D cam={c} bg="#000" ground={corridorPolys(0)}>
			<Corridor f={f} tags={ramp(f, 4, 44, 0, 1, 'lin')} />
		</Stage3D>
	);
};
const sensorCam = (x: number, y: number, f: number, n: number): Cam3 => cam(f, {x: x - 60, y: y + 20, z: CZ0 + 820}, {x: x + 40, y: y, z: CZ0 + 680}, 0, n, 'io');
/** 5 — L4 heat sensor. */
const S5: ShotFC = ({f}) => (
	<Stage3D cam={sensorCam(-760, -1400, f, 28)} bg="#000" ground={corridorPolys(0)}>
		<Corridor f={f} heat={f % 16 < 12 ? 1 : 0.6} />
	</Stage3D>
);
/** 6 — L5 light sensor. */
const S6: ShotFC = ({f}) => (
	<Stage3D cam={sensorCam(760, -1450, f, 30)} bg="#000" ground={corridorPolys(0)}>
		<Corridor f={f} />
	</Stage3D>
);
/** 7 — L6 magnetic alarm. */
const S7: ShotFC = ({f}) => (
	<Stage3D cam={sensorCam(560, -760, f, 38)} bg="#000" ground={corridorPolys(0)}>
		<Corridor f={f} field={ramp(f, 2, 14, 0, 1)} />
	</Stage3D>
);
/** 8 — L7 the 3-ton door: low angle, dial spins, slice open. */
const S8: ShotFC = ({f}) => {
	const sl = W(7, 8) - L[7];
	const c = cam(f, {x: -260, y: -260, z: CZ0 + 1900, pitch: 8}, {x: 120, y: -560, z: CZ0 + 1500, pitch: 2}, 0, 120, 'io');
	return (
		<Stage3D cam={c} bg="#000" ground={corridorPolys(0)}>
			<Corridor f={f} dial={f * 5} sliced={ramp(f, sl - 8, sl + 10, 0, 1, 'out')} />
			{f > sl && (
				<Float x={0} y={-1400} z={CZ0 + 200} w={1100} h={260} s={ramp(f, sl, sl + 10, 0.3, 1, 'back')}>
					<Label t="100,000,000 COMBOS" w={1000} />
				</Float>
			)}
		</Stage3D>
	);
};

/** 9 — L8: Leo walks to the Diamond Centre and turns on his name. */
const S9: ShotFC = ({f}) => {
	const turn = W(8, 1) - L[8];
	const wk = f < turn ? walk(f, 1, 1) : {};
	const p = P(f, [
		{f: 0, eyes: 'open', mouth: 'smile', lookX: 1},
		{f: turn, turn: -0.2, eyes: 'half', mouth: 'smug', brow: -8, aR: 30, bR: 120, tilt: -4, e: 'back'},
		{f: turn + 30, eyes: 'half', mouth: 'smug', aR: 160, bR: 20, tilt: 4},
		{f: turn + 50, aR: 20, bR: 20, eyes: 'happy', mouth: 'grin'},
	]);
	const x = f < turn ? ramp(f, 0, turn, -1700, -900, 'lin') : -900;
	const c = cam(f, {x: -1450, y: -520, z: 1650, yaw: 4}, {x: -900, y: -520, z: 1350, yaw: -2}, 0, 80, 'io');
	return (
		<>
			<Stage3D cam={c} bg={STREET_BG} ground={streetPolys()}>
				<Street f={f + 60} />
				<Actor look={LEO} z={0} light={LIGHT} p={{...p, ...wk, x, y: (wk as Partial<Pose>).bob ?? 0, bob: 0} as Pose} />
			</Stage3D>
			<Snow f={f + 60} />
		</>
	);
};

/** 10 — L9: "He moved in." Box through the turnstile, badge beep. */
const S10: ShotFC = ({f}) => {
	const wk = walk(f, 1, 1.1);
	const x = ramp(f, 0, 34, -700, 80, 'lin');
	const p = P(f, [{f: 0, aL: 40, bL: 70, aR: 40, bR: 70, eyes: 'happy', mouth: 'smile'}]);
	const c = cam(f, {x: -300, y: -620, z: 1900, yaw: 3}, {x: 0, y: -600, z: 1750, yaw: -2}, 0, 34);
	return (
		<Stage3D cam={c} bg="#000" ground={lobbyPolys('#e8f2ff')}>
			<Lobby f={f} light={f > 14 ? '#4ae08a' : '#ff4a3a'} />
			<Actor look={LEO} z={-80} light={LIGHT} p={{...p, ...wk, aL: 40, bL: 70, aR: 40, bR: 70, x, y: wk.bob ?? 0, bob: 0} as Pose} front={<Box />} />
		</Stage3D>
	);
};

/** 11 — L10: the rented office; nameplate, loupe on a diamond. */
const S11: ShotFC = ({f}) => {
	const p = P(f, [
		{f: 0, x: -150, y: -60, s: 1, eyes: 'open', mouth: 'smile', aR: 110, bR: 70, lookX: 0.4, lookY: 0.6, tilt: 6},
		{f: 30, eyes: 'wide', mouth: 'o', tilt: 10, lookY: 1},
		{f: 50, eyes: 'happy', mouth: 'grin', tilt: -4},
	]);
	const c = cam(f, {x: -500, y: -650, z: 1500, yaw: 10}, {x: -150, y: -620, z: 1200, yaw: 2}, 0, 64, 'io');
	return (
		<Stage3D cam={c} bg="#000" ground={officePolys()}>
			<Office f={f} />
			<Actor look={LEO} z={-450} light={0.5} p={p} holdR={<Loupe />} />
		</Stage3D>
	);
};

/** 12 — L11: two years of smiling at the guards (three passes). */
const S12: ShotFC = ({f}) => {
	const b1 = W(11, 2) - L[11], b2 = W(11, 7) - L[11];
	const seg = f < b1 ? 0 : f < b2 ? 1 : 2;
	const f0 = seg === 0 ? 0 : seg === 1 ? b1 : b2;
	const g = f - f0;
	const wk = walk(g, 1, 1);
	const x = ramp(g, 0, 50, -300, 500, 'lin');
	const win = ['#e8f2ff', '#8fa0b2', '#f0b070'][seg];
	const p = P(g, [
		{f: 0, eyes: 'happy', mouth: 'grin', turn: -0.6, aL: 150, bL: 20},
		{f: 10, aL: 120, bL: 30},
		{f: 20, aL: 150, bL: 20},
	]);
	const hold = [<Coffee key="c" />, <Umbrella key="u" />, <Coffee key="c2" />][seg];
	const guard = (lk: Look, x0: number, k: number) => (
		<Actor look={lk} z={-560} light={LIGHT} p={P(g, [{f: 0, x: x0, eyes: 'open', mouth: 'smile', turn: 0.5}, {f: 12 + k * 4, eyes: 'happy', mouth: 'grin', aR: 150, bR: 20}, {f: 30, aR: 20}])} />
	);
	const c = [
		{x: -300, y: -650, z: 2000, yaw: -6},
		{x: 100, y: -600, z: 2100, yaw: 6},
		{x: -100, y: -700, z: 1900, yaw: 0},
	][seg];
	return (
		<Stage3D cam={{...c, x: c.x + g * 3}} bg="#000" ground={lobbyPolys(win)}>
			<Lobby f={f} />
			{guard(JAN, -1380, 0)}
			{guard(ELS, 60, 1)}
			<Actor look={{...LEO, hat: seg === 2 ? {kind: 'fedora', color: '#3a3a40'} : undefined}} z={350} light={LIGHT} p={{...p, ...wk, aL: 150, bL: 20, x, y: wk.bob ?? 0, bob: 0} as Pose} holdR={hold} />
		</Stage3D>
	);
};

/** 13 — L12: secretly filmed the vault (pen camera, then REC POV). */
const S13: ShotFC = ({f}) => {
	const pov = W(12, 2) - L[12];
	if (f >= pov) {
		const c = cam(f, {x: -100, y: -820, z: CZ0 + 2200, roll: -2}, {x: 60, y: -780, z: CZ0 + 1700, roll: 1}, pov, pov + 40, 'io');
		return (
			<>
				<Stage3D cam={{...c, x: c.x + Math.sin(f / 4) * 10}} bg="#000" ground={corridorPolys(0)}>
					<Corridor f={f} />
				</Stage3D>
				<RecOverlay f={f} />
			</>
		);
	}
	const wk = walk(f, -1, 0.9);
	const c = cam(f, {x: 300, y: -560, z: 900, yaw: -4}, {x: 200, y: -560, z: 800}, 0, pov);
	return (
		<Stage3D cam={{...c, focus: 900, dof: 1}} bg="#000" ground={corridorPolys(0)}>
			<Corridor f={f} />
			<Actor look={LEO} z={-100} light={LIGHT} p={{...P(f, [{f: 0, eyes: 'side', lookX: -1, mouth: 'smug', brow: -6}]), ...wk, x: ramp(f, 0, pov, 500, 100, 'lin'), y: wk.bob ?? 0, bob: 0} as Pose} front={<PenCam f={f} />} />
		</Stage3D>
	);
};
const RecOverlay: React.FC<{f: number}> = ({f}) => (
	<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
		<rect width={1080} height={1920} fill="#0a1a10" opacity={0.25} />
		{[
			[80, 300, 1, 1],
			[1000, 300, -1, 1],
			[80, 1620, 1, -1],
			[1000, 1620, -1, -1],
		].map(([x, y, sx, sy], i) => (
			<path key={i} d={`M${x},${y + sy * 90} L${x},${y} L${x + sx * 90},${y}`} stroke="#fff" strokeWidth={10} fill="none" />
		))}
		<circle cx={150} cy={390} r={22} fill="#ff2a2a" opacity={Math.floor(f / 8) % 2 ? 1 : 0.15} />
		<text x={190} y={404} fontFamily='"Inter", sans-serif' fontWeight={800} fontSize={44} fill="#fff">
			REC
		</text>
		<text x={1000} y={1580} textAnchor="end" fontFamily='"Inter", sans-serif' fontWeight={700} fontSize={36} fill="#fff">
			{`02:14:${String(10 + Math.floor(f / 30)).padStart(2, '0')}`}
		</text>
		{Array.from({length: 10}, (_, i) => <line key={i} x1={0} y1={(i * 211 + f * 13) % 1920} x2={1080} y2={(i * 211 + f * 13) % 1920} stroke="#fff" strokeWidth={2} opacity={0.08} />)}
	</svg>
);

/** 14 — L13: one Saturday night, the crew goes down (dark, headlamps). */
const CREW: [Look, number, number][] = [
	[GENIUS, -360, 0.96],
	[MONSTER, 120, 1.08],
	[KEYS, 480, 0.9],
	[SPEEDY, -760, 0.94],
];
const S14: ShotFC = ({f}) => {
	const c = cam(f, {x: 0, y: -380, z: 2300, pitch: -4}, {x: 0, y: -420, z: 2000, pitch: -3}, 0, 66);
	return (
		<Stage3D cam={c} bg="#000" ground={[...corridorPolys(1), ...CREW.map(([, x], i) => ({pts: quadXZ(x - 260, x + 260, -400 + ramp(f, 0, 66, -400, 300) + i * 40, 200 + ramp(f, 0, 66, -400, 300) + i * 40), fill: '#fff3c8', op: 0.18}))]}>
			<Corridor f={f} dark={1} />
			{CREW.map(([lk, x, s], i) => {
				const wk = walk(f + i * 5, 1, 0.8);
				const z = ramp(f, 0, 66, -700, 0) + i * 40;
				return (
					<React.Fragment key={i}>
						<Actor look={lk} z={z} light={0.3} rim="#9ad0ff" dim={0.35} p={{...P(f, [{f: 0, eyes: i === 3 ? 'wide' : 'half', mouth: i === 3 ? 'wobble' : 'flat', brow: 12, sweat: i === 3 ? 1 : 0}]), ...wk, lL: wk.lL! * 0.5, lR: wk.lR! * 0.5, turn: 0, lean: 0, x, s, y: wk.bob ?? 0, bob: 0} as Pose} />
						{lk.headlamp && <Beam x={x} y={-600 * s} z={z + 30} r={170} op={0.45} />}
					</React.Fragment>
				);
			})}
		</Stage3D>
	);
};

/** 15–17 — L14 hairspray, L15 tape, L16 aluminium plate. */
const S15: ShotFC = ({f}) => {
	const fog = ramp(f, 6, 30, 0, 1);
	return (
		<Stage3D cam={sensorCam(-760, -1400, f, 40)} bg="#000" ground={corridorPolys(1)}>
			<Corridor f={f} dark={0.6} heat={1 - ramp(f, 18, 30, 0, 1)} heatFog={fog} />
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
};
const S16: ShotFC = ({f}) => (
	<Stage3D cam={sensorCam(760, -1450, f, 36)} bg="#000" ground={corridorPolys(1)}>
		<Corridor f={f} dark={0.6} light={1 - ramp(f, 14, 22, 0, 1)} taped={ramp(f, 4, 20, 0, 1, 'out')} />
		<Float x={980 - ramp(f, 0, 20, 0, 160)} y={-1420} z={CZ0 + 160} w={300} h={300}>
			<TapeRoll s={1.2} />
		</Float>
		<Beam x={760} y={-1400} z={CZ0 + 300} r={260} op={0.4} />
	</Stage3D>
);
const S17: ShotFC = ({f}) => (
	<Stage3D cam={sensorCam(560, -760, f, 60)} bg="#000" ground={corridorPolys(1)}>
		<Corridor f={f} dark={0.6} field={1 - ramp(f, 34, 50, 0, 1)} plate={ramp(f, 8, 40, 0, 1, 'io')} />
		<Beam x={560} y={-760} z={CZ0 + 300} r={300} op={0.45} />
	</Stage3D>
);

/** 18 — L17: "And the key to the door?" Keyhole, the crew looks at each other. */
const S18: ShotFC = ({f}) => {
	const c = cam(f, {x: 250, y: -700, z: CZ0 + 1500}, {x: 250, y: -720, z: CZ0 + 1300}, 0, 30);
	return (
		<Stage3D cam={{...c, focus: CZ0 + 1300 - (CZ0 + 150), dof: 0.8}} bg="#000" ground={corridorPolys(1)}>
			<Corridor f={f} dark={0.55} heat={0} light={0} taped={1} plate={1} />
			<Actor look={GENIUS} z={CZ0 + 480} light={0.3} dim={0.25} rim="#9ad0ff" p={P(f, [{f: 0, x: -20, eyes: 'side', lookX: 1, mouth: 'flat', turn: 0.6}, {f: 14, eyes: 'wide', mouth: 'o'}])} />
			<Actor look={KEYS} z={CZ0 + 520} light={0.3} dim={0.25} rim="#9ad0ff" p={P(f, [{f: 0, x: 520, eyes: 'side', lookX: -1, mouth: 'flat', turn: -0.6, s: 0.95}, {f: 16, eyes: 'happy', mouth: 'smug'}])} />
			<Beam x={250} y={-760} z={CZ0 + 300} r={240} op={0.5} />
		</Stage3D>
	);
};

/** 19 — L18: the key was in a closet next door. */
const S19: ShotFC = ({f}) => {
	const op = W(18, 5) - L[18];
	const c = cam(f, {x: 0, y: -700, z: 1700}, {x: 120, y: -640, z: 1300}, 0, 66);
	return (
		<Stage3D cam={c} bg="#000" ground={closetPolys()}>
			<Closet f={f} open={ramp(f, op - 4, op + 8, 0, 1, 'back')} keyGlint={ramp(f, op + 8, op + 16, 0, 1)} />
			<Actor look={KEYS} z={250} light={0.4} p={P(f, [{f: 0, x: 380, eyes: 'half', mouth: 'smug', turn: -0.6, aR: 40, bR: 60}, {f: op + 6, eyes: 'happy', mouth: 'grin', aR: 120, bR: 40, e: 'back'}])} holdR={<Key s={0.6} />} />
		</Stage3D>
	);
};

/** 20 — L19: Monday — 123 boxes empty. Guard's shock, crane back. */
const S20: ShotFC = ({f}) => {
	const c = cam(f, {x: 0, y: -700, z: 1000}, {x: 0, y: -1100, z: 2300, pitch: 6}, 0, 90, 'io');
	return (
		<Stage3D cam={c} bg="#000" ground={vaultPolys(1)}>
			<Vault f={f} opened={1} />
			<Actor look={JAN} z={-300} light={LIGHT} p={P(f, [{f: 0, x: 0, eyes: 'open', mouth: 'flat'}, {f: 8, eyes: 'shock', mouth: 'gasp', aL: 150, bL: 30, aR: 150, bR: 30, sq: -0.06, brow: -14, browY: -14, e: 'back'}, {f: 30, sq: 0, tilt: 6}])} />
		</Stage3D>
	);
};

/** 21 — L20: an estimated hundred million dollars. */
const S21: ShotFC = ({f}) => {
	const c = cam(f, {x: 0, y: -900, z: 2200}, {x: 0, y: -900, z: 1700}, 0, 70);
	return (
		<Stage3D cam={c} bg="#000" ground={vaultPolys(1)}>
			<Vault f={f} opened={1} />
			{Array.from({length: 18}, (_, i) => {
				const t = ((f + i * 11) % 50) / 50;
				return (
					<Float key={i} x={(rnd(i) - 0.5) * 1400} y={-1700 + t * 1700} z={-300 + rnd(i + 4) * 600} w={200} h={200} rz={t * 300 + i * 20}>
						<Diamond s={0.7} tw={i % 3 === 0 ? 1 : 0} />
					</Float>
				);
			})}
			<Float x={0} y={-1250} z={-200} w={1300} h={300} s={ramp(f, 0, 10, 0.3, 1, 'back')}>
				<BigText t="$100,000,000" size={120} />
			</Float>
		</Stage3D>
	);
};

/** 22 — L21: Gone. Empty box close-up, a single paper drifts. */
const S22: ShotFC = ({f}) => {
	const c = cam(f, {x: -380, y: -1000, z: VZ0 + 900}, {x: -380, y: -1000, z: VZ0 + 760}, 0, 30);
	return (
		<Stage3D cam={c} bg="#000" ground={vaultPolys(1)}>
			<Vault f={f} opened={1} />
			<Float x={-300 + Math.sin(f / 5) * 60} y={-1100 + f * 6} z={VZ0 + 300} w={260} h={260} rz={Math.sin(f / 6) * 40}>
				<Envelope s={0.6} />
			</Float>
		</Stage3D>
	);
};

/** 23 — L22: the perfect crime — car on the night highway. */
const S23: ShotFC = ({f}) => {
	const c = cam(f, {x: 700, y: -500, z: 2500, yaw: -6}, {x: 300, y: -700, z: 2200, yaw: 2}, 0, 50);
	return (
		<Stage3D cam={c} bg={NIGHT_BG} ground={highwayPolys(f)}>
			<Highway f={f} carX={400 + Math.sin(f / 20) * 30} />
		</Stage3D>
	);
};

/** 24 — L23: except one of them panicked (Speedy at the wheel). */
const S24: ShotFC = ({f}) => {
	const sh = Math.sin(f * 1.7) * 6;
	const c = cam(f, {x: -330, y: -560, z: 1700}, {x: -330, y: -560, z: 1350}, 0, 48);
	return (
		<Stage3D cam={{...c, x: c.x + sh, roll: Math.sin(f / 5) * 0.8}} bg="#000">
			<CarFront f={f} />
			<Actor look={SPEEDY} z={0} light={0.4} rim="#4aff9a" shadow={false} p={P(f, [{f: 0, x: -330, y: 60, eyes: 'wide', mouth: 'wobble', aL: 40, bL: 80, aR: 40, bR: 80, sweat: 0.4, brow: -12}, {f: 20, eyes: 'shock', sweat: 1, tilt: 6, lookX: 1}, {f: 34, tilt: -6, lookX: -1}])} />
			<Actor look={MONSTER} z={-40} light={0.4} rim="#4aff9a" shadow={false} p={P(f, [{f: 0, x: 380, y: 70, s: 1.05, eyes: 'closed', mouth: 'o', tilt: 14}])} />
			<CarFrontFG f={f} />
		</Stage3D>
	);
};

/** 25 — L24: he dumps the trash bags in the forest. */
const S25: ShotFC = ({f}) => {
	const th = 26;
	const p = P(f, [
		{f: 0, x: -200, eyes: 'wide', mouth: 'wobble', aR: 30, bR: 40, sweat: 1, lookX: -1},
		{f: th - 6, aR: -30, bR: 20, lean: -8, sq: 0.04},
		{f: th, aR: 160, bR: 10, lean: 10, sq: -0.04, e: 'snap'},
		{f: th + 10, eyes: 'shock', turn: 0.8, lean: 0},
	]);
	const run = f > th + 14 ? walk(f, 1, 1.3, 1) : {};
	const x = f > th + 14 ? ramp(f, th + 14, th + 60, -200, 1200, 'in') : -200;
	const by = ramp(f, th, th + 18, 0, 1);
	const c = cam(f, {x: 100, y: -560, z: 2000}, {x: 200, y: -520, z: 1800}, 0, 80);
	return (
		<Stage3D cam={{...c, focus: 1900, dof: 0.6}} bg={NIGHT_BG} ground={forestPolys(true, [x + 300, 300])}>
			<Forest night f={f} />
			<Actor look={SPEEDY} z={0} light={0.4} rim="#9ad0ff" p={{...p, ...run, x, y: (run as Partial<Pose>).bob ?? 0, bob: 0} as Pose} holdR={f < th ? <g transform="translate(0 40) scale(0.5)"><TrashBag /></g> : undefined} />
			{f >= th && (
				<Prop x={-200 - by * 420} y={-Math.sin(by * Math.PI) * 500} z={-200 - by * 300} w={500} h={400} rz={by * 200}>
					<TrashBag seed={1} />
				</Prop>
			)}
			<Prop x={-760} z={-560} w={500} h={400}>
				<TrashBag torn seed={2} />
			</Prop>
			<Beam x={x + 300} y={-500} z={600} r={300} op={0.6} />
		</Stage3D>
	);
};

/** 26 — L25: a local man (and his dog) finds it. */
const S26: ShotFC = ({f}) => {
	const stop = 26;
	const wk = f < stop ? walk(f, 1, 0.9) : {};
	const x = f < stop ? ramp(f, 0, stop, -1100, -450, 'lin') : -450;
	const p = P(f, [{f: 0, eyes: 'open', mouth: 'smile', turn: 0.6}, {f: stop, eyes: 'wide', mouth: 'o', lean: 18, brow: -10, lookY: 1, e: 'back'}]);
	const c = cam(f, {x: -300, y: -520, z: 2300, yaw: 4}, {x: -100, y: -500, z: 2000, yaw: -2}, 0, 40);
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
			<Actor look={LOCAL} z={0} light={-0.5} p={{...p, ...wk, x, y: (wk as Partial<Pose>).bob ?? 0, bob: 0} as Pose} />
		</Stage3D>
	);
};

/** 27–29 — L26–28: the evidence on a tarp: tapes, envelopes, the sandwich. */
const tarp = (o = 0) => [{pts: quadXZ(-900, 1100, -500, 400), fill: '#2f6ea8'}, {pts: quadXZ(-900, 1100, -500, -470), fill: '#245a8a'}, ...forestPolys(false)].slice(o);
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
const tarpPolys = () => [...forestPolys(false), {pts: quadXZ(-900, 1100, -500, 400), fill: '#2f6ea8'}, ...Array.from({length: 8}, (_, i) => ({pts: quadXZ(-900, 1100, -500 + i * 115, -495 + i * 115), fill: '#245a8a'}))];
void tarp;
const S27: ShotFC = ({f}) => (
	<Stage3D cam={tarpCam(-640, -440, f, 24)} bg={DAY_FOREST_BG} ground={tarpPolys()}>
		<EvidenceTarp f={f} />
	</Stage3D>
);
const S28: ShotFC = ({f}) => (
	<Stage3D cam={tarpCam(-20, 200, f, 36)} bg={DAY_FOREST_BG} ground={tarpPolys()}>
		<EvidenceTarp f={f} />
	</Stage3D>
);
const S29: ShotFC = ({f}) => {
	const sw = W(28, 3) - L[28];
	const c = cam(f, {x: 650, y: -380, z: 1250, pitch: -16}, {x: 650, y: -300, z: 900, pitch: -16}, 0, sw + 6, 'io');
	return (
		<Stage3D cam={c} bg={DAY_FOREST_BG} ground={tarpPolys()}>
			<EvidenceTarp f={f} glint={ramp(f, sw, sw + 6, 0, 1)} />
		</Stage3D>
	);
};

/** 30 — L29: the DNA led straight to Notarbartolo. */
const S30: ShotFC = ({f}) => {
	const m = W(29, 5) - L[29];
	const c = cam(f, {x: -300, y: -1250, z: 1600}, {x: -200, y: -1200, z: 1100}, 0, 66);
	return (
		<Stage3D cam={{...c, focus: c.z + 800, dof: 0.8}} bg="#000">
			<BoardWall f={f} match={ramp(f, m, m + 8, 0, 1, 'back')} string={ramp(f, 4, 30, 0, 1)} leo={LEO} />
			<Actor look={DETECTIVE} z={0} light={0.5} shadow={false} p={P(f, [{f: 0, x: -520, y: -380, turn: 0.7, eyes: 'side', lookX: -1, mouth: 'flat', aL: 30, bL: 40}, {f: m - 4, aR: 110, bR: 10, eyes: 'half', mouth: 'smug', brow: -8, e: 'back'}])} />
		</Stage3D>
	);
};

/** 31 — L30: ten years in prison. Bars slam in. */
const S31: ShotFC = ({f}) => {
	const c = cam(f, {x: 0, y: -700, z: 2400}, {x: 0, y: -680, z: 2200}, 0, 44);
	return (
		<Stage3D cam={{...c, x: c.x + (f > 8 && f < 16 ? Math.sin(f * 3) * 12 : 0)}} bg="#000" ground={cellPolys()}>
			<Cell f={f} bars={ramp(f, 0, 8, 0, 1, 'in')} />
			<Actor look={LEO} z={-350} light={0.6} p={P(f, [{f: 0, x: -420, y: 150, eyes: 'half', mouth: 'frown', brow: 10, browY: 6, tilt: 8, aL: 20, aR: 20}, {f: 10, eyes: 'closed', mouth: 'wobble', sq: 0.05}, {f: 24, eyes: 'half', mouth: 'frown', sq: 0}])} />
		</Stage3D>
	);
};

/** 32 — L31: the diamonds were never found — one glints in the dark forest. */
const S32: ShotFC = ({f}) => {
	const c = cam(f, {x: 0, y: -260, z: 1100, pitch: -14}, {x: 0, y: -220, z: 820, pitch: -14}, 0, 54);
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

/** 33 — L32: "...and all it cost him was lunch." Tray with a sandwich. */
const S33: ShotFC = ({f}) => {
	const lunch = W(32, 11) - L[32];
	const p = P(f, [
		{f: 0, x: -200, y: 150, eyes: 'half', mouth: 'flat', brow: 6, aR: 40, bR: 80, aL: 40, bL: 80, lookY: 1},
		{f: 40, eyes: 'open', mouth: 'flat', lookY: 1},
		{f: lunch - 4, eyes: 'wide', mouth: 'o', brow: -12, browY: -12, sq: -0.05, e: 'back'},
		{f: lunch + 20, eyes: 'closed', mouth: 'wobble', sq: 0, tilt: -8, brow: 14},
	]);
	const c = cam(f, {x: -100, y: -760, z: 1900}, {x: -160, y: -720, z: 1250}, 0, lunch + 10, 'io');
	return (
		<Stage3D cam={c} bg="#000" ground={cellPolys()}>
			<Cell f={f} bars={0} />
			<Actor look={LEO} z={-200} light={0.6} p={p} front={<Tray />} />
			{f > lunch + 2 && (
				<Float x={-200} y={-1120} z={-150} w={300} h={300}>
					<Sparkle x={0} y={0} t={(f - lunch - 2) / 16} size={50} />
				</Float>
			)}
		</Stage3D>
	);
};

// ------------------------------------------------------------------ edit
type Tr = 'cut' | 'whip' | 'zoom' | 'dip' | 'flash';
const TLEN: Record<Tr, number> = {cut: 0, whip: 8, zoom: 6, dip: 10, flash: 6};
const SHOTS: {at: number; C: ShotFC; tr: Tr}[] = [
	{at: 0, C: S1, tr: 'cut'},
	{at: cut(L[1]), C: S2, tr: 'dip'},
	{at: cut(L[2]), C: S3, tr: 'cut'},
	{at: cut(L[3]), C: S4, tr: 'zoom'},
	{at: cut(L[4]), C: S5, tr: 'cut'},
	{at: cut(L[5]), C: S6, tr: 'whip'},
	{at: cut(L[6]), C: S7, tr: 'whip'},
	{at: cut(L[7]), C: S8, tr: 'cut'},
	{at: cut(L[8]), C: S9, tr: 'flash'},
	{at: cut(L[9]), C: S10, tr: 'cut'},
	{at: cut(L[10]), C: S11, tr: 'whip'},
	{at: cut(L[11]), C: S12, tr: 'cut'},
	{at: cut(L[12]), C: S13, tr: 'cut'},
	{at: cut(L[13]), C: S14, tr: 'dip'},
	{at: cut(L[14]), C: S15, tr: 'cut'},
	{at: cut(L[15]), C: S16, tr: 'whip'},
	{at: cut(L[16]), C: S17, tr: 'whip'},
	{at: cut(L[17]), C: S18, tr: 'cut'},
	{at: cut(L[18]), C: S19, tr: 'cut'},
	{at: cut(L[19]), C: S20, tr: 'flash'},
	{at: cut(L[20]), C: S21, tr: 'cut'},
	{at: cut(L[21]), C: S22, tr: 'cut'},
	{at: cut(L[22]), C: S23, tr: 'dip'},
	{at: cut(L[23]), C: S24, tr: 'cut'},
	{at: cut(L[24]), C: S25, tr: 'cut'},
	{at: cut(L[25]), C: S26, tr: 'dip'},
	{at: cut(L[26]), C: S27, tr: 'cut'},
	{at: cut(L[27]), C: S28, tr: 'whip'},
	{at: cut(L[28]), C: S29, tr: 'cut'},
	{at: cut(L[29]), C: S30, tr: 'flash'},
	{at: cut(L[30]), C: S31, tr: 'cut'},
	{at: cut(L[31]), C: S32, tr: 'dip'},
	{at: cut(L[32]), C: S33, tr: 'cut'},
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
		if (s.tr === 'zoom') style = {transform: `scale(${1.25 - 0.25 * q})`, opacity: q, filter: `blur(${(1 - q) * 14}px)`};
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
		<AbsoluteFill style={{...style, background: s.tr === 'dip' ? undefined : undefined}}>
			<C f={f} />
			{over}
		</AbsoluteFill>
	);
};

const CUES: {at: number; src: string; v: number; len?: number}[] = [
	{at: 0, src: 'night_forest', v: 0.35, len: L[1]},
	{at: 0, src: 'flies', v: 0.3, len: L[1]},
	{at: 4, src: 'click', v: 0.4},
	{at: cut(L[1]), src: 'street', v: 0.25, len: L[2] - L[1]},
	{at: cut(L[2]), src: 'whoosh', v: 0.3},
	{at: W(2, 12), src: 'ding', v: 0.3},
	...[3, 4, 5, 6].map((l) => ({at: cut(L[l]), src: 'beep', v: 0.25})),
	{at: cut(L[7]), src: 'vaultdoor', v: 0.45},
	{at: W(7, 8) - 6, src: 'shutter', v: 0.35},
	{at: cut(L[8]), src: 'whoosh', v: 0.3},
	{at: L[8] + 20, src: 'street', v: 0.2, len: 60},
	{at: cut(L[9]) + 14, src: 'beep', v: 0.35},
	{at: cut(L[10]) + 30, src: 'ding', v: 0.25},
	{at: cut(L[12]) + 10, src: 'beep', v: 0.2},
	{at: cut(L[13]), src: 'step', v: 0.4},
	{at: cut(L[13]) + 14, src: 'step', v: 0.35},
	{at: cut(L[13]) + 28, src: 'step', v: 0.35},
	{at: cut(L[14]) + 8, src: 'spray', v: 0.5},
	{at: cut(L[15]) + 4, src: 'tape', v: 0.5},
	{at: cut(L[16]) + 8, src: 'slide', v: 0.4},
	{at: cut(L[18]) + W(18, 5) - L[18] - 4, src: 'creak', v: 0.45},
	{at: cut(L[18]) + W(18, 5) - L[18] + 10, src: 'keys', v: 0.45},
	{at: cut(L[19]) + 6, src: 'notice', v: 0.4},
	{at: cut(L[20]), src: 'coins', v: 0.45},
	{at: cut(L[22]), src: 'engine', v: 0.35, len: L[24] - L[22]},
	{at: cut(L[23]), src: 'wipers', v: 0.35, len: L[24] - L[23]},
	{at: cut(L[24]), src: 'night_forest', v: 0.3, len: L[25] - L[24]},
	{at: cut(L[24]) + 26, src: 'rustle', v: 0.5},
	{at: cut(L[25]), src: 'birds', v: 0.3, len: L[29] - L[25]},
	{at: cut(L[25]) + 30, src: 'bark', v: 0.45},
	{at: W(28, 3), src: 'sting', v: 0.5},
	{at: W(29, 5), src: 'stamp', v: 0.5},
	{at: cut(L[30]) + 6, src: 'slam', v: 0.55},
	{at: cut(L[31]), src: 'night_forest', v: 0.25, len: L[32] - L[31]},
	{at: cut(L[31]) + 10, src: 'chime', v: 0.25},
	{at: W(32, 11), src: 'sadtrombone', v: 0.35},
];

export const Antwerp: React.FC = () => {
	useSettle(4);
	const [h] = React.useState(() => delayRender('fonts'));
	React.useEffect(() => {
		const fonts = [new FontFace('Lilita One', `url(${staticFile('fonts/LilitaOne-Regular.ttf')})`), new FontFace('Limelight', `url(${staticFile('fonts/Limelight-Regular.ttf')})`)];
		Promise.all(fonts.map((x) => x.load())).then((fs) => {
			fs.forEach((x) => document.fonts.add(x));
			continueRender(h);
		});
	}, [h]);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AwDefs />
			{SHOTS.map((s, i) => {
				const next = SHOTS[i + 1];
				const start = Math.max(0, s.at - TLEN[s.tr] / 2);
				const end = next ? next.at + TLEN[next.tr] / 2 : ANTWERP_FRAMES;
				return (
					<Sequence key={i} from={start} durationInFrames={end - start} layout="none">
						<Sequence from={-start} layout="none">
							<ShotLayer i={i} />
						</Sequence>
					</Sequence>
				);
			})}
			<Grade warm={0.08} vig={0.55} />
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
void SpeedLines;
void ELS;
void WARDEN;
