import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {BlockText, useBlockFont} from '../BlockText';
import {onTwos, walk} from '../anim';
import {CaptionsFor, handOf} from '../lebron/common';
import {PS1Pass, lambert, px, speckle, tex64} from '../ps1/ps1';
import {B, Cyl} from '../ps1/sets';
import {Who} from '../lowpoly/Rig';
import {CineGrade, CinePreset} from '../cine/Cine';
import {Cam2, K, pop, pose} from '../lebron2/LeBron2';
import {life} from '../escobar/kit';
import {P, Person} from './cast';
import {Beams, CashStack, EiffelTower, Envelope, Francs, LX, PI, RubberStamp, SoldTag, Suitcase, V3, useTex} from './kit';
import {Alcatraz, Apartment as Apartment_, Basement, Blueprint, Cafe, CaponeOffice, Cell, Certificate, ChampDeMars, FakeBill, GirderClose, PolicePost, RecordsDesk, Salon, ShipDeck, Station, Strollers} from './sets';
import timing from './timing.json';

// The Man Who Sold the Eiffel Tower — Victor Lustig (Paris 1925 → Alcatraz). Six rules, Belle-Époque
// noir, living sets, smooth motivated transitions. Facts: docs/lustig/02-research.md.

const FPS = 30;
const T = timing as {duration: number; lines: {text: string; s: number; e: number; words: {w: string; s: number; e: number}[]}[]};
const sec = (s: number) => Math.round(s * FPS);
export const LUSTIG_FRAMES = sec(T.duration + 0.6);
const L = (i: number) => T.lines[i];
const W = (i: number, w: number) => L(i).words[w];
type ShotProps = {f: number; d: number; a: Record<string, number>; g: number};

const Man: React.FC<{p: Person; pose: object; at: V3; f: number; ph?: number; calm?: number; holdR?: React.ReactNode; holdL?: React.ReactNode}> = ({p, pose: ps, at, f, ph = 0, calm = 1, holdR, holdL}) => (
	<Who look={p.look} h={p.h} pose={life(ps as {face?: string}, f, ph, calm)} at={at} holdR={holdR} holdL={holdL} />
);
const hand = (p: Person, ps: object, side: 'L' | 'R', at: V3) => handOf(ps, side, at, p.h);
const sit = (p: Person, seat: number) => ({y: seat / p.h - 2, legLX: -PI / 2, legRX: -PI / 2});
const walkP = (p: Person, f: number, f0: number, f1: number, from: [number, number], to: [number, number], extra: Partial<K> = {}, ph = 0) =>
	pose([...(walk(f0, f1, [from[0] / p.h, from[1] / p.h], [to[0] / p.h, to[1] / p.h], 8) as K[]), {f: 0, rotY: Math.atan2(to[0] - from[0], to[1] - from[1]), ...extra} as K], f, ph);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (f: number, a: number, b: number) => Easing.inOut(Easing.cubic)(interpolate(f, [a, b], [0, 1], clamp));

// Newspaper held open (3D sheet with a headline)
const newsTex = () =>
	tex64((g) => {
		px(g, '#e8e0c8', 0, 0, 64, 64);
		px(g, '#2a2620', 4, 4, 56, 7);
		for (let c = 0; c < 3; c++) for (let y = 30; y < 62; y += 2) px(g, '#6a6458', 4 + c * 20, y, 16 - ((y * 5 + c) % 4), 1);
		px(g, '#8a8270', 4, 15, 26, 13);
		px(g, '#4a3a2a', 14, 17, 6, 11); // tower photo
		speckle(g, 64, 64, ['#00000012'], 40, 2);
	});
const Newspaper: React.FC<{open?: number}> = ({open = 1}) => {
	const m = React.useMemo(() => lambert({map: newsTex()}), []);
	return (
		<group>
			<group rotation={[0, -0.35 * open, 0]}>
				<mesh material={m} position={[-0.85, 0, 0]}>
					<boxGeometry args={[1.7, 2.3, 0.02]} />
				</mesh>
			</group>
			<group rotation={[0, 0.35 * open, 0]}>
				<mesh material={m} position={[0.85, 0, 0]}>
					<boxGeometry args={[1.7, 2.3, 0.02]} />
				</mesh>
			</group>
			<BlockText text="LA TOUR ROUILLE" size={0.15} depth={0.02} color="#1a1a1a" position={[0.85, 0.85, 0.08]} rotation={[0, 0.35 * open, 0]} />
		</group>
	);
};

// ---------------- shots ----------------

// Two men shake on the deal under the tower; a SOLD tag drops into frame on the word.
const Handshake: React.FC<{f: number; buyer: Person; tagAt: number; cam: 'low' | 'rev'; tag2?: boolean}> = ({f, buyer, tagAt, cam, tag2}) => {
	const shake = Math.sin(onTwos(f) * 0.9) * 0.18 * (f > 8 ? 1 : 0);
	const lp = pose([{f: 0, rotY: PI / 2, armRX: -0.3, face: 'smug'}, {f: 8, rotY: PI / 2, armRX: -1.35 + shake, armRZ: 0.25, headY: -0.2, face: 'smile', ease: 'out'}], f);
	const bp = pose([{f: 0, rotY: -PI / 2, armRX: -0.3, face: 'talkA'}, {f: 8, rotY: -PI / 2, armRX: -1.35 + shake, armRZ: -0.25, headY: 0.2, face: 'grin', ease: 'out'}], f, 1);
	const drop = pop(f, tagAt, 140);
	const tagY = tagAt <= f ? 14 - drop * 4.6 : 30;
	const swing = Math.sin(onTwos(f) * 0.25) * 0.12 * Math.max(0, 1 - (f - tagAt) / 60);
	return (
		<>
			{cam === 'low' ? (
				<Cam2 f={f} k={[{f: 0, p: [0.6, 1.8, 17.5], t: [0, 8.2, -14], fov: 52}, {f: 140, p: [0.4, 1.6, 15], t: [0, 9.0, -14], fov: 52}]} />
			) : (
				<Cam2 f={f} k={[{f: 0, p: [-6.5, 3.2, 13], t: [0.6, 6.4, -6], fov: 48}, {f: 90, p: [-5.4, 3.0, 11], t: [0.6, 6.8, -6], fov: 48}]} />
			)}
			<ChampDeMars f={f} />
			<Man p={P.lustig} pose={lp} at={[-1.75, 0, 0]} f={f} calm={0.4} />
			<Man p={buyer} pose={bp} at={[1.75, 0, 0]} f={f} ph={1} calm={0.4} />
			<group position={[cam === 'low' ? 0 : 1.6, tagY + (cam === 'low' ? 0 : -1.5), -1]}>
				<SoldTag s={0.8} swing={swing} />
			</group>
			{tag2 ? (
				<group position={[-4.5, 13.2, -6]}>
					<SoldTag s={0.65} swing={-0.15} />
				</group>
			) : null}
			<Strollers f={f} n={18} area={[-12, 12, -40, -8]} />
		</>
	);
};
const Hook: React.FC<ShotProps> = ({f, a}) => <Handshake f={f} buyer={P.poisson} tagAt={a.sold} cam="low" />;
const Again: React.FC<ShotProps> = ({f, a}) => <Handshake f={f} buyer={P.dealer6} tagAt={a.again} cam="rev" tag2 />;

// 3  "Paris." Crane over the rooftops toward the tower at dusk.
const Paris: React.FC<ShotProps> = ({f, d}) => (
	<>
		<Cam2 f={f} k={[{f: 0, p: [0, 40, 70], t: [0, 30, -60], fov: 52}, {f: d, p: [0, 34, 52], t: [0, 34, -70], fov: 50}]} />
		<ChampDeMars f={f + 40} />
		<Strollers f={f} n={40} area={[-14, 14, -60, 20]} />
	</>
);

// 4  "The tower is rusting, and it costs a fortune to repaint." Flaking girder, a painter on a rope.
const Rust: React.FC<ShotProps> = ({f, d, a}) => {
	const pp = pose([{f: 0, ...sit(P.painter, 0.2), armRX: -1.8, armLX: -0.4, headX: -0.2, face: 'serious'}, {f: 14, armRX: -2.3, headX: -0.3}, {f: 28, armRX: -1.6}, {f: a.costs, armRX: -0.8, headY: 0.6, headX: 0.1, face: 'sad', ease: 'out'}], f);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [16, 2, 22], t: [1.5, 7, 0], fov: 46}, {f: d, p: [13, 3, 18], t: [1.8, 7, 0], fov: 44}]} />
			<GirderClose f={f} />
			<Man p={P.painter} pose={pp} at={[3.4, 5.3 + Math.sin(onTwos(f) * 0.05) * 0.06, 2.4]} f={f} calm={0.3} holdR={<B size={[0.16, 0.7, 0.16]} pos={[0, -0.3, 0.1]} color="#8a6a42" />} />
		</>
	);
};

// 5  "Con man Victor Lustig sees an opportunity." Café terrace; the paper lowers on 'opportunity'.
const Cafe5: React.FC<ShotProps> = ({f, d, a}) => {
	const lower = ease(f, a.name - 6, a.name + 6);
	const lp = pose([{f: 0, ...sit(P.lustig, 1.6), rotY: 0.25, armRX: -1.5, armLX: -1.5, armRZ: 0.25, armLZ: -0.25, headX: 0.15, face: 'serious'}, {f: a.name - 6, armRX: -1.5, armLX: -1.5}, {f: a.name + 6, armRX: -0.7, armLX: -0.7, headX: -0.05, face: 'serious', ease: 'out'}, {f: a.opp, headY: 0.2, headX: -0.1, face: 'smug', ease: 'back'}], f);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [2.2, 4.4, 9.5], t: [-0.4, 4.6, -1.6], fov: 44}, {f: d, p: [1.6, 4.5, 7.6], t: [-0.3, 4.8, -1.6], fov: 42}]} />
			<Cafe f={f} />
			<Man p={P.lustig} pose={lp} at={[0, 0, -1.6]} f={f} calm={0.3} />
			<group position={[0.2 + lower * 0.6, 4.6 - lower * 2.0, lower * 0.4]} rotation={[-0.15 - lower * 1.3, 0.25, 0]}>
				<Newspaper open={1 - lower * 0.3} />
			</group>
			<Man p={P.waiter} pose={{rotY: -0.6, armRX: -1.2, armRZ: 0.3, face: 'talkB'}} at={[-6, 0, 3]} f={f} ph={2} />
		</>
	);
};

// 6  "He forges government letterhead and invites six scrap dealers…" Stamp thunk, wax seal, envelopes fan out.
const Forge: React.FC<ShotProps> = ({f, d, a}) => {
	const down = f < a.stamp - 4 ? 0 : f < a.stamp + 4 ? 1 : Math.max(0, 1 - (f - a.stamp - 4) / 8);
	const fan = ease(f, a.invites, a.invites + 16);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [3.4, 6.6, 4.6], t: [0.2, 2.95, 0.1], fov: 44}, {f: d, p: [2.8, 6.0, 3.8], t: [0.2, 2.95, 0.1], fov: 42}]} />
			<Salon f={f} meeting={false} />
			<group position={[0, 0, 0]}>
				<B size={[6, 0.3, 3.4]} pos={[0, 2.7, 0]} color="#4a2410" />
				<B size={[6.2, 0.08, 3.6]} pos={[0, 2.86, 0]} color="#2a4a2a" />
				{/* the forged letter: crest, heading lines, signature */}
				<group position={[-0.6, 2.92, 0.2]}>
					<B size={[1.8, 0.03, 2.3]} color="#f2ead2" shadow={false} />
					<B size={[0.5, 0.04, 0.5]} pos={[0, 0.01, -0.8]} color="#1e3a7a" shadow={false} />
					{[-0.4, -0.2, 0, 0.2, 0.4, 0.6].map((z) => (
						<B key={z} size={[1.3, 0.04, 0.05]} pos={[0, 0.01, z]} color="#4a4a52" shadow={false} />
					))}
					{f >= a.stamp ? <B size={[0.62, 0.04, 0.44]} pos={[0.45, 0.02, 0.85]} rot={[0, 0.2, 0]} color="#9a1e1a" shadow={false} /> : null}
				</group>
				<RubberStamp pos={[-0.15, 2.92 + (1 - down) * 0.6, 1.05]} down={1} />
				{Array.from({length: 6}, (_, i) => (
					<group key={i} position={[1.3 + fan * i * 0.32, 2.92 + i * 0.03, -0.4 + fan * (i - 2.5) * 0.25]} rotation={[0, fan * (i - 2.5) * 0.2, 0]}>
						<Envelope />
					</group>
				))}
				<group position={[-2.2, 2.92, -0.9]}>
					<Cyl r={0.12} h={0.6} seg={6} pos={[0, 0.3, 0]} color="#9a1e1a" />
				</group>
			</group>
		</>
	);
};

// 7  "…to a secret meeting at a luxury hotel." The salon: five dealers already seated; Lustig enters.
const Seated: React.FC<{f: number; skip?: number}> = ({f, skip = -1}) => {
	const dealers: [Person, V3, number][] = [
		[P.poisson, [-2.1, 0, -1.5], PI / 2],
		[P.dealer2, [2.1, 0, -1.5], -PI / 2],
		[P.dealer3, [-2.1, 0, 1.5], PI / 2],
		[P.dealer4, [2.1, 0, 1.5], -PI / 2],
		[P.dealer5, [-2.1, 0, 4.5], PI / 2],
		[P.dealer6, [2.1, 0, 4.5], -PI / 2],
	];
	return (
		<>
			{dealers.map(([p, at, r], i) => (
				<group key={i} visible={i !== skip}>
					<B size={[1.2, 0.3, 1.2]} pos={[at[0] * 1.35, 1.6, at[2]]} color="#6a1e2a" />
					<B size={[0.3, 2.2, 1.2]} pos={[at[0] * 1.35 + Math.sign(at[0]) * 0.55, 2.6, at[2]]} color="#c8a24a" />
					<Man p={p} pose={{...sit(p, 1.75), rotY: r, armRX: -1.0, armLX: -1.0, face: i === 0 ? 'talkB' : 'serious'}} at={[at[0] * 1.35, 0, at[2]]} f={f} ph={i} calm={0.6} />
				</group>
			))}
		</>
	);
};
const Meeting: React.FC<ShotProps> = ({f, d}) => {
	const st = walkP(P.lustig, f, 0, 30, [0, -12], [0, -8.2], {face: 'smile'});
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [8, 13, 19], t: [0, 3, -2], fov: 48}, {f: d, p: [6.5, 12, 16.5], t: [0, 3.2, -3], fov: 46}]} />
			<Salon f={f} />
			<Seated f={f} />
			<Man p={P.lustig} pose={st} at={[0, 0, 0]} f={f} />
		</>
	);
};

// 8  "The city, he tells them, is selling the tower." Lustig at the head of the table; blueprint unrolls.
const Pitch: React.FC<ShotProps> = ({f, d, a}) => {
	const lp = pose([{f: 0, rotY: 0, armRX: -0.4, armLX: -0.4, face: 'talkA'}, {f: 14, armRX: -1.3, armRZ: -0.4, face: 'talkB'}, {f: a.selling - 4, armRX: -0.9, armLX: -1.1, headX: 0.25, face: 'talkA'}, {f: a.selling + 6, armRX: -0.6, armLX: -0.6, armRZ: -0.8, armLZ: 0.8, headX: 0, face: 'smug', ease: 'back'}], f);
	const roll = ease(f, a.selling - 4, a.selling + 8);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [1.6, 8.6, 5.2], t: [0, 4.4, -7.6], fov: 46}, {f: d, p: [1.2, 8.0, 3.6], t: [0, 4.6, -7.8], fov: 44}]} />
			<Salon f={f} />
			<Seated f={f} />
			<Man p={P.lustig} pose={lp} at={[0, 0, -8.2]} f={f} calm={0.4} />
			<group position={[0, 3.0, -5.4]}>
				<Blueprint open={roll} />
			</group>
		</>
	);
};

// 9  SLICE-OPEN (rule 5): "tower. For scrap." A leg girder slides open; one part is labelled: IRON.
const legBeams = (() => {
	const out: [V3, V3, number, number?][] = [];
	for (let i = 0; i < 6; i++) {
		const y0 = -6 + i * 2.4;
		const y1 = y0 + 2.4;
		for (const [x, z] of [[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]] as [number, number][]) out.push([[x, y0, z], [x, y1, z], 0.45, 0]);
		out.push([[-1.2, y0, 0], [1.2, y1, 0], 0.16, 1]);
		out.push([[1.2, y0, 0], [-1.2, y1, 0], 0.16, 1]);
		out.push([[0, y0, -1.2], [0, y1, 1.2], 0.16, 1]);
		out.push([[-1.2, y1, -1.2], [1.2, y1, -1.2], 0.2, 2]);
		out.push([[-1.2, y1, 1.2], [1.2, y1, 1.2], 0.2, 2]);
	}
	return out;
})();
const Slice: React.FC<ShotProps> = ({f, d, a}) => {
	const open = ease(f, 4, 18);
	const lab = pop(f, a.scrap, 200);
	const plate = useTex(LX.rust, 1, 3);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [-1.2, 4.2, 16], t: [-0.6, 4.0, 0], fov: 48}, {f: d, p: [-1.0, 4.2, 14], t: [-0.6, 4.2, 0], fov: 46}]} />
			<GirderClose f={f} hero={false} />
			<group position={[0, 0, 0]} rotation={[0, -0.4, 0]}>
				<Beams beams={legBeams} />
				{/* the side plates; the front one slides away to cut the girder open */}
				{[
					[0, 0, -1.4, 0],
					[-1.4, 0, 0, PI / 2],
				].map(([x, y, z, r], i) => (
					<mesh key={i} material={plate} position={[x, y + 1.2, z]} rotation={[0, r, 0]}>
						<boxGeometry args={[2.9, 14.4, 0.2]} />
					</mesh>
				))}
				<group position={[open * 5.5, 0, 1.4 + open * 2.4]} rotation={[0, open * 0.9, 0]}>
					<mesh material={plate} position={[0, 1.2, 0]}>
						<boxGeometry args={[2.9, 14.4, 0.2]} />
					</mesh>
				</group>
				{/* hot cut faces along the opened edge */}
				{open > 0.2 ? [-1.45, 1.45].map((x) => <B key={x} size={[0.06, 14.4, 0.2]} pos={[x, 1.2, 1.4]} color="#ff7a2a" glow={2.2 * open} shadow={false} />) : null}
				{/* label with a leader line to a corner post */}
				<group scale={lab} position={[0, 4.2, 0.6]}>
					<B size={[0.06, 2.4, 0.06]} pos={[0, 1.2, 0]} color="#f2efe6" glow={1} shadow={false} />
					<B size={[0.3, 0.3, 0.3]} pos={[0, 0, 0]} color="#f2efe6" glow={1} shadow={false} />
					<group position={[0, 3.2, 0]}>
						<B size={[3.4, 1.5, 0.2]} color="#1a1410" />
						<BlockText text="IRON" size={0.7} depth={0.14} color="#f2c84a" side="#7a5a1a" position={[0, 0.1, 0.12]} />
						<BlockText text="7,300 TONNES" size={0.22} depth={0.05} color="#f2efe6" position={[0, -0.5, 0.12]} />
					</group>
				</group>
			</group>
		</>
	);
};

// 10  "He picks his mark." Close on Lustig's eyes scanning the table.
const Scan: React.FC<ShotProps> = ({f, d}) => {
	const lp = pose([{f: 0, rotY: 0, headY: -0.5, headX: 0.2, face: 'smug'}, {f: 10, headY: 0, headX: 0.25}, {f: 20, headY: 0.45, headX: 0.2, face: 'serious', ease: 'back'}], f);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [0.2, 5.2, -3.2], t: [0, 5.0, -8.2], fov: 40}, {f: d, p: [0.1, 5.15, -4.0], t: [0, 5.05, -8.2], fov: 38}]} />
			<Salon f={f} />
			<Seated f={f} />
			<Man p={P.lustig} pose={lp} at={[0, 0, -8.2]} f={f} calm={0.2} />
		</>
	);
};

// 11  "André Poisson, a newcomer desperate to be taken seriously." Dolly past the dealers, stop on Poisson.
const Mark: React.FC<ShotProps> = ({f, d, a}) => {
	const pp = pose([{f: 0, ...sit(P.poisson, 1.75), rotY: PI / 2, armRX: -1.0, armLX: -1.0, face: 'talkB'}, {f: a.desp, armRX: -1.0, armLX: -2.6, armLZ: -0.3, headX: -0.1, face: 'shock', ease: 'back'}, {f: a.desp + 18, armLX: -1.0, armLZ: 0, headX: 0.1, face: 'proud'}], f);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [0, 5, 9], t: [-2.8, 4.2, 3], fov: 40}, {f: 22, p: [0.2, 4.8, 1.8], t: [-2.8, 4.1, -1.5], fov: 38}, {f: d, p: [0.4, 4.6, 0.6], t: [-2.8, 4.2, -1.5], fov: 36}]} />
			<Salon f={f} />
			<Seated f={f} skip={0} />
			{/* re-pose Poisson on top (the seated one is hidden behind this one at the same spot) */}
			<Man p={P.poisson} pose={pp} at={[-2.1 * 1.35, 0.01, -1.5]} f={f} calm={0.6} />
		</>
	);
};

// 12  "But Poisson's wife smells a rat." Night apartment; she turns from the window, sniffs, arms crossed.
const Wife: React.FC<ShotProps> = ({f, d, a}) => {
	const wp = pose([{f: 0, rotY: 0.4, armRX: -0.2, face: 'serious'}, {f: a.smells, rotY: 0.4, headX: -0.3, headY: 0.2, armRX: -1.6, armLX: -1.6, armRZ: 0.9, armLZ: -0.9, face: 'serious', ease: 'back'}], f);
	const pp = pose([{f: 0, ...sit(P.poisson, 1.8), rotY: 0.8, armRX: -1.2, face: 'grin'}, {f: a.smells + 6, face: 'shock', headX: -0.1}], f, 2);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [-0.6, 5.0, 7.4], t: [2.2, 4.4, -2.4], fov: 42}, {f: d, p: [0.2, 4.9, 6.0], t: [2.4, 4.6, -2.4], fov: 40}]} />
			<Apartment_ f={f} />
			<Man p={P.wife} pose={wp} at={[2.8, 0, -2.4]} f={f} calm={0.3} />
			<Man p={P.poisson} pose={pp} at={[-3.4, 0, 1.6]} f={f} ph={2} calm={0.4} holdR={<Envelope s={0.6} />} />
		</>
	);
};

// 13  "So Lustig confesses. He's a government man." By the window, voice low; hand on heart.
const Confess: React.FC<ShotProps> = ({f, d, a}) => {
	const lp = pose([{f: 0, rotY: PI / 2, lean: 0.05, armRX: -0.2, face: 'serious'}, {f: 8, lean: 0.18, headX: 0.15, armRX: -1.5, armRZ: 0.7, face: 'sad', ease: 'out'}, {f: a.gov, armRX: -1.1, armRZ: 0.9, headY: -0.2, face: 'talkA'}, {f: a.gov + 12, face: 'talkB'}], f);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [-8.85, 5.0, 14.5], t: [-8.85, 4.2, 0.6], fov: 44}, {f: d, p: [-8.85, 5.0, 12.8], t: [-8.85, 4.3, 0.6], fov: 42}]} />
			<Salon f={f} meeting />
			<Man p={P.lustig} pose={lp} at={[-10.5, 0, 0.6]} f={f} calm={0.2} />
			<Man p={P.poisson} pose={{rotY: -PI / 2, face: 'serious', headX: -0.15}} at={[-7.2, 0, 0.6]} f={f} ph={1} />
		</>
	);
};

// 14  "Underpaid. He needs a little something on the side." Over Poisson's shoulder: the finger rub.
const Rub: React.FC<ShotProps> = ({f, d, a}) => {
	const rub = Math.sin(onTwos(f) * 1.4) * 0.12;
	const lp = pose([{f: 0, rotY: PI / 2 - 0.3, armRX: -0.3, face: 'sad'}, {f: 10, armRX: -1.5 + rub, armRZ: 0.2, headX: 0.1, face: 'smug'}, {f: a.side, armRX: -1.6 + rub, headY: 0.3, face: 'smug'}], f);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [-4.6, 5.6, 4.4], t: [-10.5, 4.4, 0.4], fov: 40}, {f: d, p: [-5.2, 5.5, 3.6], t: [-10.5, 4.5, 0.4], fov: 38}]} />
			<Salon f={f} meeting />
			<Man p={P.lustig} pose={lp} at={[-10.5, 0, 0.6]} f={f} calm={0.2} />
			<Man p={P.poisson} pose={{rotY: -PI / 2, face: 'serious'}} at={[-7.2, 0, 0.6]} f={f} ph={1} />
		</>
	);
};

// 15  "And that's what sells it." Poisson's face: suspicion melts into a grin.
const Sells: React.FC<ShotProps> = ({f, d, a}) => {
	const pp = pose([{f: 0, rotY: -PI / 2 + 0.4, headX: 0.1, face: 'serious'}, {f: a.sells - 2, headX: 0.05, face: 'serious'}, {f: a.sells + 4, headX: -0.1, headZ: 0.12, face: 'grin', ease: 'back'}], f);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [-11.6, 4.2, 5.6], t: [-7.2, 4.0, 0.6], fov: 40}, {f: d, p: [-11.0, 4.1, 4.6], t: [-7.2, 4.0, 0.6], fov: 38}]} />
			<Salon f={f} meeting />
			<Man p={P.poisson} pose={pp} at={[-7.2, 0, 0.6]} f={f} calm={0.2} />
		</>
	);
};

// 16  "Nobody fakes a bribe." Insert: a fat envelope slides across the green leather. Silence + one piano note.
const Bribe: React.FC<ShotProps> = ({f, d}) => {
	const sl = ease(f, 4, 30);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [-1.4, 5.8, 4.6], t: [0.2, 2.9, 0.1], fov: 42}, {f: d, p: [-1.0, 5.2, 3.6], t: [0.2, 2.9, 0.1], fov: 40}]} />
			<Salon f={f} meeting={false} />
			<B size={[6, 0.3, 3.4]} pos={[0, 2.7, 0]} color="#4a2410" />
			<B size={[6.2, 0.08, 3.6]} pos={[0, 2.86, 0]} color="#2a4a2a" />
			<RubberStamp pos={[-2.2, 2.92, -0.9]} down={1} />
			<group position={[-2.4, 2.92, 0.9]}>
				<B size={[0.5, 0.35, 0.5]} pos={[0, 0.17, 0]} color="#2a3a4a" />
			</group>
			<group position={[1.8 - sl * 2.4, 2.94, 0.3]}>
				<B size={[1.6, 0.28, 0.9]} color="#e8dcc0" />
				<Cyl r={0.16} h={0.05} seg={8} pos={[-0.3, 0.16, 0]} color="#9a1e1a" />
				<B size={[1.1, 0.12, 0.6]} pos={[-0.5, 0.12, 0.1]} rot={[0, 0.2, 0]} color="#4a5a7a" />
				<B size={[1.62, 0.02, 0.3]} pos={[0, 0.15, 0]} color="#c8a23a" shadow={false} />
				{/* Poisson's hand on it: fingers, thumb, white cuff, light sleeve */}
				<B size={[0.7, 0.22, 0.55]} pos={[0.55, 0.22, 0]} color="#ecc4a0" />
				{[-0.18, -0.06, 0.06, 0.18].map((z) => (
					<B key={z} size={[0.36, 0.14, 0.1]} pos={[0.08, 0.2, z]} color="#e4b894" shadow={false} />
				))}
				<B size={[0.3, 0.14, 0.12]} pos={[0.4, 0.24, 0.33]} rot={[0, -0.6, 0]} color="#e4b894" shadow={false} />
				<B size={[0.25, 0.5, 0.7]} pos={[1.0, 0.25, 0]} color="#f2efe6" />
				<B size={[1.6, 0.7, 0.85]} pos={[1.9, 0.3, 0]} color="#9a947e" />
			</group>
		</>
	);
};

// 17  "Poisson pays for the tower, and the bribe." Top-down: two piles of francs pushed over.
const Pays: React.FC<ShotProps> = ({f, d, a}) => {
	const p1 = ease(f, 4, 20);
	const p2 = ease(f, a.bribe - 2, a.bribe + 12);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [0, 9.4, 1.6], t: [0, 2.9, 0], fov: 40}, {f: d, p: [0, 8.2, 1.2], t: [0, 2.9, 0], fov: 38}]} />
			<Salon f={f} meeting={false} />
			<B size={[6, 0.3, 3.4]} pos={[0, 2.7, 0]} color="#4a2410" />
			<B size={[6.2, 0.08, 3.6]} pos={[0, 2.86, 0]} color="#2a4a2a" />
			<group position={[2.2 - p1 * 2.4, 2.92, -0.5]}>
				{[0, 1, 2, 3].map((k) => (
					<group key={k} position={[(k % 2) * 1.3, 0, Math.floor(k / 2) * 0.65]}>
						<Francs n={8} />
					</group>
				))}
			</group>
			{f >= a.bribe - 2 ? (
				<group position={[2.4 - p2 * 1.6, 2.92, 1.0]}>
					<Envelope seal={false} s={1.2} />
					<group position={[0, 0.06, 0]}>
						<Francs n={3} />
					</group>
				</group>
			) : null}
			<B size={[1.2, 0.5, 1]} pos={[-2.4, 3.1, 1.2]} color="#c8a24a" />
		</>
	);
};

// 18  "Lustig catches a train to Vienna with a suitcase of cash." Night platform: he boards; the train pulls out.
const Train: React.FC<ShotProps> = ({f, d, a}) => {
	const st = walkP(P.lustig, f, 0, 34, [3, 8], [-3.4, 2], {armRX: -0.2, face: 'smug'});
	const tx = interpolate(f, [a.cash - 10, d + 20], [0, -16], clamp);
	const boarded = f > 40;
	const lid = ease(f, 52, 62) * (f < a.cash + 30 ? 1 : 1);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [9, 5.6, 14], t: [-2, 4.2, 2], fov: 44}, {f: d, p: [8, 5.0, 10], t: [-4, 4.8, -2], fov: 42}]} />
			<Station f={f} trainX={tx} />
			{!boarded ? <Man p={P.lustig} pose={st} at={[0, 1.7, 0]} f={f} holdR={<group position={[0, -0.9, 0.2]} scale={0.45}><Suitcase /></group>} /> : null}
			{boarded ? (
				<group position={[-4.3, 5.2, 2 + tx]}>
					{/* in the lit window: lid up, the cash */}
					<group scale={0.6}>
						<Suitcase open={lid} />
					</group>
				</group>
			) : null}
			<Man p={P.conductor} pose={{rotY: -0.8, armRX: -2.4, armRZ: -0.3, face: 'talkA'}} at={[2, 1.7, -6]} f={f} ph={3} />
		</>
	);
};

// 19  "And Poisson? Too embarrassed to tell the police." Alone under the tower at nightfall, hat in hands.
const Alone: React.FC<ShotProps> = ({f, d, a}) => {
	const pp = pose([{f: 0, rotY: 0.2, armRX: -0.9, armLX: -0.9, headX: 0.1, face: 'sad'}, {f: a.too, headX: 0.45, headY: -0.3, face: 'sad'}], f);
	const hatLook = {...P.poisson.look, hat: undefined};
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [3, 3.2, 26], t: [0, 9, -8], fov: 48}, {f: d, p: [2.4, 3.0, 20], t: [0, 9.6, -8], fov: 48}]} />
			<ChampDeMars f={f} mode="night" />
			<Who look={hatLook} h={P.poisson.h} pose={life(pp, f, 0, 0.3)} at={[0, 0, 0]} holdR={<group position={[0.4, -0.3, 0.3]} rotation={[0.8, 0, 0]}><Cyl r={0.7} h={0.45} seg={8} color="#5a3e26" /><Cyl r={0.95} h={0.05} seg={10} pos={[0, -0.22, 0]} color="#5a3e26" /></group>} />
		</>
	);
};

// 20  "Later, Lustig tries it again." Same handshake, a new buyer, a new SOLD tag.
const Again2: React.FC<ShotProps> = ({f, a}) => <Handshake f={f} buyer={P.dealer5} tagAt={a.again} cam="low" />;

// 21  "This time, a dealer calls the police…" Gendarmes burst out of the post.
const Police: React.FC<ShotProps> = ({f, d, a}) => {
	const g1 = walkP(P.gendarme, f, a.calls, a.calls + 30, [0.6, 0.8], [-1.5, 9], {face: 'serious'});
	const g2 = walkP(P.gendarme2, f, a.calls + 5, a.calls + 35, [-0.6, 0.8], [2, 9.5], {face: 'shock'}, 2);
	const dp = pose([{f: 0, rotY: PI, armRX: -2.6, armRZ: -0.2, face: 'talkA'}, {f: a.calls, rotY: PI * 0.75, armRX: -2.0, armRZ: -0.8, face: 'serious'}], f);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [-3, 4.6, 24], t: [0.5, 4.4, 2], fov: 46}, {f: d, p: [-2.4, 4.2, 21], t: [0.5, 4.0, 3], fov: 46}]} />
			<PolicePost f={f} />
			<Man p={P.dealer5} pose={dp} at={[4.4, 0, 4]} f={f} />
			{f >= a.calls ? (
				<>
					<Man p={P.gendarme} pose={g1} at={[0, 0, 0]} f={f} />
					<Man p={P.gendarme2} pose={g2} at={[0, 0, 0]} f={f} ph={2} />
				</>
			) : null}
		</>
	);
};

// 22  "…and Lustig flees to America." Liner deck in the fog; the statue looms; ship's horn.
const Ship: React.FC<ShotProps> = ({f, d}) => {
	const lp = pose([{f: 0, rotY: PI / 2 + 0.3, armRX: -0.6, armLX: -0.6, face: 'smug'}, {f: 20, headY: -0.3, armRX: -1.2, armRZ: 0.6, face: 'smile'}], f);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [-1.5, 6.0, 12], t: [22, 8, -40], fov: 50}, {f: d, p: [-0.8, 6.0, 10], t: [26, 10, -50], fov: 48}]} />
			<ShipDeck f={f} />
			<Man p={P.lustig} pose={lp} at={[5.6, 0.2, -1.5]} f={f} calm={0.4} holdR={<group position={[0, -0.6, 0.3]} scale={0.4}><Suitcase /></group>} />
		</>
	);
};

// 23  "There, he borrows fifty thousand dollars from Al Capone…" Capone slides the stacks across the desk.
const Borrow: React.FC<ShotProps> = ({f, d, a}) => {
	const slide = ease(f, a.borrows, a.borrows + 18);
	const cp = pose([{f: 0, ...sit(P.capone, 1.6), armRX: -1.0, armLX: -1.0, face: 'serious'}, {f: a.borrows, armRX: -1.6, armLX: -1.6, lean: 0.15, face: 'smug', ease: 'out'}, {f: a.capone, armRX: -1.1, armLX: -1.1, lean: 0, headY: 0.3, face: 'serious'}], f);
	const lp = pose([{f: 0, rotY: PI, armRX: -0.3, face: 'smile'}, {f: a.borrows + 18, armRX: -1.3, face: 'grin'}], f, 1);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [6.5, 7.0, 9.5], t: [0, 3.8, -3.4], fov: 44}, {f: d, p: [5.2, 6.4, 7.8], t: [0, 4.0, -3.4], fov: 42}]} />
			<CaponeOffice f={f} />
			<Man p={P.capone} pose={cp} at={[0, 0, -5.6]} f={f} calm={0.4} />
			<Man p={P.guard} pose={{rotY: 0.4, armRX: -0.3, armLX: -0.3, face: 'serious'}} at={[-7, 0, -6.2]} f={f} ph={2} calm={0.3} />
			<Man p={P.lustig} pose={lp} at={[1.0, 0, 2.6]} f={f} ph={1} calm={0.4} />
			<group position={[0, 3.05, -3.6 + slide * 2.2]}>
				{Array.from({length: 5}, (_, k) => (
					<group key={k} position={[-1.6 + k * 0.8, 0, 0]}>
						<CashStack n={9} />
					</group>
				))}
			</group>
		</>
	);
};

// 24  "…and gives it all back." Two months later (calendar flips): the same stacks, untouched, slid back.
const GiveBack: React.FC<ShotProps> = ({f, d}) => {
	const back = ease(f, 6, 22);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [0.8, 6.6, 1.8], t: [0, 3.1, -2.4], fov: 40}, {f: d, p: [0.5, 6.0, 1.0], t: [0, 3.1, -2.6], fov: 38}]} />
			<CaponeOffice f={f} />
			<group position={[0, 3.05, -1.4 - back * 1.6]}>
				{Array.from({length: 5}, (_, k) => (
					<group key={k} position={[-1.6 + k * 0.8, 0, 0]}>
						<CashStack n={9} />
					</group>
				))}
				<B size={[0.9, 0.4, 0.5]} pos={[0, 0.2, 1.0]} color="#dab48e" />
				<B size={[1.4, 0.6, 0.9]} pos={[0, 0.3, 1.8]} color="#2c2c36" />
			</group>
		</>
	);
};

// 25  "Capone rewards his honesty with five thousand." Capone laughs and peels off a stack.
const Reward: React.FC<ShotProps> = ({f, d, a}) => {
	const cp = pose([{f: 0, ...sit(P.capone, 1.6), armRX: -1.0, armLX: -1.0, face: 'shock'}, {f: 12, headX: -0.25, armRX: -1.4, face: 'grin', ease: 'back'}, {f: a.five, armRX: -1.9, armRZ: -0.3, lean: 0.2, headX: 0, face: 'grin'}], f);
	const c = P.capone;
	const at: V3 = [0, 0, -5.6];
	const h = hand(c, cp, 'R', at);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [-1.4, 5.8, 1.4], t: [0, 5.0, -5.6], fov: 40}, {f: d, p: [-1.2, 5.6, 0.2], t: [0, 5.0, -5.4], fov: 38}]} />
			<CaponeOffice f={f} />
			<Man p={c} pose={cp} at={at} f={f} calm={0.2} />
			{f >= a.five - 6 ? (
				<group position={[h[0], h[1] - 0.2, h[2]]}>
					<CashStack n={5} />
				</group>
			) : null}
		</>
	);
};

// 26  "The Secret Service finally catches him printing fake money." The press runs; the door bursts open.
const Raid: React.FC<ShotProps> = ({f, d, a}) => {
	const door = ease(f, a.catches - 4, a.catches + 4);
	const lp = pose([{f: 0, rotY: 0.3, armRX: -1.2, armLX: -1.2, headX: 0.3, face: 'smug'}, {f: a.catches + 2, rotY: -0.9, armRX: -2.8, armLX: -2.8, armRZ: -0.4, armLZ: 0.4, headX: -0.1, face: 'shock', ease: 'back'}], f);
	const ag1 = walkP(P.agent1, f, a.catches + 2, a.catches + 22, [-10, 4], [-6, 3], {armRX: -1.6, face: 'serious'});
	const ag2 = walkP(P.agent2, f, a.catches + 7, a.catches + 27, [-10, 5], [-6.4, 6], {armRX: -1.6, face: 'serious'}, 1);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [5.0, 6.4, 12.5], t: [0, 4, -2], fov: 46}, {f: a.catches, p: [4.6, 6.2, 12], t: [-2, 4, 0], fov: 48}, {f: d, p: [4.2, 6.0, 11.5], t: [-3.6, 4, 1.5], fov: 48}]} shake={{at: a.catches, amp: 0.25, len: 12}} />
			<Basement f={f} door={door} run={f < a.catches} />
			<Man p={P.lustig} pose={lp} at={[1.6, 0, -0.4]} f={f} calm={0.2} holdR={f < a.catches ? <group position={[0, -0.1, 0.4]}><FakeBill /></group> : undefined} />
			{f > a.catches ? (
				<>
					<Man p={P.agent1} pose={ag1} at={[0, 0, 0]} f={f} />
					<Man p={P.agent2} pose={ag2} at={[0, 0, 0]} f={f} ph={1} />
				</>
			) : null}
		</>
	);
};

// 27  "Twenty years." The cell door slams.
const Years: React.FC<ShotProps> = ({f, d, a}) => {
	const door = 1 - ease(f, 0, a.years - 2);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [2, 4.6, -2.4], t: [0, 4.4, 4.8], fov: 46}, {f: d, p: [1.8, 4.5, -2.0], t: [0, 4.4, 4.8], fov: 46}]} shake={{at: a.years, amp: 0.2, len: 10}} />
			<Cell f={f} door={door} />
			<Man p={P.lustig} pose={{rotY: PI, armRX: -0.2, headX: 0.15, face: 'serious'}} at={[0.5, 0, 2.6]} f={f} calm={0.3} />
		</>
	);
};

// 28  "Alcatraz." The rock in the fog, the lighthouse sweeping.
const Rock: React.FC<ShotProps> = ({f, d}) => (
	<>
		<Cam2 f={f} k={[{f: 0, p: [-30, 10, 70], t: [0, 14, -60], fov: 46}, {f: d, p: [-24, 10, 58], t: [0, 15, -60], fov: 46}]} />
		<Alcatraz f={f} />
	</>
);

// 29  "He died a prisoner in 1947." Old Lustig on his cot under the high window; slow push.
const Old: React.FC<ShotProps> = ({f, d}) => {
	const op = pose([{f: 0, ...sit(P.oldLustig, 2.2), rotY: 0.5, armRX: -0.9, armLX: -0.9, headX: 0.35, face: 'sad'}, {f: 30, headX: -0.25, headY: 0.4, face: 'closed'}], f);
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [3.6, 5.4, 4.6], t: [-3.2, 4.2, -0.6], fov: 46}, {f: d, p: [2.6, 5.2, 3.4], t: [-3.2, 4.3, -0.6], fov: 44}]} />
			<Cell f={f} />
			<Man p={P.oldLustig} pose={op} at={[-3.4, 0, -0.4]} f={f} calm={0.2} />
		</>
	);
};

// 30  "His death certificate lists his job as: apprentice salesman." The form; the words type out; the tiny tower.
const Cert: React.FC<ShotProps> = ({f, d, a}) => {
	const typed = f < a.app ? 0 : Math.min(1, pop(f, a.app, 160));
	return (
		<>
			<Cam2 f={f} k={[{f: 0, p: [0.2, 14.0, 5.4], t: [0.1, 2.6, -0.6], fov: 42}, {f: a.app, p: [0.4, 8.0, 3.4], t: [0.5, 2.6, 0.0], fov: 40}, {f: d, p: [0.5, 6.6, 2.8], t: [0.6, 2.6, 0.2], fov: 38}]} />
			<RecordsDesk f={f} />
			<group position={[0, 2.63, 0]} rotation={[0, 0.05, 0]}>
				<Certificate typed={typed} />
			</group>
		</>
	);
};

// ---------------- edit: shots, grades, transitions ----------------
type Tr = 'cut' | 'fade' | 'whip' | 'zoom' | 'dip' | 'flash';
type ShotDef = {at: number; C: React.FC<ShotProps>; a?: (from: number) => Record<string, number>; look: CinePreset; tr: Tr};
const rel = (from: number, t: number) => sec(t) - from;
const cut = (s: number) => Math.max(0, sec(s) - 2);
const SHOTS: ShotDef[] = [
	{at: 0, C: Hook, look: 'golden', tr: 'cut', a: (fr) => ({sold: rel(fr, W(0, 4).s)})},
	{at: cut(L(1).s), C: Again, look: 'golden', tr: 'whip', a: (fr) => ({again: rel(fr, W(1, 7).s)})},
	{at: cut(L(2).s), C: Paris, look: 'golden', tr: 'dip'},
	{at: cut(L(3).s), C: Rust, look: 'golden', tr: 'cut', a: (fr) => ({costs: rel(fr, W(3, 6).s)})},
	{at: cut(L(4).s), C: Cafe5, look: 'noon', tr: 'fade', a: (fr) => ({name: rel(fr, W(4, 2).s), opp: rel(fr, W(4, 6).s)})},
	{at: cut(L(5).s), C: Forge, look: 'interior', tr: 'whip', a: (fr) => ({stamp: rel(fr, W(5, 3).s), invites: rel(fr, W(5, 5).s)})},
	{at: cut(W(5, 10).s), C: Meeting, look: 'interior', tr: 'fade'},
	{at: cut(L(6).s), C: Pitch, look: 'interior', tr: 'cut', a: (fr) => ({selling: rel(fr, W(6, 6).s)})},
	{at: cut(W(6, 8).s), C: Slice, look: 'golden', tr: 'zoom', a: (fr) => ({scrap: rel(fr, W(7, 1).s)})},
	{at: cut(L(8).s), C: Scan, look: 'interior', tr: 'cut'},
	{at: cut(L(9).s), C: Mark, look: 'interior', tr: 'cut', a: (fr) => ({desp: rel(fr, W(9, 4).s)})},
	{at: cut(L(10).s), C: Wife, look: 'night', tr: 'dip', a: (fr) => ({smells: rel(fr, W(10, 3).s)})},
	{at: cut(L(11).s), C: Confess, look: 'interior', tr: 'fade', a: (fr) => ({gov: rel(fr, W(12, 2).s)})},
	{at: cut(L(13).s), C: Rub, look: 'interior', tr: 'cut', a: (fr) => ({side: rel(fr, W(14, 7).s)})},
	{at: cut(L(15).s), C: Sells, look: 'interior', tr: 'cut', a: (fr) => ({sells: rel(fr, W(15, 3).s)})},
	{at: cut(L(16).s), C: Bribe, look: 'interior', tr: 'cut'},
	{at: cut(L(17).s), C: Pays, look: 'interior', tr: 'cut', a: (fr) => ({bribe: rel(fr, W(17, 7).s)})},
	{at: cut(L(18).s), C: Train, look: 'night', tr: 'whip', a: (fr) => ({cash: rel(fr, W(18, 10).s)})},
	{at: cut(L(19).s), C: Alone, look: 'night', tr: 'dip', a: (fr) => ({too: rel(fr, L(20).s)})},
	{at: cut(L(21).s), C: Again2, look: 'golden', tr: 'whip', a: (fr) => ({again: rel(fr, W(21, 4).s)})},
	{at: cut(L(22).s), C: Police, look: 'noon', tr: 'cut', a: (fr) => ({calls: rel(fr, W(22, 4).s)})},
	{at: cut(W(22, 7).s), C: Ship, look: 'noon', tr: 'whip'},
	{at: cut(L(23).s), C: Borrow, look: 'night', tr: 'dip', a: (fr) => ({borrows: rel(fr, W(23, 2).s), capone: rel(fr, W(23, 8).s)})},
	{at: cut(W(23, 10).s), C: GiveBack, look: 'night', tr: 'cut'},
	{at: cut(L(24).s), C: Reward, look: 'night', tr: 'cut', a: (fr) => ({five: rel(fr, W(24, 5).s)})},
	{at: cut(L(25).s), C: Raid, look: 'interior', tr: 'whip', a: (fr) => ({catches: rel(fr, W(25, 4).s)})},
	{at: cut(L(26).s), C: Years, look: 'night', tr: 'cut', a: (fr) => ({years: rel(fr, W(26, 1).s)})},
	{at: cut(L(27).s), C: Rock, look: 'noon', tr: 'dip'},
	{at: cut(L(28).s), C: Old, look: 'night', tr: 'fade'},
	{at: cut(L(29).s), C: Cert, look: 'interior', tr: 'dip', a: (fr) => ({app: rel(fr, W(29, 7).s)})},
];
const TLEN: Record<Tr, number> = {cut: 0, fade: 10, whip: 8, zoom: 8, dip: 12, flash: 6};

const layerStyle = (i: number, g: number): React.CSSProperties => {
	const s = SHOTS[i];
	const next = SHOTS[i + 1];
	const filters: string[] = [];
	let tx = 0;
	let sc = 1;
	let op = 1;
	const tin = TLEN[s.tr];
	if (tin && g < s.at + tin / 2) {
		const p = Math.min(1, Math.max(0, (g - (s.at - tin / 2)) / tin));
		const e = Easing.inOut(Easing.cubic)(p);
		if (s.tr === 'fade') op = e;
		if (s.tr === 'whip') ((tx = (1 - e) * 100), filters.push(`blur(${(1 - e) * 18}px)`));
		if (s.tr === 'zoom') ((sc = 0.75 + 0.25 * e), (op = e), filters.push(`blur(${(1 - e) * 10}px)`));
		if (s.tr === 'dip') ((op = p > 0.5 ? 1 : 0), filters.push(`brightness(${Math.max(0, p * 2 - 1)})`));
		if (s.tr === 'flash') filters.push(`brightness(${1 + (1 - p) * 4})`);
	}
	if (next && TLEN[next.tr] && g > next.at - TLEN[next.tr] / 2) {
		const q = Math.min(1, Math.max(0, (g - (next.at - TLEN[next.tr] / 2)) / TLEN[next.tr]));
		const e = Easing.inOut(Easing.cubic)(q);
		if (next.tr === 'whip') ((tx = -e * 100), filters.push(`blur(${e * 18}px)`));
		if (next.tr === 'zoom') ((sc = 1 + 0.5 * e), filters.push(`blur(${e * 10}px)`));
		if (next.tr === 'dip') filters.push(`brightness(${Math.max(0, 1 - q * 2)})`);
		if (next.tr === 'flash') filters.push(`brightness(${1 + q * 4})`);
	}
	const st: React.CSSProperties = {opacity: op, transform: `translateX(${tx}%) scale(${sc})`};
	if (filters.length) st.filter = filters.join(' ');
	return st;
};

const ShotLayer: React.FC<{i: number; start: number}> = ({i, start}) => {
	const lf = useCurrentFrame();
	const g = start + lf;
	const def = SHOTS[i];
	const to = SHOTS[i + 1]?.at ?? LUSTIG_FRAMES;
	const C = def.C;
	const f = g - def.at;
	return (
		<AbsoluteFill style={layerStyle(i, g)}>
			<ThreeCanvas width={1080} height={1920} shadows="soft" dpr={1}>
				<C f={f} d={to - def.at} a={def.a ? def.a(def.at) : {}} g={g} />
				<PS1Pass levels={24} />
				<CineGrade preset={def.look} frame={g} />
			</ThreeCanvas>
		</AbsoluteFill>
	);
};

// ---------------- sound ----------------
type Cue = {t: number; file: string; vol?: number};
const CUES: Cue[] = [
	// hook: open-air Paris + a hit on each SOLD tag; the jazz bed enters at "Paris."
	{t: 0, file: 'street', vol: 0.45},
	{t: 0, file: 'wind', vol: 0.15},
	{t: W(0, 4).s, file: 'stamp', vol: 0.55},
	{t: W(0, 4).s + 0.05, file: 'thud', vol: 0.4},
	{t: W(1, 7).s, file: 'stamp', vol: 0.6},
	{t: W(1, 7).s + 0.05, file: 'thud', vol: 0.45},
	{t: L(2).s - 0.2, file: 'bed_lustig', vol: 0.3},
	...SHOTS.slice(1).map((s) => ({t: s.at / FPS, file: s.tr === 'whip' ? 'whoosh' : 'swish', vol: s.tr === 'whip' ? 0.18 : 0.06})),
	{t: L(2).s, file: 'birds', vol: 0.25},
	{t: L(3).s, file: 'wind', vol: 0.35},
	{t: L(3).s + 0.5, file: 'creak', vol: 0.3},
	{t: L(4).s, file: 'street', vol: 0.35},
	{t: W(4, 6).s - 0.2, file: 'paper', vol: 0.45},
	{t: W(5, 3).s, file: 'stamp', vol: 0.6},
	{t: W(5, 5).s, file: 'flip', vol: 0.3},
	{t: W(5, 10).s, file: 'bar_ambience', vol: 0.18},
	{t: W(6, 6).s - 0.1, file: 'paper', vol: 0.4},
	{t: W(6, 8).s + 0.1, file: 'clang', vol: 0.35},
	{t: W(7, 1).s, file: 'ding', vol: 0.35},
	{t: L(9).s + 0.3, file: 'creak', vol: 0.2},
	{t: L(10).s, file: 'tick', vol: 0.3},
	{t: L(10).s + 0.5, file: 'tick', vol: 0.3},
	{t: L(10).s + 1.0, file: 'tick', vol: 0.3},
	{t: L(10).s + 1.5, file: 'tick', vol: 0.3},
	{t: W(10, 3).s, file: 'sting', vol: 0.35},
	{t: L(16).s - 0.1, file: 'slide', vol: 0.5},
	{t: L(16).s + 0.05, file: 'piano', vol: 0.55},
	{t: L(17).s + 0.3, file: 'riffle', vol: 0.5},
	{t: W(17, 7).s, file: 'riffle', vol: 0.5},
	{t: L(18).s, file: 'steam', vol: 0.45},
	{t: W(18, 10).s, file: 'whistle', vol: 0.3},
	{t: L(19).s, file: 'wind', vol: 0.3},
	{t: L(19).s + 0.4, file: 'crickets', vol: 0.15},
	{t: W(21, 4).s, file: 'stamp', vol: 0.55},
	{t: L(22).s, file: 'street', vol: 0.35},
	{t: W(22, 4).s, file: 'slam', vol: 0.45},
	{t: W(22, 4).s + 0.2, file: 'step', vol: 0.4},
	{t: W(22, 4).s + 0.5, file: 'step', vol: 0.4},
	{t: W(22, 7).s, file: 'shiphorn', vol: 0.5},
	{t: W(22, 7).s + 0.3, file: 'gulls', vol: 0.3},
	{t: L(23).s, file: 'rain', vol: 0.15},
	{t: W(23, 2).s + 0.1, file: 'slide', vol: 0.45},
	{t: W(23, 10).s + 0.1, file: 'slide', vol: 0.45},
	{t: W(24, 0).s + 0.3, file: 'grunt', vol: 0.25},
	{t: W(24, 5).s, file: 'riffle', vol: 0.55},
	{t: L(25).s, file: 'press', vol: 0.45},
	{t: W(25, 4).s, file: 'slam', vol: 0.65},
	{t: W(25, 4).s + 0.05, file: 'hit', vol: 0.35},
	{t: W(26, 1).s, file: 'clang', vol: 0.7},
	{t: W(26, 1).s + 0.02, file: 'slam', vol: 0.5},
	{t: L(27).s, file: 'gulls', vol: 0.3},
	{t: L(27).s, file: 'wind', vol: 0.35},
	{t: L(28).s, file: 'wind', vol: 0.2},
	{t: W(29, 7).s, file: 'type', vol: 0.45},
	{t: W(29, 7).s + 0.12, file: 'type', vol: 0.45},
	{t: W(29, 7).s + 0.24, file: 'type', vol: 0.45},
	{t: W(29, 8).s, file: 'type', vol: 0.45},
	{t: W(29, 8).s + 0.14, file: 'type', vol: 0.45},
	{t: W(29, 8).s + 0.4, file: 'bell', vol: 0.4},
	{t: W(29, 8).s + 0.6, file: 'lowtone', vol: 0.55},
];

export const Lustig: React.FC = () => {
	const font = useBlockFont();
	if (!font) return null;
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			{SHOTS.map((s, i) => {
				const start = Math.max(0, s.at - TLEN[s.tr] / 2);
				const next = SHOTS[i + 1];
				const end = next ? next.at + TLEN[next.tr] / 2 : LUSTIG_FRAMES;
				return (
					<Sequence key={i} from={start} durationInFrames={Math.max(1, Math.round(end - start))}>
						<ShotLayer i={i} start={start} />
					</Sequence>
				);
			})}
			<CaptionsFor timing={T} />
			<Audio src={staticFile('vo/lustig.wav')} />
			{CUES.map((c, i) => (
				<Sequence key={`a${i}`} from={Math.max(0, Math.round(c.t * FPS))} layout="none">
					<Audio src={staticFile(`sfx/${c.file}.wav`)} volume={c.vol ?? 1} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
