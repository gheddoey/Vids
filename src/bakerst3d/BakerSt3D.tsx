// Baker Street robbery (1971) — toon-3D film: a real 3D world in our flat inked style, with the illustrated
// characters as paper cut-outs inside it (lit by the scene, casting real shadows).
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CaptionsFor} from '../lebron/common';
import {ease, Ease, Grade} from '../toon/Toon';
import {useRealFonts} from '../real/RealScene';
import {Look, OUTL, Pose} from '../real/Person';
import {rpose, RKey, rwalk} from '../real/anim';
import {CamKey, glow, PaperActor, TBox, TCyl, ToonCam, useSvgTextures, V3} from '../toon3d/kit';
import {Bucket, Pick, WalkieTalkie} from '../bakerst/BakerSt';
import {Flat, FlatTex, RD} from './flat';
import {Block, BlockTex, CashBundle, Jewel, TUN, VaultState} from './block';
import {PlaceTex, PoliceStation, Rooftop} from './places';
import {AllTex, TEXDEFS} from './textures';
import timing from '../bakerst/timing.json';

const T = timing as {duration: number; lines: {text: string; s: number; e: number; words: {w: string; s: number; e: number}[]}[]};
const sec = (s: number) => Math.round(s * 30);
export const BAKER3D_FRAMES = sec(T.duration + 0.7);
const W = (l: number, w: number) => sec(T.lines[l].words[w].s);
const ez = (f: number, f0: number, f1: number, e: Ease = 'io') => ease((f - f0) / (f1 - f0), e);
const rp = (f: number, f0: number, f1: number, a: number, b: number, e: Ease = 'io') => a + (b - a) * ez(f, f0, f1, e);
const P = (f: number, keys: RKey[]) => rpose(f, keys);
type FC = React.FC<{f: number; tex: AllTex}>;
const lerpK = (a: CamKey, b: CamKey, u: number): CamKey => ({p: a.p.map((v, i) => v + (b.p[i] - v) * u) as V3, t: a.t.map((v, i) => v + (b.t[i] - v) * u) as V3, fov: (a.fov ?? 40) + ((b.fov ?? 40) - (a.fov ?? 40)) * u});
const mv = (f: number, a: CamKey, b: CamKey, f0: number, f1: number, e: Ease = 'io') => <ToonCam a={lerpK(a, b, ez(f, f0, f1, e))} />;
const flatTex = (t: AllTex) => t as unknown as FlatTex;
const blockTex = (t: AllTex, day = false) => ({...t, city: day ? t.cityDay : t.city}) as unknown as BlockTex;
const placeTex = (t: AllTex) => t as unknown as PlaceTex;

// ------------------------------------------------------------------ cast (heights in metres)
const ROBERT: Look = {skin: '#eec39e', hair: '#5a3a22', hairStyle: 'short', eye: '#3a5a7a', jaw: 0.95, beard: 'mustache', phones: '#2a2a30', top: 'sweater', topC: '#8a5a2a', shirt: '#d8c7a0', pants: '#4a3a2a', shoes: '#2a1a14', build: 0.95};
const LOOKOUT: Look = {skin: '#dcae88', hair: '#3a2a20', hairStyle: 'short', eye: '#4a4a3a', stubble: 0.5, hat: 'flatcap', hatColor: '#4a4036', scarf: '#7a2a2a', top: 'coat', topC: '#3a3a30', shirt: '#2a2a2a', pants: '#2a2a2a', shoes: '#141414', gloves: '#2a2a2a'};
const DIG1: Look = {skin: '#d8a482', hair: '#2a2018', hairStyle: 'cropped', eye: '#3a2a1a', stubble: 0.7, hat: 'beanie', hatColor: '#3a4a3a', top: 'sweater', topC: '#4a4a40', shirt: '#4a4a40', pants: '#3a3428', shoes: '#2a1e14', build: 1.1};
const DIG2: Look = {skin: '#e6bc98', hair: '#8a6a3a', hairStyle: 'curly', eye: '#4a6a3a', stubble: 0.4, headlamp: true, top: 'sweater', topC: '#5a3a2a', shirt: '#5a3a2a', pants: '#3a3428', shoes: '#2a1e14', build: 0.95};
const BOSS: Look = {skin: '#e2b48e', hair: '#1e1a18', hairStyle: 'slick', eye: '#2a2a2a', beard: 'mustache', top: 'coat', topC: '#2a2a32', shirt: '#d8d8d0', tie: '#5a1a1a', pants: '#22222a', shoes: '#111', build: 1.05, gloves: '#1a1a1a'};
const SARGE: Look = {skin: '#e0b090', hair: '#6a5a4a', hairStyle: 'cropped', eye: '#3a4a5a', beard: 'walrus', hat: 'peaked', hatColor: '#1e2a44', badge: true, top: 'uniform', topC: '#1e2a44', shirt: '#dfe3ea', tie: '#111', pants: '#1a2238', shoes: '#111', build: 1.1, belly: 0.4, age: 0.6};
const PC1: Look = {skin: '#eec8a6', hair: '#3a2a1a', hairStyle: 'cropped', eye: '#3a5a7a', hat: 'bobby', hatColor: '#1a2440', top: 'uniform', topC: '#1e2a44', shirt: '#dfe3ea', tie: '#111', pants: '#1a2238', shoes: '#111', badge: true};
const PC2: Look = {...PC1, skin: '#c9946e', eye: '#2a2a1a', beard: 'mustache', hair: '#1a1410', build: 1.05};
const MANAGER: Look = {skin: '#f0caa8', hair: '#b8b2a8', hairStyle: 'bald', eye: '#3a4a6a', glasses: '#2a2a2a', top: 'suit', topC: '#3a3a46', shirt: '#f2f0ea', tie: '#7a2030', bowtie: true, pants: '#2a2a34', shoes: '#111', stripes: true, age: 0.7};
const HOLMES: Look = {skin: '#eac4a2', hair: '#2a2018', hairStyle: 'slick', eye: '#3a4a5a', jaw: 1.1, chin: 1.1, nose: 1.3, hat: 'deerstalker', hatColor: '#8a7a5a', top: 'coat', topC: '#7a6a4a', shirt: '#efe9dc', tie: '#2a2a2a', pants: '#3a342a', shoes: '#2a1a14'};
const ROBERT_POS: V3 = [-0.3, -0.32, -1.62];
const UNDER = -2.2; // basement floor

const Handset: React.FC = () => (
	<g transform="translate(0 20) rotate(170)">
		<path d="M-30,-40 Q-50,40 -30,110 L-10,110 Q-24,40 -10,-40Z" fill="#1a1a1e" stroke={OUTL} strokeWidth={4} />
		<rect x={-44} y={-70} width={44} height={38} rx={12} fill="#1a1a1e" stroke={OUTL} strokeWidth={4} />
		<rect x={-44} y={104} width={44} height={38} rx={12} fill="#1a1a1e" stroke={OUTL} strokeWidth={4} />
	</g>
);
const Torch: React.FC = () => (
	<g transform="translate(0 30) rotate(170)">
		<rect x={-14} y={-10} width={28} height={90} rx={6} fill="#2a2a30" stroke={OUTL} strokeWidth={4} />
		<rect x={-20} y={-30} width={40} height={26} rx={6} fill="#c9c4b4" stroke={OUTL} strokeWidth={4} />
	</g>
);
const Pipe: React.FC = () => (
	<g transform="translate(0 10) rotate(160)">
		<path d="M0,0 L0,60 Q0,90 30,90 L40,90 L40,60" stroke="#5a3a24" strokeWidth={10} fill="none" />
		<rect x={30} y={50} width={24} height={44} rx={6} fill="#5a3a24" stroke={OUTL} strokeWidth={3} />
	</g>
);
const Watch: React.FC = () => <circle cx={0} cy={-12} r={12} fill="#e8e4d8" stroke={OUTL} strokeWidth={4} />;

// ------------------------------------------------------------------ lights per place
const FlatLights: React.FC<{outside: number}> = ({outside}) => (
	<>
		<hemisphereLight args={['#8a96c8', '#3a2a20', 1.15]} />
		<ambientLight intensity={0.25} color="#8a90b8" />
		<directionalLight position={[-3, 7, -9]} intensity={0.55} color="#aab8ff" />
		{outside > 0 && <directionalLight position={[5, 9, 14]} intensity={0.9} color="#aab8e8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} shadow-bias={-0.0006} />}
	</>
);
const BlockLights: React.FC<{day?: boolean}> = ({day}) => (
	<>
		<hemisphereLight args={day ? ['#d8e4f4', '#6a5a4a', 1.5] : ['#5a6aa8', '#2a1a10', 0.9]} />
		<ambientLight intensity={day ? 0.35 : 0.2} />
		<directionalLight position={day ? [8, 14, 12] : [-6, 12, 10]} intensity={day ? 1.6 : 0.6} color={day ? '#fff0d8' : '#aab8ff'} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-camera-far={60} shadow-bias={-0.0006} />
	</>
);
const NightLights: React.FC = () => (
	<>
		<hemisphereLight args={['#6a7ab8', '#2a1a10', 1.0]} />
		<ambientLight intensity={0.2} />
		<directionalLight position={[-6, 10, 8]} intensity={0.8} color="#b8c4ff" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} shadow-bias={-0.0006} />
	</>
);
const RoomLights: React.FC = () => (
	<>
		<hemisphereLight args={['#e8ecf4', '#5a4a3a', 1.2]} />
		<ambientLight intensity={0.3} />
	</>
);

// ------------------------------------------------------------------ Robert's flat
const robertListen = (f: number): Pose => P(f, [{f: 0, turn: -0.45, eyes: 'half', mouth: 'closed', lookX: -1, lookY: 0.5, lean: 4, tilt: -3}, {f: 90, tilt: 3, lean: 8}]);
const Robert: React.FC<{f: number; p: Pose; holdR?: React.ReactNode}> = ({f, p, holdR}) => <PaperActor look={ROBERT} p={p} f={f} pos={ROBERT_POS} h={1.75} light={-0.5} rim="#ffcf8a" holdR={holdR} />;
const FLAT_A: CamKey = {p: [0.4, 1.75, 10.5], t: [0, 1.55, 0], fov: 38};
const FLAT_B: CamKey = {p: [-0.6, 1.65, 1.85], t: [-0.62, 1.05, -1.6], fov: 40};
const FLAT_C: CamKey = {p: [-0.6, 1.62, 1.6], t: [-0.62, 1.05, -1.6], fov: 40};
const radioFront = (ang: number, d: number, dy = 0): V3 => {
	const ry = 0.45, cx = -0.95 + Math.sin(ry) * 0.15, cz = -1.05 + Math.cos(ry) * 0.15;
	return [cx + Math.sin(ry + ang) * d, 0.95 + dy, cz + Math.cos(ry + ang) * d];
};
const RADIO_C: V3 = radioFront(0, 0);

const S_Window: FC = ({f, tex}) => {
	const k = f < 100 ? lerpK(FLAT_A, FLAT_B, ez(f, 0, 100, 'lin')) : lerpK(FLAT_B, FLAT_C, ez(f, 100, 130, 'out'));
	return (
		<>
			<ToonCam a={k} />
			<FlatLights outside={k.p[2] > RD + 0.3 ? 1 : 0} />
			<Flat f={f} tex={flatTex(tex)} outside={k.p[2] > RD - 0.2} />
			<Robert f={f} p={robertListen(f)} />
		</>
	);
};
const S_Radio: FC = ({f, tex}) => {
	const lockAt = W(0, 15) - W(0, 13);
	const lock = ez(f, lockAt - 4, lockAt + 6);
	const u = ez(f, 0, 64);
	return (
		<>
			<ToonCam a={{p: radioFront(0.35 - 0.55 * u, 1.0 - 0.15 * u, 0.1), t: [RADIO_C[0], RADIO_C[1] - 0.04, RADIO_C[2]], fov: 40}} />
			<FlatLights outside={0} />
			<Flat f={f} tex={flatTex(tex)} outside={false} needle={-0.05 + 0.1 * ((f * 0.02) % 1) * (1 - lock) + 0.03 * lock} rings={lock > 0.5 ? 1 : 0} />
			<Robert f={f} p={robertListen(f + 120)} />
		</>
	);
};
const S_Live: FC = ({f, tex}) => (
	<>
		{mv(f, {p: [-0.22, 1.36, -0.55], t: [-0.3, 1.32, -1.62]}, {p: [-0.24, 1.35, -0.7], t: [-0.3, 1.32, -1.62]}, 0, 20, 'out')}
		<FlatLights outside={0} />
		<Flat f={f} tex={flatTex(tex)} outside={false} needle={-0.02} rings={1} />
		<Robert f={f} p={P(f, [{f: 0, turn: -0.25, eyes: 'half', mouth: 'closed', lookX: -1, lean: 3}, {f: 4, eyes: 'wide', mouth: 'o', browUp: 1, lookX: -1, lean: 6, e: 'back'}])} />
	</>
);
const S_Speaker: FC = ({f, tex}) => (
	<>
		<ToonCam a={{p: radioFront(-0.25 + 0.15 * ez(f, 0, 50), 0.55, 0.0), t: [RADIO_C[0] - 0.05, RADIO_C[1] - 0.06, RADIO_C[2]], fov: 40}} />
		<FlatLights outside={0} />
		<Flat f={f} tex={flatTex(tex)} outside={false} needle={-0.02} rings={1} />
		<Robert f={f} p={robertListen(f)} />
	</>
);
const S_Tape: FC = ({f, tex}) => {
	const press = W(3, 6) - W(3, 0) + 2;
	return (
		<>
			{mv(f, {p: [0.75, 1.45, 0.25], t: [0.0, 0.9, -1.1]}, {p: [0.6, 1.38, 0.05], t: [0.0, 0.9, -1.1]}, 0, 70)}
			<FlatLights outside={0} />
			<Flat f={f} tex={flatTex(tex)} outside={false} needle={-0.02} rings={1} rec={f >= press ? 1 : 0} />
			<Robert f={f} p={P(f, [{f: 0, turn: 0.4, eyes: 'wide', mouth: 'closed', lookX: 1, lookY: 1, aR: 20, bR: 60}, {f: press - 8, aR: 40, bR: 30, hR: 'point', lean: 10}, {f: press + 4, eyes: 'open', mouth: 'smirk', lean: 6}])} />
		</>
	);
};
const S_Living: FC = ({f, tex}) => (
	<>
		{mv(f, {p: [-0.2, 1.7, 2.0], t: [-0.5, 1.05, -1.6]}, {p: [-0.6, 1.6, 1.3], t: [-0.6, 1.05, -1.6]}, 0, 90)}
		<FlatLights outside={0} />
		<Flat f={f} tex={flatTex(tex)} outside={false} needle={-0.02} rings={1} rec={1} />
		<Robert f={f} p={P(f, [{f: 0, turn: -0.45, eyes: 'open', mouth: 'o', lookX: -1, lean: 8, browUp: 0.6}, {f: 50, eyes: 'wide', mouth: 'closed', browUp: 1, lean: 10}])} />
	</>
);
const S_Phone: FC = ({f, tex}) => (
	<>
		{mv(f, {p: [-0.75, 1.42, -0.2], t: [-0.32, 1.22, -1.62]}, {p: [-0.7, 1.4, -0.4], t: [-0.32, 1.22, -1.62]}, 0, 36)}
		<FlatLights outside={0} />
		<Flat f={f} tex={flatTex(tex)} outside={false} needle={-0.02} rings={1} rec={1} phoneUp />
		<Robert f={f} p={P(f, [{f: 0, turn: 0.1, eyes: 'wide', mouth: 'talkA', aR: 30, bR: 150, hR: 'hold', browUp: 1}, {f: 8, mouth: 'talkB'}, {f: 16, mouth: 'open'}, {f: 24, mouth: 'talkA'}, {f: 32, mouth: 'closed'}])} />
		{/* the receiver at his ear, in front of the card */}
		<group position={[-0.17, 1.27, -1.5]} rotation={[0, 0, -0.35]}>
			<TBox size={[0.045, 0.2, 0.045]} color="#1a1a1e" ol={0.008} />
			<TBox pos={[0, 0.1, 0.02]} size={[0.07, 0.06, 0.07]} color="#1a1a1e" ol={0.008} />
			<TBox pos={[0, -0.1, 0.02]} size={[0.07, 0.06, 0.07]} color="#1a1a1e" ol={0.008} />
		</group>
	</>
);
const S_Final: FC = ({f, tex}) => {
	const k = f < 40 ? lerpK(FLAT_C, FLAT_B, ez(f, 0, 40, 'in')) : lerpK(FLAT_B, FLAT_A, ez(f, 40, 150, 'io'));
	return (
		<>
			<ToonCam a={k} />
			<FlatLights outside={k.p[2] > RD + 0.3 ? 1 : 0} />
			<Flat f={f} tex={flatTex(tex)} outside={k.p[2] > RD - 0.2} needle={-0.02} rings={1} rec={1} />
			<Robert f={f} p={robertListen(f)} />
		</>
	);
};

// ------------------------------------------------------------------ rooftop
const S_Roof: FC = ({f, tex}) => (
	<>
		{mv(f, {p: [1.4, 1.3, 6.4], t: [0, 1.5, 1.6]}, {p: [0.4, 1.45, 5.6], t: [0, 1.5, 1.6]}, 0, 36)}
		<NightLights />
		<Rooftop f={f} tex={placeTex(tex)} />
		<PaperActor look={LOOKOUT} f={f} pos={[0, 0, 2.3]} h={1.78} light={0.6} rim="#9ab0d0" p={P(f, [{f: 0, turn: 0.45, eyes: 'half', mouth: 'talkA', aR: 30, bR: 120, hR: 'hold', lookX: 1, brow: 0.4}, {f: 10, mouth: 'talkB'}, {f: 20, mouth: 'talkA'}, {f: 30, mouth: 'closed', lookX: -1}])} holdR={<WalkieTalkie />} />
	</>
);
const S_Roof2: FC = ({f, tex}) => (
	<>
		{mv(f, {p: [-1.8, 1.9, 5.8], t: [0, 1.4, 1.6]}, {p: [-1.2, 1.7, 5.2], t: [0, 1.45, 1.6]}, 0, 100)}
		<NightLights />
		<Rooftop f={f} tex={placeTex(tex)} />
		<PaperActor look={LOOKOUT} f={f} pos={[0, 0, 2.3]} h={1.78} light={0.6} rim="#9ab0d0"
			p={P(f, [{f: 0, turn: -0.3, eyes: 'half', mouth: 'closed', aL: 30, bL: 120, hL: 'hold', lookX: -1, lookY: 1}, {f: 30, aL: 8, bL: 8, aR: 30, bR: 120, hR: 'hold', lookX: 1, lookY: 0, mouth: 'talkA'}, {f: 40, mouth: 'talkB'}, {f: 50, mouth: 'talkA'}, {f: 60, mouth: 'closed', eyes: 'squint'}])}
			holdL={f < 30 ? <Watch /> : undefined} holdR={f >= 30 ? <WalkieTalkie /> : undefined} />
	</>
);

// ------------------------------------------------------------------ the block (street + cutaway)
const Digger: React.FC<{f: number; x: number; y?: number; who: 'pick' | 'bucket'}> = ({f, x, y = TUN.y0, who}) => {
	const hit = Math.floor(f / 9) % 2;
	return who === 'pick' ? (
		<PaperActor look={DIG1} f={f} pos={[x, y, -0.9]} h={1.72} light={0.6} rim="#ffb46a" p={P(f, [{f: 0, turn: 0.5, lean: 10, eyes: 'squint', mouth: 'grit', aR: hit ? 160 : 100, bR: hit ? 10 : 60, aL: hit ? 150 : 90, bL: hit ? 20 : 60, hR: 'fist', hL: 'fist', sweat: 1}])} holdR={<Pick />} />
	) : (
		<PaperActor look={DIG2} f={f} pos={[x, y, -0.9]} h={1.7} light={0.6} rim="#ffb46a" p={P(f, [{f: 0, turn: 0.4, eyes: 'open', mouth: 'closed', aR: 40, bR: 70, hR: 'hold', lookX: 1}])} holdR={<Bucket />} />
	);
};
const S_Cutaway: FC = ({f, tex}) => (
	<>
		{mv(f, {p: [-1.5, 3.0, 13], t: [-1.5, 2.2, 0]}, {p: [0.1, -3.05, 5.2], t: [0.1, -3.3, -1]}, 0, 48)}
		<BlockLights />
		<Block f={f} tex={blockTex(tex)} v={{dug: 0.55, hole: 0}} />
		<Digger f={f} x={0.2} who="pick" />
		<Digger f={f} x={-0.9} who="bucket" />
	</>
);
const S_Street: FC = ({f, tex}) => (
	<>
		{mv(f, {p: [-7.0, 2.6, 13.5], t: [-6.5, 2.8, 0]}, {p: [5.0, 2.6, 13.5], t: [5, 3.0, 0]}, 0, 135, 'io')}
		<BlockLights />
		<Block f={f} tex={blockTex(tex)} v={{dug: 0.4, hole: 0}} />
	</>
);
const S_Tunnel: FC = ({f, tex}) => {
	const dug = rp(f, 0, 100, 0.42, 1);
	const face = TUN.x0 + (TUN.x1 - TUN.x0) * dug;
	const up = W(5, 10) - W(5, 0) + 2; // "up"
	const hole = ez(f, up - 6, up + 4);
	const climb = rp(f, up, up + 18, TUN.y0, -2.75, 'out');
	const cx = Math.min(face - 0.5, 5.6);
	return (
		<>
			<ToonCam a={lerpK({p: [cx - 0.6, -3.1, 5.0], t: [cx - 0.4, -3.3, -1]}, {p: [5.6, -2.3, 5.2], t: [5.8, -2.1, -1]}, ez(f, up - 10, up + 20))} />
			<BlockLights />
			<Block f={f} tex={blockTex(tex)} v={{dug, hole}} />
			<Digger f={f} x={Math.min(face - 0.4, 6.0)} y={hole > 0.5 ? climb : TUN.y0} who="pick" />
			<Digger f={f} x={Math.min(face - 1.5, 4.6)} who="bucket" />
		</>
	);
};
const S_Morning: FC = ({f, tex}) => {
	const wk = rwalk(f, 1);
	return (
		<>
			{mv(f, {p: [-1, 1.9, 11], t: [1.5, 1.6, 0]}, {p: [1.5, 1.8, 9.5], t: [3.5, 1.5, 0]}, 0, 99)}
			<BlockLights day />
			<Block f={f} tex={blockTex(tex, true)} morning v={{dug: 1, hole: 1}} />
			<PandaCar x={rp(f, 0, 40, -12, -3.5, 'out')} />
			<PaperActor look={PC1} f={f} pos={[4.4, 0, 0.7]} h={1.85} light={0.6} p={P(f, [{f: 0, turn: -0.3, eyes: 'open', mouth: 'closed', aR: 40, bR: 80, hR: 'hold'}, {f: 30, aR: 70, bR: 40, lookX: 1}, {f: 60, aR: 40, bR: 80, mouth: 'frown', brow: 0.3}])} />
			<PaperActor look={PC2} f={f} pos={[rp(f, 0, 70, -1.0, 2.6, 'lin'), 0, 1.7]} h={1.88} light={0.6} p={{...P(f, [{f: 0, turn: 0.6, eyes: 'open', mouth: 'closed'}]), ...wk} as Pose} holdR={<Torch />} />
		</>
	);
};
const PandaCar: React.FC<{x: number}> = ({x}) => (
	<group position={[x, 0, 5]}>
		<TBox pos={[0, 0.45, 0]} size={[3.6, 0.55, 1.6]} color="#7ab0e0" ol={0.03} />
		<TBox pos={[0.15, 0.95, 0]} size={[2.0, 0.5, 1.45]} color="#7ab0e0" ol={0.03} />
		<TBox pos={[0.15, 0.6, 0.81]} size={[1.6, 0.3, 0.02]} color="#f2f0ea" ol={0} />
		<TBox pos={[0.15, 0.97, 0.73]} size={[1.7, 0.36, 0.02]} color="#1a2440" ol={0} />
		<TBox pos={[0.15, 1.3, 0]} size={[0.3, 0.15, 0.25]} color="#3a7aff" emissive={0.8} ol={0.015} />
		{[-1.2, 1.2].map((cx) => [-0.75, 0.75].map((cz) => <TCyl key={`${cx}${cz}`} pos={[cx, 0.24, cz]} rot={[Math.PI / 2, 0, 0]} r={0.24} h={0.2} color="#141414" ol={0.012} />))}
		<TBox pos={[0.2, 0.68, 0.81]} size={[0.9, 0.1, 0.02]} color="#1a2440" ol={0} />
	</group>
);
const CORR_K: CamKey = {p: [2.7, -1.15, 4.3], t: [2.9, -1.2, -1], fov: 40};
const S_PoliceVault: FC = ({f, tex}) => {
	const tryAt = W(12, 2) - W(11, 0) + 2; // "locked"
	const walkAt = W(12, 6) - W(11, 0) + 2; // "walked"
	const wk = f > walkAt ? rwalk(f, 1) : {};
	const pcx = (x0: number) => (f > walkAt ? rp(f, walkAt, walkAt + 30, x0, 0.9, 'in') : x0);
	return (
		<>
			{mv(f, CORR_K, {...CORR_K, p: [2.5, -1.15, 4.0]}, 0, 120)}
			<BlockLights />
			<Block f={f} tex={blockTex(tex)} v={{opened: 0.2, hole: 1}} />
			<PaperActor look={PC1} f={f} pos={[pcx(3.7), UNDER, -0.9]} h={1.85} light={-0.6} p={{...P(f, [{f: 0, turn: 0.5, eyes: 'open', mouth: 'closed', lookX: 1}, {f: tryAt - 6, aR: 60, bR: 50, hR: 'fist', lean: 6}, {f: tryAt + 2, aR: 70, bR: 40, mouth: 'grit'}, {f: tryAt + 14, aR: 10, bR: 10, mouth: 'frown', brow: 0.3}, {f: walkAt - 6, turn: -0.5, aL: 40, bL: 20, aR: 40, bR: 20, hL: 'open', hR: 'open'}]), ...wk} as Pose} holdL={<Torch />} />
			<PaperActor look={PC2} f={f} pos={[pcx(2.5), UNDER, -0.7]} h={1.88} light={-0.6} p={{...P(f, [{f: 0, turn: 0.4, eyes: 'half', mouth: 'closed', lookX: 1}, {f: tryAt + 8, mouth: 'smirk'}, {f: walkAt - 4, turn: -0.5}]), ...wk} as Pose} />
		</>
	);
};
const S_Inside: FC = ({f, tex}) => (
	<>
		{mv(f, {p: [3.6, -1.15, 4.4], t: [3.8, -1.2, -1]}, {p: [7.0, -1.05, 4.6], t: [7.0, -1.15, -1]}, 0, 40)}
		<BlockLights />
		<Block f={f} tex={blockTex(tex)} v={{opened: rp(f, 0, 90, 0.35, 0.85), hole: 1}} />
		<PaperActor look={DIG2} f={f} pos={[5.3, UNDER, -0.8]} h={1.7} light={0.5} p={P(f, [{f: 0, turn: 0.4, eyes: 'open', mouth: 'grin', aR: 40, bR: 70, hR: 'hold'}])} holdR={<Bucket />} />
		<PaperActor look={BOSS} f={f} pos={[7.0, UNDER, -1.1]} h={1.82} light={0.5} p={P(f, [{f: 0, turn: -0.2, eyes: 'half', mouth: 'smirk', aR: 150, bR: 20, aL: 120, bL: 30, hR: 'open', hL: 'open'}, {f: 14, aR: 120, bR: 40}, {f: 28, aR: 150, bR: 20}, {f: 42, aR: 120, bR: 40}])} />
		<PaperActor look={DIG1} f={f} pos={[8.4, UNDER, -0.9]} h={1.72} light={0.5} p={P(f, [{f: 0, turn: -0.4, eyes: 'wide', mouth: 'grin', aL: 40, bL: 70, hL: 'hold', aR: 40, bR: 70, hR: 'hold'}])} holdR={<Bucket />} />
	</>
);
const S_Loot: FC = ({f, tex}) => (
	<>
		{mv(f, {p: [7.6, -0.95, 2.1], t: [7.6, -2.0, -0.8]}, {p: [7.55, -1.05, 1.8], t: [7.6, -2.0, -0.8]}, 0, 70)}
		<BlockLights />
		<pointLight position={[7.6, -1.5, -0.2]} color="#ffe2a8" intensity={2} distance={3} />
		<Block f={f} tex={blockTex(tex)} v={{opened: 0.9, hole: 1}} />
		<group position={[7.6, UNDER, -0.8]}>
			<TBox pos={[0, 0.2, 0]} size={[0.9, 0.4, 0.45]} color="#2a2a30" ol={0.02} />
			<TBox pos={[0, 0.41, 0]} size={[0.82, 0.02, 0.37]} color="#0e0e12" ol={0} />
			<TCyl pos={[0, 0.5, 0]} rot={[0, 0, Math.PI / 2]} r={0.2} h={0.6} color="#2a2a30" ol={0.012} seg={16} />
			{Array.from({length: 14}, (_, i) => {
				const t = ((f + i * 7) % 36) / 36;
				return <CashBundle key={i} pos={[(i % 5) * 0.12 - 0.24, 1.3 - t * 0.9, ((i * 3) % 4) * 0.06 - 0.1]} rot={[t * 3 + i, t * 2, i]} />;
			})}
			{Array.from({length: 10}, (_, i) => {
				const t = ((f * 1.2 + i * 11) % 40) / 40;
				return <Jewel key={`j${i}`} pos={[(i % 4) * 0.1 - 0.15, 1.2 - t * 0.85, (i % 3) * 0.08 - 0.08]} c={['#9ae8ff', '#ff6a8a', '#8aff9a', '#ffe28a'][i % 4]} s={1.9} />;
			})}
			{Array.from({length: 8}, (_, i) => <CashBundle key={`p${i}`} pos={[(i % 4) * 0.17 - 0.26, 0.44 + Math.floor(i / 4) * 0.05, (i % 2) * 0.1 - 0.05]} rot={[0, i * 0.4, 0]} />)}
		</group>
	</>
);
const S_Monday: FC = ({f, tex}) => {
	const open = W(15, 3) - W(15, 0);
	const hole = W(15, 11) - W(15, 0);
	const wk = f > open + 10 && f < open + 40 ? rwalk(f, 1) : {};
	const mx = rp(f, open + 10, open + 40, 3.6, 5.2, 'out');
	return (
		<>
			{mv(f, {p: [5.2, -1.4, 6.6], t: [5.4, -1.9, -1]}, {p: [5.6, -1.7, 6.0], t: [5.8, -2.3, -1]}, 0, 100)}
			<BlockLights day />
			<Block f={f} tex={blockTex(tex, true)} morning above={false} v={{opened: 0.85, hole: 1, doorOpen: ez(f, open, open + 14), message: 1}} />
			<PaperActor look={MANAGER} f={f} pos={[mx, UNDER, -0.9]} h={1.72} light={0.6} p={{...P(f, [{f: 0, turn: 0.5, eyes: 'open', mouth: 'smile', aR: 40, bR: 50, hR: 'fist'}, {f: open + 10, mouth: 'closed'}, {f: hole - 4, eyes: 'wide', mouth: 'open', browUp: 1, sweat: 1, aL: 140, bL: 30, aR: 140, bR: 30, hL: 'open', hR: 'open', lookY: 1, e: 'back'}]), ...wk} as Pose} />
		</>
	);
};
const S_Wall: FC = ({f, tex}) => (
	<>
		{mv(f, {p: [7.0, -1.3, 6.2], t: [7.0, -1.05, -1.8]}, {p: [7.0, -1.25, 5.6], t: [7.0, -1.0, -1.8]}, 0, 85)}
		<BlockLights day />
		<Block f={f} tex={blockTex(tex, true)} morning above={false} v={{opened: 0.85, hole: 1, doorOpen: 1, message: 1}} />
		<PaperActor look={MANAGER} f={f} pos={[6.0, UNDER, -0.5]} h={1.72} light={0.6} p={P(f, [{f: 0, turn: 0.3, eyes: 'wide', mouth: 'o', lookY: -1, browUp: 1}])} />
		<PaperActor look={PC1} f={f} pos={[7.1, UNDER, -0.45]} h={1.85} light={0.6} p={P(f, [{f: 0, turn: 0, eyes: 'wide', mouth: 'closed', lookY: -1, browUp: 0.6}])} />
		<PaperActor look={PC2} f={f} pos={[8.3, UNDER, -0.5]} h={1.88} light={0.6} p={P(f, [{f: 0, turn: -0.3, eyes: 'squint', mouth: 'frown', lookY: -1, brow: 0.5, aR: 120, bR: 60, hR: 'point'}])} />
	</>
);
const S_Message: FC = ({f, tex}) => (
	<>
		{mv(f, {p: [5.6, -0.45, 1.6], t: [5.6, -0.42, -1.8]}, {p: [8.45, -0.45, 1.6], t: [8.45, -0.42, -1.8]}, 0, 52, 'lin')}
		<BlockLights day />
		<Block f={f} tex={blockTex(tex, true)} morning above={false} v={{opened: 0.85, hole: 1, doorOpen: 1, message: 1}} />
	</>
);
const S_Holmes: FC = ({f, tex}) => (
	<>
		{mv(f, {p: [7.1, -1.1, 3.6], t: [7.2, -1.0, -1.5]}, {p: [7.2, -1.05, 3.2], t: [7.3, -1.0, -1.5]}, 0, 34)}
		<BlockLights day />
		<Block f={f} tex={blockTex(tex, true)} morning above={false} v={{opened: 0.85, hole: 1, doorOpen: 1, message: 1}} />
		<PaperActor look={HOLMES} f={f} pos={[7.3, UNDER, -0.8]} h={1.86} light={0.6} p={P(f, [{f: 0, turn: 0.2, eyes: 'squint', mouth: 'closed', lookY: -1, brow: 0.5, aR: 30, bR: 120, hR: 'hold'}, {f: 14, aR: 60, bR: 40, aL: 60, bL: 40, hR: 'open', hL: 'open', eyes: 'half', mouth: 'frown', tilt: 8, browUp: 1}])} holdR={f < 14 ? <Pipe /> : undefined} />
	</>
);

// ------------------------------------------------------------------ police station
const S_Sarge: FC = ({f, tex}) => (
	<>
		{mv(f, {p: [-1.3, 1.65, 2.6], t: [-1.5, 1.45, -1.6]}, {p: [-1.4, 1.6, 2.2], t: [-1.5, 1.45, -1.6]}, 0, 47)}
		<RoomLights />
		<PoliceStation f={f} tex={placeTex(tex)} />
		<PaperActor look={SARGE} f={f} pos={[-1.6, 0, -1.9]} h={1.85} light={-0.5} p={P(f, [{f: 0, turn: 0.15, eyes: 'half', mouth: 'talkA', aR: 20, bR: 140, hR: 'hold', brow: -0.2}, {f: 8, mouth: 'talkB'}, {f: 16, mouth: 'smirk', eyes: 'closed'}, {f: 26, mouth: 'talkA', eyes: 'half'}, {f: 34, mouth: 'closed'}])} holdR={<Handset />} />
	</>
);
const S_Cells: FC = ({f, tex}) => (
	<>
		{mv(f, {p: [3.0, 1.45, 6.4], t: [3.0, 1.15, -1.6]}, {p: [3.0, 1.42, 5.8], t: [3.0, 1.15, -1.6]}, 0, 62)}
		<RoomLights />
		<PoliceStation f={f} tex={placeTex(tex)} />
		{[[LOOKOUT, 1.7], [DIG1, 2.6], [BOSS, 3.5], [DIG2, 4.35]].map(([lk, x], i) => (
			<PaperActor key={i} look={lk as Look} f={f} pos={[x as number, 0, -1.7 - (i % 2) * 0.25]} h={1.78} light={-0.5} p={P(f, [{f: 0, turn: (i - 1.5) * 0.2, eyes: i === 2 ? 'squint' : 'half', mouth: i === 1 ? 'grit' : 'frown', brow: 0.4, aL: 10, aR: 10}])} />
		))}
	</>
);

// ------------------------------------------------------------------ edit
const cut = (f: number) => Math.max(0, f - 2);
const SHOTS: {at: number; C: FC}[] = [
	{at: 0, C: S_Window},
	{at: cut(W(0, 13)), C: S_Radio},
	{at: cut(W(1, 0)), C: S_Live},
	{at: cut(W(2, 0)), C: S_Speaker},
	{at: cut(W(2, 6)), C: S_Roof},
	{at: cut(W(2, 11)), C: S_Cutaway},
	{at: cut(W(3, 0)), C: S_Tape},
	{at: cut(W(4, 0)), C: S_Street},
	{at: cut(W(5, 0)), C: S_Tunnel},
	{at: cut(W(6, 0)), C: S_Roof2},
	{at: cut(W(7, 0)), C: S_Living},
	{at: cut(W(8, 0)), C: S_Phone},
	{at: cut(W(9, 0)), C: S_Sarge},
	{at: cut(W(10, 0)), C: S_Morning},
	{at: cut(W(11, 0)), C: S_PoliceVault},
	{at: cut(W(13, 0)), C: S_Inside},
	{at: cut(W(14, 0)), C: S_Loot},
	{at: cut(W(15, 0)), C: S_Monday},
	{at: cut(W(16, 0)), C: S_Wall},
	{at: cut(W(16, 10)), C: S_Message},
	{at: cut(W(17, 0)), C: S_Holmes},
	{at: cut(W(18, 0)), C: S_Cells},
	{at: cut(W(18, 9)), C: S_Final},
];
const Shot: React.FC<{i: number; tex: AllTex}> = ({i, tex}) => {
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
const at = (i: number) => SHOTS[i].at;
const CUES: {at: number; src: string; v: number; len?: number}[] = [
	{at: 0, src: 'rain', v: 0.35, len: at(1)},
	{at: at(1), src: 'radio', v: 0.45, len: 70},
	{at: at(2), src: 'notice', v: 0.35},
	{at: at(4), src: 'wind', v: 0.35, len: at(5) - at(4)},
	...[0, 9, 18, 27, 36, 45, 54, 63, 72, 81].map((d) => ({at: at(5) + 20 + d, src: 'thud', v: 0.25})),
	{at: at(6) + W(3, 6) - W(3, 0) + 2, src: 'click', v: 0.55},
	{at: at(6) + W(3, 6) - W(3, 0) + 4, src: 'spool', v: 0.35},
	{at: at(7), src: 'street', v: 0.25, len: at(8) - at(7)},
	...[0, 9, 18, 27, 36, 45, 54, 63, 72, 81, 90].map((d) => ({at: at(8) + d, src: 'thud', v: 0.25})),
	{at: at(8) + W(5, 10) - W(5, 0), src: 'crunch', v: 0.5},
	{at: at(9), src: 'wind', v: 0.3, len: at(10) - at(9)},
	{at: at(9) + 30, src: 'radio', v: 0.3, len: 60},
	{at: at(10), src: 'radio', v: 0.35, len: at(11) - at(10)},
	{at: at(11), src: 'ring', v: 0.3},
	{at: at(12) + 34, src: 'click', v: 0.5},
	{at: at(13), src: 'engine', v: 0.25, len: 40},
	{at: at(13) + 40, src: 'brakes', v: 0.3},
	{at: at(14) + W(12, 2) - W(11, 0), src: 'clang', v: 0.4},
	{at: at(15), src: 'coins', v: 0.4},
	{at: at(16), src: 'coins', v: 0.45},
	{at: at(17) + W(15, 3) - W(15, 0), src: 'creak', v: 0.45},
	{at: at(17) + W(15, 11) - W(15, 0), src: 'sting', v: 0.45},
	{at: at(19), src: 'scribble', v: 0.35},
	{at: at(20), src: 'sadtrombone', v: 0.3},
	{at: at(21), src: 'slam', v: 0.5},
	{at: at(22), src: 'spool', v: 0.3},
	{at: at(22) + 40, src: 'rain', v: 0.3},
];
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
							<Shot i={i} tex={tex as unknown as AllTex} />
						</Sequence>
					</Sequence>
				);
			})}
			<Grade warm={0.05} vig={0.55} tint="#ffb070" />
			<CaptionsFor timing={T} />
			<Audio src={staticFile('vo/bakerst.wav')} />
			<Audio src={staticFile('sfx/bed_baker.wav')} volume={0.28} />
			{CUES.map((c, i) => (
				<Sequence key={i} from={Math.max(0, c.at)} durationInFrames={c.len}>
					<Audio src={staticFile(`sfx/${c.src}.wav`)} volume={c.v} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
void glow;
