// Baker Street — "toon 3D" experiment: a real 3D world drawn in our flat inked style, with the 2D illustrated
// characters as paper cut-outs inside it (lit by the same lights, casting real shadows).
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CaptionsFor} from '../lebron/common';
import {ease, Ease, Grade} from '../toon/Toon';
import {rnd} from '../toon/Actors';
import {useRealFonts} from '../real/RealScene';
import {Look, Pose} from '../real/Person';
import {rpose, RKey} from '../real/anim';
import {CamKey, PaperActor, svgTexture, ToonCam, useSvgTextures} from '../toon3d/kit';
import {Radio} from '../bakerst/BakerSt';
import {Flat, FlatTex, RadioSet, RD} from './flat';
import timing from '../bakerst/timing.json';

const T = timing as {duration: number; lines: {text: string; s: number; e: number; words: {w: string; s: number; e: number}[]}[]};
const sec = (s: number) => Math.round(s * 30);
const W = (l: number, w: number) => sec(T.lines[l].words[w].s);
export const BAKER3D_FRAMES = W(2, 0) + 4;
const ez = (f: number, f0: number, f1: number, e: Ease = 'io') => ease((f - f0) / (f1 - f0), e);
const P = (f: number, keys: RKey[]) => rpose(f, keys);
const COND = '"Oswald", sans-serif';
type FC = React.FC<{f: number; tex: FlatTex}>;

const ROBERT: Look = {skin: '#eec39e', hair: '#5a3a22', hairStyle: 'short', eye: '#3a5a7a', jaw: 0.95, beard: 'mustache', phones: '#2a2a30',
	top: 'sweater', topC: '#8a5a2a', shirt: '#d8c7a0', pants: '#4a3a2a', shoes: '#2a1a14', build: 0.95};
const ROBERT_POS: [number, number, number] = [-0.3, -0.32, -1.62];

// ------------------------------------------------------------------ SVG textures (same drawing language as the 2D work)
const TEXDEFS = {
	wall: () =>
		svgTexture('wall', (
			<g>
				<rect width={256} height={256} fill="#6a7a5a" />
				<rect x={0} width={128} height={256} fill="#73845f" />
				{[64, 192].map((x) => [64, 192].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={14} fill="#c9a24a" opacity={0.45} />))}
				<line x1={128} y1={0} x2={128} y2={256} stroke="#5e6e50" strokeWidth={3} />
			</g>
		), 256, 256, undefined, [1, 1]),
	floor: () =>
		svgTexture('floor', (
			<g>
				{[0, 1, 2, 3].map((i) => <rect key={i} x={0} y={i * 64} width={256} height={64} fill={['#6a4a30', '#5e4229', '#71502f', '#644529'][i]} stroke="#3a2614" strokeWidth={4} />)}
				{[0, 1, 2, 3].map((i) => <line key={i} x1={(i * 97) % 256} y1={i * 64} x2={(i * 97) % 256} y2={i * 64 + 64} stroke="#3a2614" strokeWidth={4} />)}
				{[0, 1, 2, 3].map((i) => <path key={i} d={`M10,${i * 64 + 30} q60,${i % 2 ? 8 : -8} 120,0 t120,0`} stroke="#4e3420" strokeWidth={2} fill="none" />)}
			</g>
		), 256, 256, undefined, [1, 1]),
	brick: () =>
		svgTexture('brick', (
			<g>
				<rect width={256} height={256} fill="#5e2a20" />
				{Array.from({length: 8}, (_, r) => Array.from({length: 3}, (_, c) => <rect key={`${r}${c}`} x={-40 + c * 120 + (r % 2) * 60} y={r * 32 + 2} width={114} height={28} rx={3} fill={['#7a3a2a', '#86402e', '#6e3426'][(r + c) % 3]} />))}
			</g>
		), 256, 256, undefined, [1, 1]),
	radio: () => svgTexture('radio', <Radio f={40} />, 600, 330, '-300 -330 600 330'),
	city: () =>
		svgTexture('city', (
			<g>
				<rect width={1000} height={600} fill="#16224a" />
				<circle cx={760} cy={120} r={40} fill="#f2ecd6" />
				<circle cx={760} cy={120} r={110} fill="#f2ecd6" opacity={0.12} />
				{Array.from({length: 40}, (_, i) => <circle key={i} cx={rnd(i) * 1000} cy={rnd(i + 3) * 280} r={2 + rnd(i) * 2} fill="#fff" opacity={0.7} />)}
				<g transform="translate(300 600)">
					<rect x={-22} y={-470} width={44} height={470} fill="#1a2440" />
					{[0, 1, 2].map((k) => <rect key={k} x={-40} y={-440 + k * 40} width={80} height={22} fill="#24305a" />)}
					<rect x={-4} y={-540} width={8} height={70} fill="#1a2440" />
					<circle cx={0} cy={-544} r={6} fill="#ff4a3a" />
				</g>
				{Array.from({length: 14}, (_, i) => (
					<g key={i}>
						<rect x={i * 75 - 10} y={600 - 150 - rnd(i) * 160} width={78} height={320} fill={i % 2 ? '#1a2238' : '#1e2840'} />
						{Array.from({length: 6}, (_, k) => <rect key={k} x={i * 75 + 4 + (k % 2) * 30} y={600 - 130 - rnd(i) * 160 + Math.floor(k / 2) * 40} width={16} height={22} fill={rnd(i * 9 + k) > 0.5 ? '#ffcf7a' : '#2a3452'} />)}
					</g>
				))}
			</g>
		), 1000, 600),
	qsl: () =>
		svgTexture('qsl', (
			<g>
				<rect width={300} height={200} fill="#f2ead6" />
				<rect x={10} y={10} width={280} height={180} fill="none" stroke="#b8343c" strokeWidth={6} />
				<text x={150} y={110} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={70} fill="#b8343c">
					G3ABC
				</text>
				<text x={150} y={160} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={26} fill="#2f5a8a">
					LONDON · QSL
				</text>
			</g>
		), 300, 200),
	clock: () =>
		svgTexture('clock', (
			<g>
				<circle cx={128} cy={128} r={128} fill="#f2efe6" />
				{Array.from({length: 12}, (_, i) => <rect key={i} x={124} y={10} width={8} height={i % 3 ? 16 : 28} fill="#17110f" transform={`rotate(${i * 30} 128 128)`} />)}
			</g>
		), 256, 256),
	facadeWin: () =>
		svgTexture('facadeWin', (
			<g>
				<rect width={140} height={160} fill="#1a2440" />
				<rect x={68} width={6} height={160} fill="#efe9dc" />
				<rect y={78} width={140} height={6} fill="#efe9dc" />
				<path d="M0,0 L40,0 Q30,80 0,160Z" fill="#3a2a4a" />
			</g>
		), 140, 160),
	facadeLit: () =>
		svgTexture('facadeLit', (
			<g>
				<rect width={140} height={160} fill="#ffcf85" />
				<rect x={68} width={6} height={160} fill="#efe9dc" />
				<rect y={78} width={140} height={6} fill="#efe9dc" />
				<path d="M0,0 L36,0 Q26,80 0,160Z M140,0 L104,0 Q114,80 140,160Z" fill="#c9562a" />
				<circle cx={95} cy={110} r={16} fill="#a8643a" opacity={0.6} />
			</g>
		), 140, 160),
};

const Lights: React.FC<{outside: number}> = ({outside}) => (
	<>
		<hemisphereLight args={['#8a96c8', '#3a2a20', 1.15]} />
		<ambientLight intensity={0.25} color="#8a90b8" />
		{/* moonlight through the back window (and onto the facade when we are outside) */}
		<directionalLight position={[-3, 7, -9]} intensity={0.55} color="#aab8ff" />
		{outside > 0 && <directionalLight position={[5, 9, 14]} intensity={0.9 * outside} color="#aab8e8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} shadow-bias={-0.0006} />}
	</>
);

// ------------------------------------------------------------------ shots
const lerpK = (a: CamKey, b: CamKey, u: number): CamKey => ({p: a.p.map((v, i) => v + (b.p[i] - v) * u) as CamKey['p'], t: a.t.map((v, i) => v + (b.t[i] - v) * u) as CamKey['t'], fov: (a.fov ?? 40) + ((b.fov ?? 40) - (a.fov ?? 40)) * u});
const robertPose = (f: number, live = false): Pose =>
	P(f, live
		? [{f: 0, turn: -0.25, eyes: 'half', mouth: 'closed', lookX: -1, lean: 3}, {f: 4, eyes: 'wide', mouth: 'o', browUp: 1, lookX: -1, lean: 6, e: 'back'}]
		: [{f: 0, turn: -0.45, eyes: 'half', mouth: 'closed', lookX: -1, lookY: 0.5, lean: 4, tilt: -3}, {f: 90, tilt: 3, lean: 8}]);

/** 1 — street → through the lit window → Robert at his radio. */
const ShotWindow: FC = ({f, tex}) => {
	const A: CamKey = {p: [0.4, 1.75, 10.5], t: [0, 1.55, 0], fov: 38};
	const B: CamKey = {p: [-0.6, 1.65, 1.85], t: [-0.62, 1.05, -1.6], fov: 40};
	const C: CamKey = {p: [-0.6, 1.62, 1.6], t: [-0.62, 1.05, -1.6], fov: 40};
	const k = f < 100 ? lerpK(A, B, ez(f, 0, 100, 'lin')) : lerpK(B, C, ez(f, 100, 130, 'out'));
	const outside = k.p[2] > RD + 0.3 ? 1 : 0;
	return (
		<>
			<ToonCam a={k} />
			<Lights outside={outside} />
			<Flat f={f} tex={tex} outside={k.p[2] > RD - 0.2} />
			<PaperActor look={ROBERT} p={robertPose(f)} f={f} pos={ROBERT_POS} h={1.75} light={-0.5} rim="#ffcf8a" />
		</>
	);
};
/** 2 — the radio, close: real knobs stand off the panel, the needle moves, then it locks on and rings fly out. */
const ShotRadio: FC = ({f, tex}) => {
	// radio front centre in world space (desk at [-0.4,0,-1.1], radio at local [-0.55,0.785,0.05] rotated 0.45)
	const ry = 0.45, cx = -0.95 + Math.sin(ry) * 0.15, cz = -1.05 + Math.cos(ry) * 0.15, cy = 0.95;
	const at = (ang: number, d: number, dy = 0): CamKey['p'] => [cx + Math.sin(ry + ang) * d, cy + dy, cz + Math.cos(ry + ang) * d];
	const u = ez(f, 0, 64, 'io');
	const k: CamKey = {p: at(0.35 - 0.55 * u, 1.0 - 0.15 * u, 0.1), t: [cx, cy - 0.04, cz], fov: 40};
	const lockAt = W(0, 15) - W(0, 13);
	const lock = ez(f, lockAt - 4, lockAt + 6);
	return (
		<>
			<ToonCam a={k} />
			<Lights outside={0} />
			<Flat f={f} tex={tex} outside={false} needle={-0.05 + 0.1 * ((f * 0.02) % 1) * (1 - lock) + 0.03 * lock} rings={lock > 0.5 ? 1 : 0} />
			<PaperActor look={ROBERT} p={robertPose(f + 120)} f={f} pos={ROBERT_POS} h={1.75} light={-0.5} rim="#ffcf8a" />
		</>
	);
};
/** 3 — "Live." Robert's face. */
const ShotLive: FC = ({f, tex}) => {
	const k = lerpK({p: [-0.22, 1.36, -0.55], t: [-0.3, 1.32, -1.62], fov: 40}, {p: [-0.24, 1.35, -0.7], t: [-0.3, 1.32, -1.62], fov: 40}, ez(f, 0, 20, 'out'));
	return (
		<>
			<ToonCam a={k} />
			<Lights outside={0} />
			<Flat f={f + 180} tex={tex} outside={false} />
			<PaperActor look={ROBERT} p={robertPose(f, true)} f={f} pos={ROBERT_POS} h={1.75} light={-0.5} rim="#ffcf8a" />
		</>
	);
};

// ------------------------------------------------------------------ edit
const cut = (f: number) => Math.max(0, f - 2);
const SHOTS: {at: number; C: FC}[] = [
	{at: 0, C: ShotWindow},
	{at: cut(W(0, 13)), C: ShotRadio},
	{at: cut(W(1, 0)), C: ShotLive},
];
const Shot: React.FC<{i: number; tex: FlatTex}> = ({i, tex}) => {
	const g = useCurrentFrame();
	const C = SHOTS[i].C;
	return (
		<AbsoluteFill>
			<ThreeCanvas width={1080} height={1920} shadows flat dpr={1} gl={{antialias: true}}>
				<C f={g - SHOTS[i].at} tex={tex} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};
export const BakerSt3D: React.FC = () => {
	useRealFonts();
	const tex = useSvgTextures(TEXDEFS);
	if (!tex) return null;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{SHOTS.map((s, i) => {
				const end = SHOTS[i + 1]?.at ?? BAKER3D_FRAMES;
				return (
					<Sequence key={i} from={s.at} durationInFrames={end - s.at} layout="none">
						<Sequence from={-s.at} layout="none">
							<Shot i={i} tex={tex as FlatTex} />
						</Sequence>
					</Sequence>
				);
			})}
			<Grade warm={0.05} vig={0.55} tint="#ffb070" />
			<CaptionsFor timing={T} />
			<Audio src={staticFile('vo/bakerst.wav')} />
			<Sequence from={0} durationInFrames={cut(W(0, 13))}>
				<Audio src={staticFile('sfx/rain.wav')} volume={0.35} />
			</Sequence>
			<Sequence from={cut(W(0, 13))}>
				<Audio src={staticFile('sfx/radio.wav')} volume={0.45} />
			</Sequence>
			<Sequence from={cut(W(1, 0))}>
				<Audio src={staticFile('sfx/notice.wav')} volume={0.35} />
			</Sequence>
		</AbsoluteFill>
	);
};
