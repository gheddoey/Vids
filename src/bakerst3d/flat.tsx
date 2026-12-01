// Robert's flat (London, 1971) as a real 3D toon set + the street outside. Units: metres. y up.
import React from 'react';
import * as THREE from 'three';
import {glow, INK3, TBox, TCyl, TPanel, TSphere, V3} from '../toon3d/kit';
import {rnd} from '../toon/Actors';

export type FlatTex = Record<'wall' | 'floor' | 'brick' | 'radio' | 'city' | 'qsl' | 'clock' | 'facadeWin' | 'facadeLit', THREE.Texture>;
export const RW = 2.6, RD = 2.4, RH = 2.8; // half width, half depth, height
const HX = 0.6, HY0 = 1.0, HY1 = 2.3; // front window hole

/** A wall slab (in the XY plane at depth z) with a rectangular hole. */
const HoleWall: React.FC<{z: number; t: number; x0: number; x1: number; y0: number; y1: number; hx0: number; hx1: number; hy0: number; hy1: number; color: string; map?: THREE.Texture; ol?: number; tile?: number}> = ({z, t, x0, x1, y0, y1, hx0, hx1, hy0, hy1, color, map, ol = 0, tile = 1}) => {
	const seg = (a: number, b: number, c: number, d: number, k: number) => <TBox key={k} pos={[(a + b) / 2, (c + d) / 2, z]} size={[b - a, d - c, t]} color={color} map={map} ol={ol} tile={map ? tile : undefined} />;
	return (
		<>
			{seg(x0, hx0, y0, y1, 1)}
			{seg(hx1, x1, y0, y1, 2)}
			{seg(hx0, hx1, y0, hy0, 3)}
			{seg(hx0, hx1, hy1, y1, 4)}
		</>
	);
};
const SashFrame: React.FC<{pos: V3; w: number; h: number; c?: string}> = ({pos, w, h, c = '#efe9dc'}) => (
	<group position={pos}>
		<TBox pos={[-w / 2, 0, 0]} size={[0.08, h, 0.12]} color={c} />
		<TBox pos={[w / 2, 0, 0]} size={[0.08, h, 0.12]} color={c} />
		<TBox pos={[0, h / 2, 0]} size={[w + 0.08, 0.08, 0.12]} color={c} />
		<TBox pos={[0, -h / 2, 0.05]} size={[w + 0.24, 0.07, 0.24]} color={c} />
		<TBox pos={[0, 0.05, 0]} size={[w, 0.05, 0.08]} color={c} />
		<TBox pos={[0, 0, 0]} size={[0.04, h, 0.06]} color={c} ol={0.01} />
	</group>
);

export const Flat: React.FC<{f: number; tex: FlatTex; outside?: boolean; needle?: number; rings?: number; rec?: number; phoneUp?: boolean}> = ({f, tex, outside = true, needle, rings, rec = 0, phoneUp = false}) => {
	const books = React.useMemo(() => Array.from({length: 4 * 11}, (_, i) => ({r: Math.floor(i / 11), c: i % 11, h: 0.24 + rnd(i) * 0.1, col: ['#7a2a2a', '#2f5a8a', '#c9a24a', '#3f7a4a', '#5a3a6a', '#b8643a'][Math.floor(rnd(i + 9) * 6)]})), []);
	return (
		<group>
			{/* ---------------- shell */}
			<TBox pos={[0, -0.05, 0]} size={[RW * 2, 0.1, RD * 2]} color="#ffffff" map={tex.floor} ol={0} tile={1.2} />
			<TBox pos={[0, RH + 0.05, 0]} size={[RW * 2, 0.1, RD * 2]} color="#d8cdb0" ol={0} />
			<HoleWall z={-RD - 0.1} t={0.2} x0={-RW} x1={RW} y0={0} y1={RH} hx0={-0.7} hx1={0.7} hy0={1.0} hy1={2.3} color="#ffffff" map={tex.wall} />
			{[-1, 1].map((sd) => (
				<TBox key={sd} pos={[sd * (RW + 0.1), RH / 2, 0]} size={[0.2, RH, RD * 2 + 0.4]} color="#ffffff" map={tex.wall} ol={0} tile={1} />
			))}
			{/* skirting + picture rail */}
			{[-1, 1].map((sd) => <TBox key={sd} pos={[sd * (RW - 0.02), 0.08, 0]} size={[0.04, 0.16, RD * 2]} color="#5a3a24" ol={0.008} />)}
			<TBox pos={[0, 0.08, -RD + 0.02]} size={[RW * 2, 0.16, 0.04]} color="#5a3a24" ol={0.008} />
			<TBox pos={[0, 2.35, -RD + 0.02]} size={[RW * 2, 0.05, 0.04]} color="#c9a24a" ol={0.008} />
			{/* front wall: wallpaper inside, brick facade outside (wide) */}
			<HoleWall z={RD + 0.03} t={0.06} x0={-RW} x1={RW} y0={0} y1={RH} hx0={-HX} hx1={HX} hy0={HY0} hy1={HY1} color="#ffffff" map={tex.wall} />
			<HoleWall z={RD + 0.2} t={0.28} x0={-7} x1={7} y0={0} y1={7.5} hx0={-HX} hx1={HX} hy0={HY0} hy1={HY1} color="#ffffff" map={tex.brick} tile={1.2} />
			<SashFrame pos={[0, (HY0 + HY1) / 2, RD + 0.3]} w={HX * 2} h={HY1 - HY0} />
			{/* ---------------- back window + night city */}
			<SashFrame pos={[0, 1.65, -RD + 0.02]} w={1.4} h={1.3} />
			<TPanel pos={[0, 1.8, -RD - 4]} w={10} h={6} map={tex.city} basic />
			{[-1, 1].map((sd) => (
				<group key={sd} position={[sd * 0.95, 1.6, -RD + 0.1]}>
					<TBox size={[0.42, 1.9, 0.06]} color="#c98a4a" ol={0.012} />
					{[-0.12, 0, 0.12].map((x) => <TBox key={x} pos={[x, 0, 0.035]} size={[0.03, 1.88, 0.01]} color="#a86a3a" ol={0} />)}
				</group>
			))}
			<TBox pos={[0, 2.62, -RD + 0.08]} size={[2.4, 0.05, 0.05]} color="#5a3a24" ol={0.01} />
			{/* ---------------- desk + radio station (the hero) */}
			<group position={[-0.4, 0, -1.1]}>
				<TBox pos={[0, 0.76, 0]} size={[1.9, 0.05, 0.82]} color="#7a5034" />
				<TBox pos={[0, 0.39, 0.39]} size={[1.9, 0.7, 0.04]} color="#5a3a24" />
				{[-0.9, 0.9].map((x) => <TBox key={x} pos={[x, 0.37, 0]} size={[0.06, 0.74, 0.78]} color="#5a3a24" />)}
				{[-0.45, 0.45].map((x) => (
					<group key={x}>
						<TBox pos={[x, 0.55, 0.42]} size={[0.7, 0.22, 0.02]} color="#6a4430" ol={0.008} />
						<TBox pos={[x, 0.55, 0.44]} size={[0.14, 0.03, 0.02]} color="#c9a24a" ol={0.006} />
					</group>
				))}
				{/* radio */}
				<group position={[-0.55, 0.785, 0.05]} rotation={[0, 0.45, 0]}>
					<RadioSet f={f} tex={tex.radio} needle={needle} rings={rings} />
				</group>
				{/* microphone */}
				<group position={[0.28, 0.785, 0.22]}>
					<TCyl pos={[0, 0.015, 0]} r={0.08} h={0.03} color="#2a2a30" ol={0.01} />
					<TCyl pos={[0, 0.16, 0]} r={0.012} h={0.28} color="#8a8e96" ol={0.008} />
					<TCyl pos={[0, 0.36, 0]} r={0.045} h={0.13} color="#c4c9d0" ol={0.01} />
					<TSphere pos={[0, 0.43, 0]} r={0.045} color="#c4c9d0" ol={0.01} />
				</group>
				{/* logbook + pencil */}
				<group position={[-0.05, 0.79, 0.2]} rotation={[0, -0.15, 0]}>
					<TBox size={[0.42, 0.025, 0.3]} color="#f2ead6" ol={0.008} />
					<TBox pos={[0, -0.01, 0]} size={[0.44, 0.012, 0.32]} color="#7a2a1a" ol={0.006} />
					<TBox pos={[0.05, 0.02, 0.02]} size={[0.18, 0.012, 0.012]} color="#e8c35a" ol={0.004} />
				</group>
				{/* reel-to-reel tape recorder (lies flat, reels on top) */}
				<group position={[0.5, 0.785, 0.08]} rotation={[0, -0.2, 0]}>
					<TapeDeck f={f} rec={rec} />
				</group>
				{/* telephone */}
				<group position={[0.05, 0.785, -0.28]} rotation={[0, 0.3, 0]}>
					<Phone lifted={phoneUp} />
				</group>
				{/* desk lamp */}
				<group position={[0.78, 0.785, -0.2]}>
					<TCyl pos={[0, 0.02, 0]} r={0.09} h={0.04} color="#2f6e4a" ol={0.01} />
					<TBox pos={[-0.03, 0.2, 0]} rot={[0, 0, 0.25]} size={[0.025, 0.36, 0.025]} color="#2f6e4a" ol={0.008} />
					<TBox pos={[-0.02, 0.42, 0.06]} rot={[0.9, 0, 0]} size={[0.025, 0.3, 0.025]} color="#2f6e4a" ol={0.008} />
					<TCyl pos={[0, 0.48, 0.2]} rot={[1.1, 0, 0]} r={0.11} r2={0.04} h={0.16} color="#2f6e4a" ol={0.01} />
					<mesh position={[0, 0.43, 0.24]} material={glow('#fff3c8')}>
						<sphereGeometry args={[0.035, 12, 8]} />
					</mesh>
					<pointLight position={[0, 0.38, 0.28]} color="#ffc27a" intensity={2.2} distance={5} decay={1.4} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
				</group>
				{/* chair back behind Robert */}
				<group position={[0.05, 0, -0.7]}>
					<TBox pos={[0, 0.45, 0]} size={[0.5, 0.05, 0.45]} color="#5a3322" />
					<TBox pos={[0, 0.85, -0.2]} size={[0.5, 0.75, 0.05]} color="#6d4029" />
				</group>
			</group>
			{/* ---------------- bookshelf */}
			<group position={[-2.05, 0, -2.1]}>
				<TBox pos={[0, 1.0, 0]} size={[1.0, 2.0, 0.34]} color="#5a3a24" />
				{[0.45, 0.9, 1.35, 1.8].map((y, r) => (
					<group key={y}>
						<TBox pos={[0, y - 0.25, 0.04]} size={[0.92, 0.03, 0.3]} color="#7a5034" ol={0.008} />
						{books
							.filter((b) => b.r === r)
							.map((b) => (
								<TBox key={b.c} pos={[-0.4 + b.c * 0.08, y - 0.235 + b.h / 2, 0.08]} size={[0.07, b.h, 0.22]} color={b.col} ol={0.006} />
							))}
					</group>
				))}
			</group>
			{/* ---------------- armchair, floor lamp, rug, side table */}
			<group position={[1.75, 0, -0.6]} rotation={[0, -0.6, 0]}>
				<TBox pos={[0, 0.25, 0]} size={[0.9, 0.5, 0.85]} color="#7a2a2a" />
				<TBox pos={[0, 0.75, -0.36]} size={[0.9, 0.6, 0.18]} color="#8a3232" />
				{[-1, 1].map((sd) => <TBox key={sd} pos={[sd * 0.4, 0.6, 0]} size={[0.14, 0.25, 0.85]} color="#8a3232" />)}
			</group>
			<group position={[2.1, 0, -1.9]}>
				<TCyl pos={[0, 0.02, 0]} r={0.16} h={0.04} color="#3a2a1a" ol={0.01} />
				<TCyl pos={[0, 0.8, 0]} r={0.02} h={1.6} color="#3a2a1a" ol={0.008} />
				<TCyl pos={[0, 1.7, 0]} r={0.28} r2={0.16} h={0.3} color="#e8c88a" ol={0.012} emissive={0.6} />
				<pointLight position={[0, 1.55, 0]} color="#ffd08a" intensity={1.4} distance={5} decay={1.5} />
			</group>
			<TBox pos={[-0.3, 0.012, -0.4]} size={[2.8, 0.02, 2.0]} color="#7a2a2a" ol={0} />
			<TBox pos={[-0.3, 0.016, -0.4]} size={[2.5, 0.02, 1.7]} color="#9a4a2a" ol={0} />
			{/* ---------------- wall decor */}
			<group position={[1.6, 2.0, -RD + 0.03]}>
				<TCyl rot={[Math.PI / 2, 0, 0]} r={0.2} h={0.05} color="#5a3a24" ol={0.01} />
				<TPanel pos={[0, 0, 0.03]} w={0.34} h={0.34} map={tex.clock} />
				<TBox pos={[0, 0.05, 0.04]} rot={[0, 0, -0.5]} size={[0.012, 0.1, 0.005]} color={INK3} ol={0} />
				<TBox pos={[0, 0, 0.045]} rot={[0, 0, -f * 0.1]} size={[0.008, 0.28, 0.005]} color={INK3} ol={0} />
			</group>
			{Array.from({length: 6}, (_, i) => (
				<TPanel key={i} pos={[1.2 + (i % 3) * 0.36, 1.45 - Math.floor(i / 3) * 0.28, -RD + 0.02]} rot={[0, 0, (rnd(i) - 0.5) * 0.2]} w={0.3} h={0.2} map={tex.qsl} ol={0.008} />
			))}
			{/* ---------------- outside: facade windows, door, railings, pavement, street, lamp */}
			{outside && (
				<group>
					{[-3.6, 3.6].map((x) => [1.65, 4.6].map((y) => <TPanel key={`${x}${y}`} pos={[x, y, RD + 0.35]} w={1.4} h={1.6} map={rnd(x * 3 + y) > 0.4 ? tex.facadeLit : tex.facadeWin} ol={0.05} />))}
					<TPanel pos={[0, 4.6, RD + 0.35]} w={1.4} h={1.6} map={tex.facadeWin} ol={0.05} />
					<TBox pos={[0, 7.6, RD + 0.25]} size={[14.2, 0.25, 0.5]} color="#efe9dc" />
					<TBox pos={[0, 3.15, RD + 0.38]} size={[14, 0.12, 0.12]} color="#efe9dc" />
					<TBox pos={[0, -0.05, RD + 1.4]} size={[16, 0.1, 2.0]} color="#5a5a62" ol={0.01} />
					<TBox pos={[0, -0.12, RD + 7]} size={[24, 0.1, 9.4]} color="#2a2c34" ol={0} />
					{/* area railings */}
					{Array.from({length: 26}, (_, i) => {
						const x = -6.5 + i * 0.52;
						if (Math.abs(x) < 0.8) return null;
						return <TBox key={i} pos={[x, 0.5, RD + 1.1]} size={[0.035, 1.0, 0.035]} color="#141418" ol={0.006} />;
					})}
					<TBox pos={[-3.5, 0.95, RD + 1.1]} size={[6.2, 0.05, 0.05]} color="#141418" ol={0.006} />
					<TBox pos={[3.5, 0.95, RD + 1.1]} size={[6.2, 0.05, 0.05]} color="#141418" ol={0.006} />
					{/* street lamp */}
					<group position={[2.6, 0, RD + 2.2]}>
						<TCyl pos={[0, 1.8, 0]} r={0.06} h={3.6} color="#1a1a22" ol={0.012} />
						<TBox pos={[0, 3.75, 0]} size={[0.32, 0.36, 0.32]} color="#fff0b8" emissive={0.9} ol={0.02} />
						<TCyl pos={[0, 4.0, 0]} r={0.02} r2={0.26} h={0.16} color="#1a1a22" ol={0.012} />
						<pointLight position={[0, 3.6, 0.2]} color="#ffc878" intensity={10} distance={14} decay={1.4} />
					</group>
					{/* parked Mini */}
					<group position={[-3.2, 0, RD + 4.3]}>
						<TBox pos={[0, 0.42, 0]} size={[3.0, 0.5, 1.4]} color="#b8343c" />
						<TBox pos={[0.1, 0.86, 0]} size={[1.9, 0.42, 1.3]} color="#efe9dc" />
						<TBox pos={[0.1, 0.86, 0.66]} size={[1.6, 0.3, 0.02]} color="#1a2440" ol={0} />
						{[-1.05, 1.05].map((x) => [-0.65, 0.65].map((z) => <TCyl key={`${x}${z}`} pos={[x, 0.2, z]} rot={[Math.PI / 2, 0, 0]} r={0.2} h={0.16} color="#141414" ol={0.01} />))}
					</group>
					{/* rain */}
					{Array.from({length: 140}, (_, i) => {
						const x = (rnd(i) - 0.5) * 12, z = RD + 0.6 + rnd(i + 7) * 9, y = 7 - ((rnd(i + 3) * 7 + f * 0.35) % 7);
						return (
							<mesh key={i} position={[x, y, z]} material={glow('#9ab0d0')}>
								<boxGeometry args={[0.008, 0.3, 0.008]} />
							</mesh>
						);
					})}
				</group>
			)}
		</group>
	);
};

/** Radio set: toon box with the painted SVG front + real 3D knobs and a moving needle. */
export const RadioSet: React.FC<{f: number; tex: THREE.Texture; needle?: number; rings?: number}> = ({f, tex, needle, rings = 0}) => {
	const W = 0.6, H = 0.33, D = 0.3;
	const n = needle ?? -0.05 + ((f * 0.0016) % 0.1);
	return (
		<group>
			<TBox pos={[0, H / 2, 0]} size={[W, H, D]} color="#5a3a24" ol={0.012} />
			<TPanel pos={[0, H / 2, D / 2 + 0.002]} w={W} h={H} map={tex} />
			<TBox pos={[-0.1 + n, H / 2 + 0.07, D / 2 + 0.006]} size={[0.005, 0.1, 0.004]} color="#c0242f" ol={0} />
			{[0.11, 0.2].map((x, i) => (
				<group key={x} position={[x, H / 2 - 0.068, D / 2 + 0.02]} rotation={[Math.PI / 2, i ? f * 0.05 : -0.5, 0]}>
					<TCyl r={0.036} h={0.04} color="#1a1a1a" ol={0.006} />
					<TBox pos={[0, -0.021, 0.022]} size={[0.008, 0.002, 0.02]} color="#e8e8e8" ol={0} />
				</group>
			))}
			<TCyl pos={[0.24, H + 0.15, -0.1]} r={0.006} h={0.3} color="#8a8e96" ol={0.004} />
			{rings > 0 &&
				[0, 1, 2].map((k) => {
					const t = ((f / 18) + k / 3) % 1;
					return (
						<mesh key={k} position={[-0.1, 0.1, D / 2 + 0.01 + t * 0.25]} scale={[0.8 + t * 1.2, 0.45 + t * 0.6, 1]} material={glow('#ffd36a')}>
							<torusGeometry args={[0.13, 0.006 * (1 - t) + 0.002, 6, 40]} />
						</mesh>
					);
				})}
		</group>
	);
};

/** Reel-to-reel deck lying flat. rec: 0 = stopped, >0 = recording (reels spin, red lamp). */
export const TapeDeck: React.FC<{f: number; rec?: number}> = ({f, rec = 0}) => (
	<group>
		<TBox pos={[0, 0.06, 0]} size={[0.46, 0.12, 0.34]} color="#c9c4b4" ol={0.01} />
		<TBox pos={[0, 0.121, 0.02]} size={[0.42, 0.004, 0.22]} color="#2a2a2e" ol={0} />
		{[-0.11, 0.11].map((x) => (
			<group key={x} position={[x, 0.14, 0.0]} rotation={[0, rec > 0 ? -f * 0.25 : 0, 0]}>
				<TCyl r={0.09} h={0.012} color="#8a8e96" ol={0.006} />
				<TCyl pos={[0, 0.008, 0]} r={0.068} h={0.01} color="#2e2018" ol={0} />
				<TCyl pos={[0, 0.012, 0]} r={0.03} h={0.01} color="#b8bcc4" ol={0.003} />
				{[0, 2.09, 4.19].map((a) => <TCyl key={a} pos={[Math.cos(a) * 0.05, 0.016, Math.sin(a) * 0.05]} r={0.012} h={0.006} color="#1a1a1e" ol={0} />)}
			</group>
		))}
		{[-0.12, -0.06, 0, 0.06].map((x) => <TBox key={x} pos={[x, 0.125, 0.14]} size={[0.045, 0.02, 0.035]} color="#e8e4d8" ol={0.004} />)}
		<TBox pos={[0.12, 0.125 - (rec > 0 ? 0.008 : 0), 0.14]} size={[0.05, 0.02, 0.035]} color="#c0242f" ol={0.004} />
		<mesh position={[0.19, 0.13, 0.14]} material={glow(rec > 0 ? '#ff3a2a' : '#4a1a1a')}>
			<sphereGeometry args={[0.012, 10, 8]} />
		</mesh>
		{rec > 0 && <pointLight position={[0.19, 0.18, 0.18]} color="#ff3a2a" intensity={0.3} distance={0.6} />}
	</group>
);
/** Rotary telephone. lifted = receiver off the cradle (hidden; it is in the character's hand). */
export const Phone: React.FC<{lifted?: boolean}> = ({lifted}) => (
	<group>
		<TBox pos={[0, 0.05, 0]} size={[0.2, 0.1, 0.22]} color="#1a1a1e" ol={0.008} />
		<TCyl pos={[0, 0.1, 0.04]} rot={[0.3, 0, 0]} r={0.065} h={0.01} color="#e8e4d8" ol={0.004} />
		{!lifted && (
			<group position={[0, 0.13, -0.02]}>
				<TBox size={[0.24, 0.035, 0.05]} color="#1a1a1e" ol={0.006} />
				{[-0.1, 0.1].map((x) => <TBox key={x} pos={[x, -0.015, 0]} size={[0.06, 0.03, 0.07]} color="#1a1a1e" ol={0.006} />)}
			</group>
		)}
	</group>
);
