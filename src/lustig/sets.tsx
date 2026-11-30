import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {onTwos} from '../anim';
import {BlockText} from '../BlockText';
import {B, Cyl, SkyDome as SkyDome90} from '../ps1/sets';
import {Rig4} from '../lebron2/sets';
import {SunDisc} from '../cine/Cine';
import {Birds, Smoke, Water} from '../escobar/kit';
import {Fog, Typewriter} from '../dbcooper/kit';
import {CityLights} from '../dbcooper/sets';
import {BistroTable, Candle, CandlePhone, CashStack, Chandelier, Decanter, EiffelTower, Envelope, Haussmann, Inkwell, LX, Luggage, MantelClock, MorrisColumn, PI, ParisLamp, PlaneTree, RubberStamp, TownCar, V3, rnd, useTex} from './kit';

// Victor Lustig sets: complete 1925–1947 locations with foreground / midground / background and story light.

const SkyDome: React.FC<React.ComponentProps<typeof SkyDome90>> = (p) => (
	<group scale={3}>
		<SkyDome90 {...p} />
	</group>
);
const Ground: React.FC<{mat: THREE.Material; size?: number; y?: number}> = ({mat, size = 600, y = 0}) => (
	<mesh rotation={[-PI / 2, 0, 0]} position={[0, y, 0]} material={mat} receiveShadow>
		<planeGeometry args={[size, size]} />
	</mesh>
);

// ---------- 1  Champ de Mars at dusk: the tower, gravel allées, lamps, trees, Haussmann rows ----------
export const ChampDeMars: React.FC<{f: number; mode?: 'dusk' | 'day' | 'night'; towerZ?: number}> = ({f, mode = 'dusk', towerZ = -70}) => {
	const gravel = useTex(LX.cobble, 90, 90);
	const dusk = mode === 'dusk';
	const night = mode === 'night';
	return (
		<>
			<SkyDome top={night ? '#0a1022' : dusk ? '#2a3a6a' : '#7aa8d8'} bottom={night ? '#1a2238' : dusk ? '#f0a070' : '#e8e0d0'} fog={night ? '#1a2034' : dusk ? '#c8907a' : '#d8dce0'} near={60} far={300} />
			<Rig4 sky={dusk ? '#f0b088' : night ? '#4a5a8a' : '#d8e8ff'} ground="#4a3a2a" hemi={night ? 0.6 : 1.0} key={dusk ? '#ffb070' : night ? '#9ab0e0' : '#fff0d8'} keyI={night ? 0.8 : 2.0} keyPos={[-16, 10, -14]} rim={dusk ? '#ff8a5a' : '#8aa8e0'} rimI={2.2} fill={0.7} span={40} />
			{dusk ? <SunDisc pos={[-200, 16, -240]} color="#ffb070" r={5} i={5} /> : null}
			<Ground mat={gravel} />
			<EiffelTower pos={[0, 0, towerZ]} lit={mode === 'day' ? 0 : 1} />
			{/* tree-lined allées both sides, lamps between, Haussmann façades beyond */}
			{Array.from({length: 7}, (_, i) => (
				<group key={i}>
					<PlaneTree pos={[-22, 0, 10 - i * 14]} f={f} s={1.2} />
					<PlaneTree pos={[22, 0, 4 - i * 14]} f={f + 30} s={1.15} c="#557a32" />
					<ParisLamp pos={[-15, 0, 3 - i * 14]} on={mode === 'day' ? 0 : 1} />
					<ParisLamp pos={[15, 0, -3 - i * 14]} on={mode === 'day' ? 0 : 1} />
				</group>
			))}
			{[-1, 1].map((sx) =>
				Array.from({length: 5}, (_, i) => <Haussmann key={`${sx}${i}`} pos={[sx * 46, 0, 20 - i * 26]} rot={(sx * -PI) / 2} w={24} seed={i + (sx > 0 ? 7 : 0)} night={mode === 'day' ? 0 : 1} />),
			)}
			{/* lawn parterres and a low hedge border */}
			{[-1, 1].map((sx) => (
				<group key={sx}>
					<B size={[12, 0.2, 60]} pos={[sx * 8.5, 0.1, -28]} color="#4a6a2a" />
					<B size={[0.6, 0.8, 60]} pos={[sx * 2.4, 0.4, -28]} color="#3a5a22" />
				</group>
			))}
			{/* benches + a parked town car + Morris column in the foreground */}
			{[[-12, 6], [12, -4]].map(([x, z], i) => (
				<group key={i} position={[x, 0, z]} rotation={[0, x > 0 ? -PI / 2 : PI / 2, 0]}>
					<B size={[4, 0.2, 1.2]} pos={[0, 1.3, 0]} color="#3a5a3a" />
					<B size={[4, 1.2, 0.15]} pos={[0, 2.1, -0.55]} color="#3a5a3a" />
					{[-1.7, 1.7].map((bx) => (
						<B key={bx} size={[0.15, 1.3, 1.2]} pos={[bx, 0.65, 0]} color="#1a1a1a" />
					))}
				</group>
			))}
			<TownCar pos={[-10, 0, 18]} rot={0.3} c="#2a1e1a" lights={mode === 'day' ? 0 : 1} />
			<MorrisColumn pos={[11, 0, 14]} />
			<Birds f={f} n={6} from={[-30, 40, -60]} dir={[0.3, 0.01, 0.05]} />
			<Fog f={f} n={8} center={[0, 2, -60]} size={[80, 3, 60]} color={dusk ? '#e8b090' : '#c8d0dc'} op={0.08} />
		</>
	);
};

// ---------- 2  Up close on a tower leg: riveted lattice, flaking paint, a painter on a rope ----------
export const GirderClose: React.FC<{f: number; hero?: boolean}> = ({f, hero = true}) => {
	const rust = useTex(LX.rust, 1, 4);
	const iron = useTex(LX.iron(), 1, 3);
	const sw = Math.sin(onTwos(f) * 0.05) * 0.06;
	return (
		<>
			<SkyDome top="#3a5a8a" bottom="#e8a878" fog="#d8a080" near={80} far={300} />
			<Rig4 sky="#f0c098" ground="#3a2a1a" hemi={1.1} key="#ffc080" keyI={2.2} keyPos={[-12, 8, 10]} rim="#ff9a6a" rimI={2} fill={0.7} span={16} />
			<SunDisc pos={[-100, 20, -200]} color="#ffb070" r={8} i={6} />
			{/* the hero member: a huge box girder with flanges, rivet plates and lattice web */}
			<group rotation={[0, 0, 0.32]} visible={hero}>
				<mesh material={rust} position={[0, 0, 0]} castShadow receiveShadow>
					<boxGeometry args={[3, 40, 3]} />
				</mesh>
				{[-1, 1].map((s) => (
					<mesh key={s} material={iron} position={[s * 1.7, 0, 0]} castShadow>
						<boxGeometry args={[0.4, 40, 3.6]} />
					</mesh>
				))}
				{Array.from({length: 12}, (_, i) => (
					<group key={i} position={[0, -18 + i * 3.4, 0]}>
						<B size={[3.8, 0.5, 3.8]} color="#5a3a24" />
						{[-1, 1].map((s) => (
							<B key={s} size={[0.18, 4.6, 0.18]} pos={[s * 0.9 + 3, 1.7, 1.6]} rot={[0, 0, s * 0.7]} color="#6e4c32" />
						))}
					</group>
				))}
			</group>
			{/* the neighbouring member and cross-bracing, fading into the dusk */}
			<group position={[16, 0, -14]} rotation={[0, 0, -0.28]}>
				<B size={[2.4, 50, 2.4]} color="#5e3e28" />
				{Array.from({length: 8}, (_, i) => (
					<B key={i} size={[0.3, 9, 0.3]} pos={[-5, -20 + i * 6, 0]} rot={[0, 0, (i % 2 ? 1 : -1) * 0.9]} color="#6e4c32" />
				))}
			</group>
			{/* painter on a bosun's chair, bucket and brush */}
			<group position={[3.4, 5 + sw, 2.4]} visible={hero}>
				<B size={[0.06, 30, 0.06]} pos={[-0.5, 15, 0]} color="#c8b89a" shadow={false} />
				<B size={[0.06, 30, 0.06]} pos={[0.5, 15, 0]} color="#c8b89a" shadow={false} />
				<B size={[1.6, 0.2, 0.9]} pos={[0, -0.1, 0]} color="#8a6a42" />
				<group position={[0.9, -0.6, 0.3]}>
					<Cyl r={0.35} r2={0.3} h={0.6} seg={8} color="#9a9a92" />
					<B size={[0.6, 0.06, 0.6]} pos={[0, 0.3, 0]} color="#6a4a32" />
				</group>
			</group>
			{/* paint flakes drifting */}
			{Array.from({length: 10}, (_, i) => {
				const t = (onTwos(f) * 0.03 + i * 0.37) % 1;
				return <B key={i} size={[0.2, 0.05, 0.15]} pos={[-1 + Math.sin(i * 3 + t * 6) * 3, 8 - t * 20, 1.5 + (i % 3)]} rot={[t * 6, i, t * 4]} color="#a8683a" shadow={false} />;
			})}
			{/* Paris far below, through the haze */}
			<group position={[0, -60, -120]}>
				{Array.from({length: 14}, (_, i) => (
					<B key={i} size={[14, 10 + (i % 4) * 3, 14]} pos={[-90 + i * 14, 0, (i % 3) * -16]} color={i % 2 ? '#c8a888' : '#b89878'} shadow={false} />
				))}
			</group>
		</>
	);
};

// ---------- 3  Café terrace across from the tower, morning ----------
export const Cafe: React.FC<{f: number}> = ({f}) => {
	const cob = useTex(LX.cobble, 40, 40);
	const aw = useTex(LX.stripe('#2a5a3a', '#e8e0c8'), 6, 1);
	return (
		<>
			<SkyDome top="#8ab0d8" bottom="#f0dcc0" fog="#e0d8cc" near={70} far={320} />
			<Rig4 sky="#d8e8ff" ground="#5a4a3a" hemi={1.1} key="#ffe0b0" keyI={2.0} keyPos={[14, 12, 8]} rim="#ffd0a0" rimI={1.6} fill={0.8} span={18} />
			<Ground mat={cob} />
			{/* the café: green awning, painted fascia, glazed front, menu slate */}
			<group position={[0, 0, -6]}>
				<Haussmann pos={[0, 0, -1]} w={30} seed={4} shop="#1e3a2a" awning="#2a5a3a" />
				<mesh material={aw} position={[0, 6.2, 4]} rotation={[0.3, 0, 0]} castShadow>
					<boxGeometry args={[22, 0.2, 7]} />
				</mesh>
				<B size={[22, 0.5, 0.2]} pos={[0, 5.0, 7.3]} color="#2a5a3a" />
				<BlockText text="CAFE DU MATIN" size={0.9} depth={0.15} color="#e8c84a" side="#6a5a1a" position={[0, 5.6, 0.4]} />
				<group position={[9, 0, 6]} rotation={[0, -0.4, 0]}>
					<B size={[1.8, 2.6, 0.12]} pos={[0, 1.6, 0]} color="#1a1a1a" />
					<B size={[1.9, 2.7, 0.08]} pos={[0, 1.6, -0.06]} color="#6a4428" />
					{[0, 1, 2, 3].map((k) => (
						<B key={k} size={[1.2 - k * 0.1, 0.08, 0.02]} pos={[0, 2.4 - k * 0.4, 0.07]} color="#e8e4da" shadow={false} />
					))}
				</group>
			</group>
			{[[-6, 4], [6, 5], [-1, 9]].map(([x, z], i) => (
				<BistroTable key={i} pos={[x, 0, z]} rot={i * 0.7} chairs={2} />
			))}
			{/* the hero table: coffee, croissant, sugar */}
			<group position={[0, 2.45, 0]}>
				<BistroTable pos={[0, -2.45, 0]} chairs={0} />
				<Cyl r={0.35} h={0.08} seg={10} pos={[0.35, 0.05, 0.2]} color="#f2efe6" />
				<Cyl r={0.18} r2={0.15} h={0.3} seg={8} pos={[0.35, 0.22, 0.2]} color="#f2efe6" />
				<B size={[0.5, 0.18, 0.25]} pos={[-0.3, 0.12, 0.35]} rot={[0, 0.4, 0]} color="#d8a052" />
				<Smoke f={f} pos={[0.35, 0.4, 0.2]} n={4} h={1.2} color="#e8e4dc" scale={0.12} spread={0.05} />
			</group>
			<ParisLamp pos={[-12, 0, 6]} on={0} />
			<PlaneTree pos={[13, 0, 9]} f={f} />
			<MorrisColumn pos={[-15, 0, 14]} />
			{/* the tower over the rooftops across the street */}
			<EiffelTower pos={[30, 0, -170]} s={1.1} lit={0} />
			<TownCar pos={[-4, 0, 22]} rot={PI / 2} c="#3a2a1a" />
			<Birds f={f} n={5} from={[-20, 30, -40]} />
		</>
	);
};

// ---------- 4  Hôtel salon (Crillon-like, generic): gilt panelling, chandelier, long table, writing desk ----------
export const Salon: React.FC<{f: number; meeting?: boolean}> = ({f, meeting = true}) => {
	const floor = useTex(LX.parquet(), 10, 10);
	const wall = useTex(LX.gilt, 8, 2);
	const rug = useTex(LX.damask('#5a1e2a', '#7a2e3a'), 4, 2);
	const r = rnd(3);
	return (
		<>
			<SkyDome top="#1a1410" bottom="#1a1410" />
			<Rig4 sky="#ffe8c8" ground="#4a2a1a" hemi={0.9} key="#fff0d0" keyI={1.6} keyPos={[-12, 10, 2]} rim="#c8d8ff" rimI={1.4} fill={0.6} span={16} />
			<Ground mat={floor} size={80} />
			<mesh material={rug} position={[0, 0.04, 0]} rotation={[-PI / 2, 0, 0]} receiveShadow>
				<planeGeometry args={[14, 22]} />
			</mesh>
			{/* walls: gilt boiserie, pilasters, cornice */}
			{[
				[0, -14, 40, 0],
				[-15, 0, 32, PI / 2],
				[15, 0, 32, -PI / 2],
			].map(([x, z, w, rot], i) => (
				<group key={i} position={[x, 0, z]} rotation={[0, rot, 0]}>
					<mesh material={wall} position={[0, 8, 0]} receiveShadow>
						<boxGeometry args={[w, 16, 0.4]} />
					</mesh>
					<B size={[w, 0.8, 0.8]} pos={[0, 15.6, 0.4]} color="#e8dcc0" />
					<B size={[w, 0.3, 0.9]} pos={[0, 15.1, 0.45]} color="#c8a24a" />
					<B size={[w, 1.2, 0.5]} pos={[0, 0.6, 0.3]} color="#d8ccb0" />
					{Array.from({length: Math.floor(w / 6)}, (_, k) => (
						<B key={k} size={[0.8, 14, 0.5]} pos={[-w / 2 + 3 + k * 6, 8, 0.35]} color="#e0d4b8" />
					))}
				</group>
			))}
			<B size={[40, 0.4, 32]} pos={[0, 16.2, 0]} color="#efe6d0" />
			{/* tall windows with heavy drapes onto the square: obelisk + lamps outside */}
			{[-6, 6].map((z) => (
				<group key={z} position={[-14.6, 7.5, z]} rotation={[0, PI / 2, 0]}>
					<B size={[4.4, 10, 0.1]} color="#cfe0f0" glow={0.8} shadow={false} />
					<B size={[0.2, 10, 0.3]} color="#e8dcc0" shadow={false} />
					<B size={[4.4, 0.2, 0.3]} pos={[0, 0, 0]} color="#e8dcc0" shadow={false} />
					{[-1, 1].map((s) => (
						<B key={s} size={[1.4, 11, 0.5]} pos={[s * 2.9, 0, 0.3]} color="#6a1e2a" />
					))}
					<B size={[7.4, 1.2, 0.7]} pos={[0, 5.4, 0.35]} color="#c8a24a" />
				</group>
			))}
			<pointLight position={[-12, 8, 0]} color="#e8f0ff" intensity={60} distance={30} />
			{/* fireplace with mirror and candelabra on the back wall */}
			<group position={[0, 0, -13.5]}>
				<B size={[6, 4.4, 1.4]} pos={[0, 2.2, 0.4]} color="#e8e0d0" />
				<B size={[3.4, 2.8, 0.6]} pos={[0, 1.4, 0.9]} color="#1a1210" />
				<B size={[6.6, 0.4, 1.8]} pos={[0, 4.6, 0.5]} color="#d8d0c0" />
				<B size={[4.6, 5.4, 0.2]} pos={[0, 8, 0.1]} color="#b8c8d8" glow={0.25} />
				<B size={[5.2, 6.0, 0.15]} pos={[0, 8, 0]} color="#c8a24a" />
				<Candle pos={[-2.4, 4.8, 0.8]} f={f} />
				<Candle pos={[2.4, 4.8, 0.8]} f={f + 7} />
				<MantelClock pos={[0, 4.8, 0.6]} f={f} />
				<B size={[1.4, 0.6, 0.6]} pos={[0, 0.6, 1.2]} color="#ff7a2a" glow={2.5} shadow={false} />
				<pointLight position={[0, 1.4, 2]} color="#ff9a4a" intensity={12} distance={10} />
			</group>
			<Chandelier pos={[0, 12, 0]} s={1.2} />
			{/* the long meeting table with seven chairs, blotters, water carafes */}
			{meeting ? (
				<group>
					<B size={[5, 0.35, 14]} pos={[0, 2.7, 0]} color="#5a2e18" />
					<B size={[5.2, 0.12, 14.2]} pos={[0, 2.9, 0]} color="#3a5a3a" />
					{[[-2, -6], [2, -6], [-2, 6], [2, 6]].map(([x, z], i) => (
						<B key={i} size={[0.4, 2.6, 0.4]} pos={[x, 1.3, z]} color="#3a1e10" />
					))}
					{[-4.5, -1.5, 1.5, 4.5].map((z) =>
						[-1, 1].map((s) => (
							<group key={`${z}${s}`}>
								<B size={[1.4, 0.04, 1]} pos={[s * 1.6, 2.98, z]} color="#efe6cc" shadow={false} />
								<Cyl r={0.12} h={0.4} seg={6} pos={[s * 1.1, 3.15, z + 0.4]} color="#d8e8f0" />
							</group>
						)),
					)}
				</group>
			) : null}
			{/* writing desk with the forger's kit by the window */}
			<group position={[-10, 0, 9]} rotation={[0, PI / 2 - 0.2, 0]}>
				<B size={[5.4, 0.3, 2.6]} pos={[0, 2.7, 0]} color="#4a2410" />
				<B size={[5.6, 0.08, 2.8]} pos={[0, 2.86, 0]} color="#2a4a2a" />
				{[[-2.4, -1], [2.4, -1], [-2.4, 1], [2.4, 1]].map(([x, z], i) => (
					<B key={i} size={[0.3, 2.6, 0.3]} pos={[x, 1.3, z]} color="#3a1e10" />
				))}
				<Inkwell pos={[1.8, 2.9, -0.7]} />
				<RubberStamp pos={[1.0, 2.9, -0.8]} down={1} />
				<Candle pos={[-2, 2.9, -0.8]} f={f} />
				{Array.from({length: 5}, (_, i) => (
					<group key={i} position={[-1 + i * 0.35, 2.92 + i * 0.02, 0.4 - r() * 0.3]} rotation={[0, (r() - 0.5) * 0.6, 0]}>
						<Envelope />
					</group>
				))}
			</group>
			{/* side tables, armchairs, potted palms */}
			{[[11, 9], [11, -9]].map(([x, z], i) => (
				<group key={i} position={[x, 0, z]}>
					<B size={[2.6, 1.4, 2.4]} pos={[0, 0.9, 0]} color="#6a1e2a" />
					<B size={[2.6, 2.4, 0.6]} pos={[0, 2.1, 1.0]} color="#6a1e2a" />
					<B size={[0.6, 1.8, 2.4]} pos={[-1.3, 1.5, 0]} color="#c8a24a" />
					<B size={[0.6, 1.8, 2.4]} pos={[1.3, 1.5, 0]} color="#c8a24a" />
				</group>
			))}
			{[[-12, -11], [12, -11]].map(([x, z], i) => (
				<group key={i} position={[x, 0, z]}>
					<Cyl r={0.8} r2={0.6} h={1.6} seg={8} pos={[0, 0.8, 0]} color="#c8a24a" />
					{Array.from({length: 6}, (_, k) => (
						<B key={k} size={[0.3, 3, 1.2]} pos={[Math.cos(k) * 0.6, 3, Math.sin(k) * 0.6]} rot={[Math.sin(k) * 0.6, k, Math.cos(k) * 0.6]} color="#3a6a2a" />
					))}
				</group>
			))}
		</>
	);
};

// Blueprint of the tower, unrolled on the table (3D lines on blue paper)
export const Blueprint: React.FC<{open?: number}> = ({open = 1}) => (
	<group scale={[1, 1, Math.max(0.05, open)]}>
		<B size={[3.6, 0.04, 2.6]} color="#2a4a8a" shadow={false} />
		{[-1, 1].map((s) => (
			<B key={s} size={[0.06, 0.06, 2.2]} pos={[s * 0.8, 0.04, 0]} rot={[0, s * 0.35, 0]} color="#e8f0ff" shadow={false} />
		))}
		{[-0.8, -0.3, 0.2, 0.7].map((z) => (
			<B key={z} size={[1.6 - (z + 0.8) * 0.6, 0.06, 0.04]} pos={[0, 0.04, z]} color="#e8f0ff" shadow={false} />
		))}
		<Cyl r={0.12} h={3.6} seg={6} pos={[0, 0.1, -1.3]} rot={[0, 0, PI / 2]} color="#e8e0d0" />
	</group>
);

// ---------- 5  Poisson's apartment at night ----------
export const Apartment: React.FC<{f: number}> = ({f}) => {
	const wall = useTex(LX.damask('#3a4a3a', '#4a5a46'), 6, 2);
	const floor = useTex(LX.parquet('#6a4428'), 8, 8);
	return (
		<>
			<SkyDome top="#0a0e18" bottom="#0a0e18" />
			<Rig4 sky="#6a7aa8" ground="#2a1a10" hemi={0.8} key="#ffc070" keyI={1.3} keyPos={[8, 9, 8]} rim="#7a9ad8" rimI={1.8} fill={0.7} span={12} />
			<Ground mat={floor} size={50} />
			{[
				[0, -8, 30, 0],
				[-10, 0, 20, PI / 2],
			].map(([x, z, w, rot], i) => (
				<group key={i} position={[x, 0, z]} rotation={[0, rot, 0]}>
					<mesh material={wall} position={[0, 7, 0]} receiveShadow>
						<boxGeometry args={[w, 14, 0.4]} />
					</mesh>
					<B size={[w, 3.4, 0.2]} pos={[0, 1.7, 0.25]} color="#4a2e1a" />
					<B size={[w, 0.3, 0.4]} pos={[0, 3.5, 0.3]} color="#6a4428" />
				</group>
			))}
			{/* window: the lit tower far away in the night */}
			<group position={[4, 7, -7.7]}>
				<B size={[5, 7, 0.1]} color="#0e1630" />
				<B size={[0.2, 7, 0.3]} color="#3a2a1a" />
				<B size={[5, 0.2, 0.3]} color="#3a2a1a" />
				<B size={[5.6, 7.6, 0.2]} pos={[0, 0, -0.1]} color="#3a2a1a" />
				{[-1, 1].map((s) => (
					<B key={s} size={[1.2, 8, 0.4]} pos={[s * 3, 0, 0.3]} color="#6a5a2a" />
				))}
				{/* the tower silhouette with lights */}
				<group position={[1, -3.2, -0.2]} scale={0.06}>
					<B size={[30, 2, 1]} pos={[0, 20, 0]} color="#ffcf7a" glow={2} shadow={false} />
					<B size={[16, 2, 1]} pos={[0, 40, 0]} color="#ffcf7a" glow={2} shadow={false} />
					<B size={[3, 60, 1]} pos={[0, 60, 0]} color="#3a2a1a" glow={0} shadow={false} />
					{[-1, 1].map((s) => (
						<B key={s} size={[3, 46, 1]} pos={[s * 10, 20, 0]} rot={[0, 0, s * 0.35]} color="#3a2a1a" shadow={false} />
					))}
					<B size={[2, 2, 1]} pos={[0, 92, 0]} color="#ffe0a0" glow={4} shadow={false} />
				</group>
				{Array.from({length: 30}, (_, i) => (
					<B key={i} size={[0.08, 0.08, 0.05]} pos={[-2.2 + ((i * 37) % 44) / 10, -3 + ((i * 13) % 10) / 10, -0.1]} color="#ffc070" glow={2} shadow={false} />
				))}
			</group>
			{/* mantelpiece with the ticking clock, photos */}
			<group position={[-9.6, 0, -2]} rotation={[0, PI / 2, 0]}>
				<B size={[5, 4, 1.2]} pos={[0, 2, 0.4]} color="#6a5a4a" />
				<B size={[2.6, 2.4, 0.5]} pos={[0, 1.2, 0.9]} color="#120c08" />
				<B size={[5.6, 0.35, 1.6]} pos={[0, 4.15, 0.5]} color="#8a7a6a" />
				<MantelClock pos={[0, 4.3, 0.5]} f={f} />
				{[-1.8, 1.8].map((x) => (
					<group key={x} position={[x, 4.3, 0.4]}>
						<B size={[0.8, 1.0, 0.1]} pos={[0, 0.5, 0]} rot={[-0.15, 0, 0]} color="#c8a24a" />
						<B size={[0.6, 0.8, 0.12]} pos={[0, 0.5, 0.02]} rot={[-0.15, 0, 0]} color="#8a8070" />
					</group>
				))}
			</group>
			{/* fringed table lamp, armchair, side table with the letter */}
			<group position={[7, 0, 2.5]}>
				<B size={[2, 2.6, 2]} pos={[0, 1.3, 0]} color="#4a2a18" />
				<Cyl r={0.4} h={1.4} seg={8} pos={[0, 3.3, 0]} color="#c8a24a" />
				<Cyl r={0.8} r2={1.4} h={1.1} seg={8} pos={[0, 4.5, 0]} color="#d8a85a" glow={0.8} />
				{Array.from({length: 10}, (_, i) => (
					<B key={i} size={[0.06, 0.3, 0.06]} pos={[Math.cos(i) * 1.38, 3.85, Math.sin(i) * 1.38]} color="#8a2a1a" shadow={false} />
				))}
				<pointLight position={[0, 4.2, 0]} color="#ffb860" intensity={12} distance={18} />
				<group position={[0, 2.62, 0.4]}>
					<Envelope seal={false} />
				</group>
			</group>
			<group position={[-3, 0, 3]} rotation={[0, 0.5, 0]}>
				<B size={[3, 1.6, 2.8]} pos={[0, 1, 0]} color="#5a3a5a" />
				<B size={[3, 2.8, 0.7]} pos={[0, 2.4, -1.1]} color="#5a3a5a" />
				<B size={[0.6, 2, 2.8]} pos={[-1.5, 1.6, 0]} color="#4a2a4a" />
				<B size={[0.6, 2, 2.8]} pos={[1.5, 1.6, 0]} color="#4a2a4a" />
			</group>
		</>
	);
};

// ---------- 6  Gare de l'Est at night: iron-and-glass shed, the Vienna sleeper, steam ----------
export const Station: React.FC<{f: number; trainX?: number}> = ({f, trainX = 0}) => {
	const plat = useTex(LX.cobble, 20, 40);
	return (
		<>
			<SkyDome top="#0a0e18" bottom="#141a26" fog="#2a2e3a" near={40} far={200} />
			<Rig4 sky="#6a7aa8" ground="#2a2a2a" hemi={0.7} key="#ffd090" keyI={1.2} keyPos={[10, 14, 10]} rim="#8aa8e8" rimI={2} fill={0.5} span={30} />
			<Ground mat={plat} size={200} />
			{/* track bed + rails */}
			<B size={[8, 0.3, 200]} pos={[-7, -0.1, 0]} color="#2a2420" />
			{[-8.2, -5.8].map((x) => (
				<B key={x} size={[0.25, 0.3, 200]} pos={[x, 0.2, 0]} color="#8a8e94" />
			))}
			<B size={[10, 1.6, 200]} pos={[4, 0.8, 0]} color="#6a6258" />
			<B size={[10.2, 0.2, 200]} pos={[4, 1.65, 0]} color="#c8bca0" />
			{/* the sleeper car: dark blue with gilt lining, lit windows, bogies */}
			<group position={[-7, 0, trainX]}>
				{[0, -28].map((z, k) => (
					<group key={k} position={[0, 0, z]}>
						<B size={[5.4, 6, 26]} pos={[0, 4.6, 0]} color="#1e2a4a" />
						<B size={[5.6, 0.6, 26.4]} pos={[0, 7.9, 0]} color="#2a2a30" />
						<B size={[4.8, 0.8, 26]} pos={[0, 8.4, 0]} rot={[0, 0, 0]} color="#3a3a40" />
						<B size={[5.5, 0.12, 26]} pos={[0, 6.6, 0]} color="#c8a23a" />
						<B size={[5.5, 0.12, 26]} pos={[0, 2.6, 0]} color="#c8a23a" />
						{Array.from({length: 8}, (_, i) => (
							<B key={i} size={[0.1, 1.8, 1.8]} pos={[2.75, 5.0, -10.5 + i * 3]} color="#ffd890" glow={2} shadow={false} />
						))}
						{[-9, 9].map((bz) => (
							<group key={bz} position={[0, 1.0, bz]}>
								<B size={[4.6, 1.2, 4]} color="#1a1a1a" />
								{[-1.4, 1.4].map((wz) => (
									<Cyl key={wz} r={0.7} h={4.8} seg={8} pos={[0, -0.2, wz]} rot={[0, 0, PI / 2]} color="#2a2a2a" />
								))}
							</group>
						))}
						<B size={[3, 0.6, 0.2]} pos={[2.75, 7.2, 0]} rot={[0, PI / 2, 0]} color="#c8a23a" />
					</group>
				))}
			</group>
			{/* cast-iron columns and the arched glass roof trusses */}
			{Array.from({length: 7}, (_, i) => (
				<group key={i} position={[0, 0, 20 - i * 14]}>
					<Cyl r={0.35} r2={0.45} h={16} seg={8} pos={[8.5, 8, 0]} color="#3a4a4a" />
					<B size={[30, 0.5, 0.5]} pos={[0, 16.5, 0]} color="#3a4a4a" />
					{[-1, 1].map((s) => (
						<B key={s} size={[16, 0.4, 0.4]} pos={[s * 7, 20, 0]} rot={[0, 0, -s * 0.45]} color="#3a4a4a" />
					))}
					<ParisLamp pos={[6, 1.7, 0]} on={1} />
				</group>
			))}
			{/* departures board (3D), clock, luggage cart, porter's trolley */}
			<group position={[7, 9, -12]} rotation={[0, -PI / 2, 0]}>
				<B size={[6, 3, 0.4]} color="#1a1a1a" />
				<B size={[6.4, 3.4, 0.3]} pos={[0, 0, -0.1]} color="#c8a23a" />
				<BlockText text="WIEN  22:05" size={0.5} depth={0.06} color="#f2e8c8" position={[0, 0.5, 0.24]} />
				<BlockText text="STRASBOURG" size={0.36} depth={0.05} color="#a8a090" position={[0, -0.6, 0.24]} />
			</group>
			<group position={[7, 13, 2]} rotation={[0, -PI / 2, 0]}>
				<Cyl r={1.2} h={0.4} seg={12} rot={[PI / 2, 0, 0]} color="#f2e8cc" />
				<Cyl r={1.35} h={0.3} seg={12} pos={[0, 0, -0.1]} rot={[PI / 2, 0, 0]} color="#1a1a1a" />
				<B size={[0.1, 0.9, 0.1]} pos={[0, 0.35, 0.25]} color="#1a1a1a" />
				<B size={[0.6, 0.1, 0.1]} pos={[0.25, 0, 0.25]} color="#1a1a1a" />
			</group>
			<Luggage pos={[5, 1.7, -2]} rot={0.3} />
			<Smoke f={f} pos={[-7, 0, 14]} n={10} h={14} color="#c8c8d0" scale={1.2} spread={0.3} />
			<Smoke f={f + 40} pos={[-4, 0, -6]} n={8} h={10} color="#a8a8b4" scale={1} spread={0.35} />
		</>
	);
};

// ---------- 7  Police post on a Paris street (day) ----------
export const PolicePost: React.FC<{f: number}> = ({f}) => {
	const cob = useTex(LX.cobble, 40, 40);
	return (
		<>
			<SkyDome top="#8ab0d8" bottom="#e8e0d4" fog="#dcd8d0" near={60} far={260} />
			<Rig4 sky="#d8e8ff" ground="#5a4a3a" hemi={1.1} key="#fff0d0" keyI={1.9} keyPos={[12, 12, 10]} rim="#c8d8ff" rimI={1.4} fill={0.8} span={20} />
			<Ground mat={cob} />
			<Haussmann pos={[0, 0, -4]} w={30} seed={9} shop="#1e2a4a" awning="#1e2a4a" />
			{/* blue door, POLICE lantern, tricolour flag on a bracket */}
			<group position={[0, 0, 0.4]}>
				<B size={[3.4, 5, 0.4]} pos={[0, 2.5, 0]} color="#1e2a4a" />
				<B size={[3.8, 0.5, 0.6]} pos={[0, 5.2, 0.1]} color="#d8ccb0" />
				<B size={[0.2, 0.2, 0.3]} pos={[1.2, 2.6, 0.3]} color="#c8a23a" />
				<group position={[2.8, 6.4, 0.9]}>
					<B size={[0.1, 0.1, 1.2]} pos={[0, 0, -0.4]} color="#1a1a1a" />
					<B size={[1.4, 0.9, 0.9]} pos={[0, -0.5, 0.2]} color="#2a4a8a" glow={0.8} />
					<BlockText text="POLICE" size={0.22} depth={0.04} color="#f2efe6" position={[0, -0.6, 0.68]} />
				</group>
				<group position={[-2.8, 7.5, 0.6]} rotation={[0, 0, 0.6]}>
					<B size={[0.12, 4, 0.12]} pos={[0, 2, 0]} color="#c8a23a" />
					{['#1e3a8a', '#f2efe6', '#c82a2a'].map((c, i) => (
						<B key={c} size={[0.8, 2, 0.05]} pos={[0.5 + i * 0.8, 3.0 + Math.sin(onTwos(f) * 0.2 + i) * 0.08, 0]} color={c} shadow={false} />
					))}
				</group>
			</group>
			<ParisLamp pos={[-8, 0, 3]} on={0} />
			<ParisLamp pos={[8, 0, 3]} on={0} />
			<TownCar pos={[10, 0, 9]} rot={-PI / 2 + 0.1} c="#1a1a1a" />
			<PlaneTree pos={[-13, 0, 6]} f={f} />
			<B size={[0.6, 1.2, 0.6]} pos={[5, 0.6, 4]} color="#1a1a1a" />
		</>
	);
};

// ---------- 8  Liner deck in New York harbour fog ----------
export const ShipDeck: React.FC<{f: number}> = ({f}) => {
	const deck = useTex(LX.parquet('#9a7a52'), 4, 12);
	const roll = Math.sin(onTwos(f) * 0.04) * 0.02;
	return (
		<>
			<SkyDome top="#7a8a9a" bottom="#c8c8c0" fog="#b8bcb8" near={40} far={240} />
			<Rig4 sky="#d8e0e8" ground="#4a5050" hemi={1.2} key="#fff0d8" keyI={1.4} keyPos={[10, 12, -10]} rim="#e8e0c8" rimI={1.6} fill={0.8} span={24} />
			<Water f={f} y={-6} deep="#3a4a52" mid="#4a5a62" hi="#c8d0d0" flow={[0.002, 0.006]} size={600} />
			<group rotation={[roll, 0, roll * 0.5]}>
				<mesh material={deck} position={[0, 0, 0]} receiveShadow>
					<boxGeometry args={[14, 0.4, 60]} />
				</mesh>
				{/* rail with stanchions, lifeboat on davits, funnel, ventilator cowls */}
				<B size={[0.15, 0.15, 60]} pos={[6.9, 2.4, 0]} color="#f2efe6" />
				<B size={[0.1, 0.1, 60]} pos={[6.9, 1.4, 0]} color="#f2efe6" />
				{Array.from({length: 20}, (_, i) => (
					<B key={i} size={[0.15, 2.4, 0.15]} pos={[6.9, 1.2, -28 + i * 3]} color="#f2efe6" />
				))}
				<group position={[4.5, 6.5, -8]}>
					<B size={[3, 1.6, 10]} color="#f2efe6" />
					<B size={[3.2, 0.3, 10.2]} pos={[0, 0.9, 0]} color="#c8a23a" />
					{[-4, 4].map((z) => (
						<B key={z} size={[0.3, 4, 0.3]} pos={[1.6, -2.5, z]} color="#e8e4da" />
					))}
				</group>
				<B size={[10, 6, 26]} pos={[-8, 3, -14]} color="#f2efe6" />
				{Array.from({length: 7}, (_, i) => (
					<Cyl key={i} r={0.5} h={0.2} seg={10} pos={[2.05, 4, -24 + i * 3.4]} rot={[0, 0, PI / 2]} color="#2a3a4a" />
				))}
				<group position={[-4, 6, -20]}>
					<Cyl r={2.6} h={10} seg={10} pos={[0, 5, 0]} color="#1a1a1a" />
					<Cyl r={2.62} h={1.4} seg={10} pos={[0, 1.2, 0]} color="#c82a1a" />
					<Smoke f={f} pos={[0, 10, 0]} n={8} h={18} color="#4a4a52" scale={1.4} spread={0.4} />
				</group>
				{[[-2, -6], [-2, 14]].map(([x, z], i) => (
					<group key={i} position={[x, 0, z]}>
						<Cyl r={0.4} h={3} seg={8} pos={[0, 1.7, 0]} color="#f2efe6" />
						<Cyl r={0.9} r2={0.5} h={1.2} seg={8} pos={[0, 3.6, 0.3]} rot={[0.8, 0, 0]} color="#c82a1a" />
					</group>
				))}
			</group>
			{/* the statue on its island, through fog */}
			<group position={[46, -6, -96]} scale={1.4}>
				<B size={[18, 6, 18]} pos={[0, 3, 0]} color="#6a6a60" />
				<B size={[8, 14, 8]} pos={[0, 13, 0]} color="#8a8a80" />
				<B size={[5, 4, 5]} pos={[0, 22, 0]} color="#8a8a80" />
				<B size={[3.4, 14, 3.4]} pos={[0, 31, 0]} color="#5a8a7a" />
				<B size={[2.2, 2.4, 2.2]} pos={[0, 39, 0]} color="#5a8a7a" />
				<B size={[1, 7, 1]} pos={[1.8, 41, 0]} rot={[0, 0, -0.15]} color="#5a8a7a" />
				<B size={[1, 1.4, 1]} pos={[2.4, 45, 0]} color="#ffd890" glow={2} shadow={false} />
				{Array.from({length: 7}, (_, i) => (
					<B key={i} size={[0.3, 1.4, 0.3]} pos={[Math.cos(i) * 1.2, 40.8, Math.sin(i) * 1.2]} rot={[Math.sin(i) * 0.5, 0, Math.cos(i) * 0.5]} color="#5a8a7a" shadow={false} />
				))}
			</group>
			<Birds f={f} n={5} from={[-20, 20, -40]} color="#e8e8e8" />
		</>
	);
};

// ---------- 9  Capone's office, Chicago: walnut, leather, a safe, the L train outside ----------
export const CaponeOffice: React.FC<{f: number}> = ({f}) => {
	const wall = useTex(LX.panelDark, 6, 2);
	const floor = useTex(LX.damask('#3a1418', '#4a1e22'), 8, 8);
	const ff = onTwos(f);
	const trainX = ((ff * 0.8) % 140) - 70;
	return (
		<>
			<SkyDome top="#0a0e18" bottom="#0e1420" />
			<Rig4 sky="#6a7aa8" ground="#2a1410" hemi={0.55} key="#ffc070" keyI={1.4} keyPos={[-6, 10, 8]} rim="#6a8ad0" rimI={1.8} fill={0.45} span={14} />
			<Ground mat={floor} size={60} />
			{[
				[0, -9, 34, 0],
				[-12, 0, 24, PI / 2],
				[12, 0, 24, -PI / 2],
			].map(([x, z, w, rot], i) => (
				<group key={i} position={[x, 0, z]} rotation={[0, rot, 0]}>
					<mesh material={wall} position={[0, 7, 0]} receiveShadow>
						<boxGeometry args={[w, 14, 0.4]} />
					</mesh>
					<B size={[w, 0.6, 0.6]} pos={[0, 13.6, 0.3]} color="#2a1810" />
				</group>
			))}
			{/* window behind the desk: night Chicago, the elevated train rattling past */}
			<group position={[0, 7.5, -8.7]}>
				<B size={[10, 7, 0.1]} color="#0a1020" />
				<CityLights center={[0, -3, -40]} size={[80, 30]} n={160} seed={6} />
				<group position={[trainX, -1, -6]}>
					{[0, 6.4, 12.8].map((x) => (
						<group key={x} position={[x, 0, 0]}>
							<B size={[6, 1.8, 0.6]} color="#3a2a22" />
							{[-2, -0.6, 0.8, 2.2].map((wx) => (
								<B key={wx} size={[0.8, 0.6, 0.1]} pos={[wx, 0.2, 0.32]} color="#ffd890" glow={2} shadow={false} />
							))}
						</group>
					))}
				</group>
				<B size={[30, 0.4, 0.6]} pos={[0, -2.1, -6]} color="#2a2a2a" />
				{[-1, 0, 1].map((x) => (
					<B key={x} size={[0.3, 7, 0.3]} pos={[x * 3.3, 0, 0.1]} color="#2a1810" shadow={false} />
				))}
				<B size={[10.6, 0.4, 0.5]} pos={[0, -3.6, 0.2]} color="#2a1810" />
				{[-1, 1].map((s) => (
					<B key={s} size={[1.6, 8.4, 0.5]} pos={[s * 6, 0, 0.3]} color="#4a1a1e" />
				))}
			</group>
			{/* the desk: mahogany, green leather top, lamp, candlestick phone, cigar, decanter */}
			<group position={[0, 0, -3]}>
				<B size={[9, 2.8, 3.4]} pos={[0, 1.4, 0]} color="#3a1a10" />
				<B size={[9.2, 0.2, 3.6]} pos={[0, 2.9, 0]} color="#2a1208" />
				<B size={[6, 0.04, 2.2]} pos={[0, 3.01, 0.2]} color="#2a4a2a" />
				<B size={[8.6, 0.12, 0.1]} pos={[0, 1.4, 1.72]} color="#c8a23a" />
				<CandlePhone pos={[3.2, 3.0, -0.6]} rot={-0.4} />
				<Decanter pos={[-3.4, 3.0, -0.8]} />
				<group position={[-1.8, 3.0, -0.6]}>
					<B size={[0.5, 0.06, 0.4]} color="#2a2a2a" />
					<Cyl r={0.06} h={1.4} seg={6} pos={[0, 0.7, 0]} color="#c8a23a" />
					<B size={[1.2, 0.4, 0.5]} pos={[0, 1.4, 0.2]} color="#2a5a3a" />
					<B size={[1.0, 0.04, 0.3]} pos={[0, 1.18, 0.2]} color="#fff0c8" glow={4} shadow={false} />
					<pointLight position={[0, 1.0, 0.4]} color="#ffd890" intensity={8} distance={10} />
				</group>
				<group position={[2, 3.05, 0.6]}>
					<Cyl r={0.35} h={0.1} seg={8} color="#8a9098" />
					<B size={[0.6, 0.12, 0.12]} pos={[0.2, 0.1, 0]} rot={[0, 0.3, 0]} color="#5a3a1e" />
					<B size={[0.08, 0.08, 0.08]} pos={[0.5, 0.1, 0.08]} color="#ff6a2a" glow={3} shadow={false} />
					<Smoke f={f} pos={[0.5, 0.1, 0.08]} n={5} h={3} color="#8a8a92" scale={0.15} spread={0.12} />
				</group>
				{/* leather chair behind */}
				<group position={[0, 0, -2.6]}>
					<B size={[3, 1.4, 2.4]} pos={[0, 1.2, 0]} color="#4a2010" />
					<B size={[3, 4, 0.8]} pos={[0, 3.2, -1]} color="#4a2010" />
					{[-1.6, 1.6].map((x) => (
						<B key={x} size={[0.4, 1.8, 2.4]} pos={[x, 1.8, 0]} color="#3a1808" />
					))}
				</group>
			</group>
			{/* the safe, a portrait, a coat stand, a gramophone */}
			<group position={[9, 0, -6]} rotation={[0, -0.6, 0]}>
				<B size={[3, 4, 2.6]} pos={[0, 2, 0]} color="#2a2e2a" />
				<B size={[2.6, 3.4, 0.1]} pos={[0, 2, 1.32]} color="#3a3e3a" />
				<Cyl r={0.4} h={0.2} seg={10} pos={[0, 2.4, 1.4]} rot={[PI / 2, 0, 0]} color="#c8a23a" />
				<B size={[0.12, 0.8, 0.2]} pos={[0.8, 1.6, 1.4]} color="#c8a23a" />
				<B size={[2.2, 0.15, 0.08]} pos={[0, 3.4, 1.38]} color="#c8a23a" />
			</group>
			<group position={[-11.6, 8, -2]} rotation={[0, PI / 2, 0]}>
				<B size={[3.4, 4.2, 0.2]} color="#c8a23a" />
				<B size={[2.8, 3.6, 0.25]} color="#3a3a4a" />
				<B size={[1.2, 1.4, 0.3]} pos={[0, 0.5, 0]} color="#c8a080" />
				<B size={[2, 1.2, 0.3]} pos={[0, -0.9, 0]} color="#1a1a2a" />
			</group>
			<group position={[-9, 0, -6]}>
				<B size={[1.6, 2.4, 1.6]} pos={[0, 1.2, 0]} color="#3a1a10" />
				<Cyl r={0.9} h={0.15} seg={12} pos={[0, 2.5, 0]} color="#1a1a1a" />
				<Cyl r={0.2} r2={1.1} h={1.6} seg={8} pos={[0.4, 3.6, -0.4]} rot={[0.5, 0, 0.3]} color="#c8a23a" />
			</group>
		</>
	);
};

// ---------- 10  Counterfeit basement: flatbed press, drying lines of fake bills, bare bulb ----------
export const Basement: React.FC<{f: number; door?: number; run?: boolean}> = ({f, door = 0, run = true}) => {
	const brick = useTex(LX.brick, 6, 3);
	const floor = useTex(LX.cell, 8, 8);
	const ff = onTwos(f);
	const sw = Math.sin(ff * 0.15) * 0.15;
	return (
		<>
			<SkyDome top="#0a0808" bottom="#0a0808" />
			<Rig4 sky="#8a7a6a" ground="#1a1410" hemi={0.5} key="#ffd090" keyI={1.2} keyPos={[2, 10, 4]} rim="#6a8ad0" rimI={1.4} fill={0.35} span={12} />
			<Ground mat={floor} size={40} />
			{[
				[0, -8, 26, 0],
				[-9, 0, 18, PI / 2],
				[9, 0, 18, -PI / 2],
			].map(([x, z, w, rot], i) => (
				<group key={i} position={[x, 0, z]} rotation={[0, rot, 0]}>
					<mesh material={brick} position={[0, 5, 0]} receiveShadow>
						<boxGeometry args={[w, 10, 0.4]} />
					</mesh>
				</group>
			))}
			<B size={[26, 0.4, 18]} pos={[0, 10.2, 0]} color="#2a2420" />
			{[-6, 0, 6].map((x) => (
				<B key={x} size={[0.6, 0.6, 18]} pos={[x, 9.7, 0]} color="#3a2a1e" />
			))}
			{/* bare bulb swinging on its flex */}
			<group position={[0, 9.4, 0]} rotation={[0, 0, sw]}>
				<B size={[0.05, 2, 0.05]} pos={[0, -1, 0]} color="#1a1a1a" shadow={false} />
				<B size={[0.4, 0.5, 0.4]} pos={[0, -2.2, 0]} color="#fff0c0" glow={5} shadow={false} />
				<pointLight position={[0, -2.4, 0]} color="#ffd890" intensity={30} distance={22} decay={1.5} />
			</group>
			{/* the press: cast-iron frame, flywheel, inking rollers, platen, crank */}
			<group position={[0, 0, -3]}>
				<B size={[6, 2.6, 3.4]} pos={[0, 1.3, 0]} color="#2a2e30" />
				<B size={[5.6, 0.3, 3]} pos={[0, 2.75, 0]} color="#5a5e60" />
				{[-2.4, 2.4].map((x) => (
					<B key={x} size={[0.5, 4, 3.4]} pos={[x, 4.2, 0]} color="#2a2e30" />
				))}
				<B size={[5.4, 0.6, 3.2]} pos={[0, 6, 0]} color="#3a3e40" />
				{[0, 1].map((k) => (
					<Cyl key={k} r={0.35} h={4.6} seg={8} pos={[0, 3.6 + k * 0.8, -0.8 + k * 0.4]} rot={[0, 0, PI / 2]} color={k ? '#1a1a1a' : '#4a6a4a'} />
				))}
				<group position={[3.4, 3.6, 0]} rotation={[run ? ff * 0.25 : 0, 0, 0]}>
					<Cyl r={1.8} h={0.3} seg={10} rot={[0, 0, PI / 2]} color="#3a3e40" />
					{[0, 1, 2].map((k) => (
						<B key={k} size={[0.2, 3.4, 0.25]} rot={[(k * PI) / 3, 0, 0]} color="#2a2e30" />
					))}
				</group>
				<B size={[2.6, 0.06, 1.2]} pos={[0, 2.95, 0.6]} color="#c8d8b8" shadow={false} />
			</group>
			{/* drying lines of fresh fake twenties */}
			{[-1.5, 1.5].map((z) => (
				<group key={z}>
					<B size={[16, 0.04, 0.04]} pos={[0, 7.4, z]} color="#c8b89a" shadow={false} />
					{Array.from({length: 12}, (_, i) => (
						<B key={i} size={[1.0, 0.5, 0.02]} pos={[-7 + i * 1.25, 7.1, z]} rot={[0, 0, Math.sin(i + ff * 0.1) * 0.05]} color={i % 2 ? '#7a9a6a' : '#8aaa78'} shadow={false} />
					))}
				</group>
			))}
			{/* crates of paper, ink cans, a workbench with plates */}
			{[[-6, -5], [-6.6, -2.8], [6, -5]].map(([x, z], i) => (
				<B key={i} size={[2, 1.8, 1.8]} pos={[x, 0.9 + (i === 1 ? 0 : 0), z]} rot={[0, i * 0.3, 0]} color="#7a5a3a" />
			))}
			{[[-5, 2], [-4.3, 2.4]].map(([x, z], i) => (
				<Cyl key={i} r={0.4} h={0.7} seg={8} pos={[x, 0.35, z]} color={i ? '#2a4a2a' : '#1a1a1a'} />
			))}
			<group position={[6, 0, 1]}>
				<B size={[3, 0.3, 2]} pos={[0, 2.6, 0]} color="#5a3a22" />
				<B size={[0.3, 2.6, 0.3]} pos={[-1.3, 1.3, -0.8]} color="#4a2a18" />
				<B size={[0.3, 2.6, 0.3]} pos={[1.3, 1.3, 0.8]} color="#4a2a18" />
				<B size={[1.2, 0.08, 0.6]} pos={[-0.4, 2.8, 0]} color="#c87a3a" />
				<CashStack n={8} />
			</group>
			{/* the door (stairs up) with daylight when it bursts open */}
			<group position={[-8.6, 0, 4]} rotation={[0, PI / 2, 0]}>
				<B size={[3.2, 6.4, 0.3]} pos={[0, 3.2, -0.2]} color={door > 0 ? '#ffe8c0' : '#140e0a'} glow={door * 3} shadow={false} />
				<group position={[-1.6, 0, 0]} rotation={[0, -door * 1.6, 0]}>
					<B size={[3, 6.2, 0.25]} pos={[1.5, 3.1, 0]} color="#4a3020" />
				</group>
				{door > 0 ? <pointLight position={[0, 4, 2]} color="#fff0d0" intensity={60 * door} distance={24} /> : null}
			</group>
		</>
	);
};

// ---------- 11  Alcatraz: the rock, the cellhouse, lighthouse, fog ----------
export const Alcatraz: React.FC<{f: number}> = ({f}) => {
	const rock = useTex(LX.rock, 6, 3);
	const ff = onTwos(f);
	return (
		<>
			<SkyDome top="#4a5462" bottom="#9aa0a4" fog="#8a9094" near={40} far={260} />
			<Rig4 sky="#c8d0d8" ground="#3a3e40" hemi={1.0} key="#e8ecf0" keyI={1.2} keyPos={[14, 10, 10]} rim="#c8d8e8" rimI={1.6} fill={0.6} span={50} />
			<Water f={f} y={0} deep="#2a3a44" mid="#3a4a54" hi="#a8b8c0" flow={[0.003, 0.004]} size={700} />
			<group position={[0, 0, -60]}>
				<mesh material={rock} position={[0, 4, 0]} castShadow receiveShadow>
					<boxGeometry args={[70, 10, 34]} />
				</mesh>
				<mesh material={rock} position={[-8, 11, -4]} castShadow receiveShadow>
					<boxGeometry args={[46, 6, 24]} />
				</mesh>
				{/* the cellhouse: long block with tall barred windows */}
				<B size={[34, 9, 12]} pos={[-6, 18.5, -4]} color="#c8c4b4" />
				<B size={[34.6, 1, 12.6]} pos={[-6, 23.5, -4]} color="#8a8678" />
				{Array.from({length: 12}, (_, i) => (
					<B key={i} size={[1.2, 5, 0.2]} pos={[-21 + i * 2.7, 18.5, 2.05]} color="#2a2e34" shadow={false} />
				))}
				{/* lighthouse with rotating beam, water tower, guard house */}
				<group position={[16, 14, -2]}>
					<B size={[3, 16, 3]} pos={[0, 8, 0]} color="#e8e4da" />
					<B size={[4, 1, 4]} pos={[0, 16.5, 0]} color="#2a2a2a" />
					<B size={[2.4, 2.4, 2.4]} pos={[0, 18.2, 0]} color="#fff4c8" glow={3} shadow={false} />
					<group position={[0, 18.2, 0]} rotation={[0, ff * 0.08, 0]}>
						<mesh position={[0, 0, 22]}>
							<boxGeometry args={[2, 2, 44]} />
							<meshBasicMaterial color="#fff4c8" transparent opacity={0.12} depthWrite={false} />
						</mesh>
					</group>
				</group>
				<group position={[26, 9, 6]}>
					{[[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].map(([x, z], i) => (
						<B key={i} size={[0.3, 8, 0.3]} pos={[x, 4, z]} color="#3a3a3a" />
					))}
					<Cyl r={2.6} h={4} seg={10} pos={[0, 10, 0]} color="#7a7468" />
				</group>
				<B size={[5, 4, 5]} pos={[-30, 11, 8]} color="#a8a498" />
				<B size={[24, 1.4, 4]} pos={[-20, 1, 18]} color="#5a5048" />
			</group>
			<Birds f={f} n={7} from={[-30, 30, -40]} color="#e8e8e8" />
			<Fog f={f} n={12} center={[0, 3, -30]} size={[120, 6, 80]} color="#c8ccd0" op={0.18} />
		</>
	);
};

// Prison cell (1940s): bars, cot, steel sink, high window
export const Cell: React.FC<{f: number; door?: number}> = ({f, door = 0}) => {
	const wall = useTex(LX.cell, 4, 2);
	return (
		<>
			<SkyDome top="#141618" bottom="#141618" />
			<Rig4 sky="#a8b0b8" ground="#2a2a2a" hemi={0.6} key="#e8ecf0" keyI={1.4} keyPos={[-6, 12, -4]} rim="#8aa0c0" rimI={1.4} fill={0.4} span={10} />
			<Ground mat={wall} size={30} />
			{[
				[0, -5, 12, 0],
				[-5, 0, 10, PI / 2],
				[5, 0, 10, -PI / 2],
			].map(([x, z, w, rot], i) => (
				<group key={i} position={[x, 0, z]} rotation={[0, rot, 0]}>
					<mesh material={wall} position={[0, 5, 0]} receiveShadow>
						<boxGeometry args={[w, 10, 0.4]} />
					</mesh>
				</group>
			))}
			<B size={[12, 0.4, 10]} pos={[0, 9, 0]} color="#5a5e60" />
			{/* high barred window with a shaft of light */}
			<group position={[1, 7.6, -4.7]}>
				<B size={[2.4, 1.4, 0.2]} color="#e8f0ff" glow={1.4} shadow={false} />
				{[-0.8, -0.3, 0.2, 0.7].map((x) => (
					<B key={x} size={[0.12, 1.4, 0.3]} pos={[x, 0, 0.05]} color="#2a2a2a" />
				))}
				<pointLight position={[0, -1, 1.5]} color="#e0e8ff" intensity={14} distance={12} />
			</group>
			{/* cot, blanket, pillow, sink, toilet, a stack of letters */}
			<group position={[-3.4, 0, -1]}>
				<B size={[2.4, 0.3, 6]} pos={[0, 2, 0]} color="#5a5e60" />
				<B size={[2.2, 0.3, 5]} pos={[0, 2.3, 0.4]} color="#6a6a5a" />
				<B size={[1.6, 0.4, 0.9]} pos={[0, 2.45, -2.4]} color="#e8e4da" />
				{[[-1, -2.8], [1, -2.8], [-1, 2.8], [1, 2.8]].map(([x, z], i) => (
					<B key={i} size={[0.15, 2, 0.15]} pos={[x, 1, z]} color="#3a3e40" />
				))}
			</group>
			<group position={[3.8, 0, -3.6]}>
				<B size={[1.6, 0.8, 1.2]} pos={[0, 3.2, 0]} color="#a8acb0" />
				<B size={[1.2, 1.4, 1.2]} pos={[0, 0.7, 0.4]} color="#a8acb0" />
			</group>
			{/* the barred front with the door slamming */}
			<group position={[0, 0, 4.8]}>
				<B size={[12, 0.4, 0.4]} pos={[0, 8.6, 0]} color="#3a3e44" />
				<B size={[12, 0.3, 0.3]} pos={[0, 4.6, 0]} color="#3a3e44" />
				{Array.from({length: 12}, (_, i) => (i >= 4 && i <= 7 ? null : <B key={i} size={[0.18, 8.6, 0.18]} pos={[-5.5 + i, 4.3, 0]} color="#3a3e44" />))}
				<group position={[-1.5 + door * 4, 0, 0.3]}>
					{[0, 1, 2, 3].map((k) => (
						<B key={k} size={[0.18, 8.4, 0.18]} pos={[k, 4.3, 0]} color="#4a4e54" />
					))}
					<B size={[3.4, 0.3, 0.3]} pos={[1.5, 4.6, 0]} color="#4a4e54" />
					<B size={[3.4, 0.3, 0.3]} pos={[1.5, 8.3, 0]} color="#4a4e54" />
				</group>
			</group>
			<Fog f={f} n={3} center={[0, 6, 0]} size={[6, 2, 6]} color="#c8d0d8" op={0.06} />
		</>
	);
};

// ---------- 12  The records office desk, 1947: the death certificate ----------
export const RecordsDesk: React.FC<{f: number; lamp?: number}> = ({f, lamp = 1}) => {
	const wood = useTex(LX.parquet('#5a3a22'), 2, 2);
	return (
		<>
			<SkyDome top="#0e0c0a" bottom="#0e0c0a" />
			<Rig4 sky="#c8b898" ground="#2a1a10" hemi={0.45} key="#ffd8a0" keyI={1.2 * lamp} keyPos={[-4, 10, 4]} rim="#7a9ad8" rimI={1.4} fill={0.3} span={8} />
			<mesh material={wood} position={[0, 2.4, 0]} receiveShadow castShadow>
				<boxGeometry args={[16, 0.4, 10]} />
			</mesh>
			<B size={[16.4, 0.2, 10.4]} pos={[0, 2.15, 0]} color="#3a2214" />
			{/* green-shaded banker's lamp */}
			<group position={[-5, 2.6, -2.6]}>
				<B size={[1.4, 0.2, 1]} color="#c8a23a" />
				<Cyl r={0.08} h={1.8} seg={6} pos={[0, 0.9, 0]} color="#c8a23a" />
				<B size={[2.6, 0.5, 0.9]} pos={[0, 1.9, 0.4]} rot={[0.2, 0, 0]} color="#1e5a3a" />
				<B size={[2.2, 0.05, 0.6]} pos={[0, 1.62, 0.4]} color="#fff0c8" glow={4 * lamp} shadow={false} />
				<pointLight position={[0, 1.3, 1.4]} color="#ffd890" intensity={16 * lamp} distance={14} />
			</group>
			<Typewriter pos={[5, 2.6, -2.2]} rot={-0.35} c="#2a2a2e" />
			<CandlePhone pos={[6.6, 2.6, 1.6]} rot={-0.6} />
			{/* filing trays, a rubber stamp, a pen, the little souvenir tower */}
			<group position={[-5.6, 2.6, 2]}>
				{[0, 1].map((k) => (
					<group key={k} position={[0, k * 0.5, 0]}>
						<B size={[2.4, 0.08, 1.8]} color="#5a3a22" />
						<B size={[2.2, 0.06, 1.6]} pos={[0, 0.08, 0]} color="#efe6cc" shadow={false} />
					</group>
				))}
			</group>
			<RubberStamp pos={[3.4, 2.62, 2.6]} down={1} />
			<group position={[-2.6, 2.62, -3.6]} scale={0.035}>
				<EiffelTower lit={0} />
			</group>
			<Smoke f={f} pos={[6, 2.6, -3.6]} n={3} h={2} color="#6a6a72" scale={0.1} spread={0.1} />
		</>
	);
};

// The certificate sheet with ruled boxes (3D) on the desk
export const Certificate: React.FC<{typed?: number}> = ({typed = 0}) => (
	<group>
		<B size={[5.2, 0.04, 6.6]} color="#efe6cc" shadow={false} />
		<B size={[4.8, 0.05, 0.08]} pos={[0, 0.02, -2.6]} color="#3a3630" shadow={false} />
		<BlockText text="CERTIFICATE OF DEATH" size={0.24} depth={0.02} color="#2a2620" position={[0, 0.05, -2.95]} rotation={[-PI / 2, 0, 0]} />
		{Array.from({length: 8}, (_, i) => (
			<group key={i} position={[0, 0.03, -2 + i * 0.6]}>
				<B size={[4.8, 0.02, 0.03]} color="#6a6458" shadow={false} />
				<B size={[1.2 + ((i * 7) % 5) * 0.2, 0.02, 0.08]} pos={[-1.6, 0.01, -0.22]} color="#8a8478" shadow={false} />
				{i !== 4 && i < 7 ? <B size={[1.6 + ((i * 3) % 4) * 0.3, 0.02, 0.1]} pos={[0.8, 0.01, -0.22]} color="#2a2a30" shadow={false} /> : null}
			</group>
		))}
		<BlockText text="OCCUPATION" size={0.16} depth={0.02} color="#6a6458" position={[-1.6, 0.05, 0.25]} rotation={[-PI / 2, 0, 0]} />
		{typed > 0 ? (
			<group position={[0.55, 0.05, 0.3]} scale={typed}>
				<BlockText text="APPRENTICE SALESMAN" size={0.15} depth={0.04} color="#1a1a22" position={[0, 0, 0]} rotation={[-PI / 2, 0, 0]} />
			</group>
		) : null}
		<B size={[1.2, 0.05, 1.2]} pos={[1.6, 0.03, 2.6]} rot={[0, 0.3, 0]} color="#8a2a2a" shadow={false} />
	</group>
);

// A single counterfeit $20 (for the basement inserts)
export const FakeBill: React.FC = () => (
	<group>
		<B size={[1.6, 0.03, 0.7]} color="#c8d4b4" shadow={false} />
		<B size={[1.4, 0.035, 0.55]} color="#6a8a5a" shadow={false} />
		<B size={[0.4, 0.04, 0.4]} color="#4a6a3a" shadow={false} />
	</group>
);

// Instanced crowd of tiny passers-by for wide Paris shots
export const Strollers: React.FC<{f: number; n?: number; area: [number, number, number, number]; seed?: number}> = ({f, n = 30, area, seed = 2}) => {
	const ref = useRef<THREE.InstancedMesh>(null);
	const geo = useMemo(() => new THREE.BoxGeometry(1.2, 4.2, 0.8), []);
	const mat = useMemo(() => new THREE.MeshLambertMaterial({color: '#ffffff', flatShading: true}), []);
	const data = useMemo(() => {
		const r = rnd(seed);
		return Array.from({length: n}, () => ({x: area[0] + r() * (area[1] - area[0]), z: area[2] + r() * (area[3] - area[2]), v: (r() - 0.5) * 0.12, c: ['#2a2a30', '#5a4a3a', '#6a2a2a', '#3a4a5a', '#e8e0cc'][Math.floor(r() * 5)]}));
	}, [n, area, seed]);
	useLayoutEffect(() => {
		const m = new THREE.Matrix4();
		const c = new THREE.Color();
		const ff = onTwos(f);
		data.forEach((d, i) => {
			m.makeTranslation(d.x, 2.1 + Math.abs(Math.sin(ff * 0.3 + i)) * 0.1, d.z + d.v * ff);
			ref.current!.setMatrixAt(i, m);
			ref.current!.setColorAt(i, c.set(d.c));
		});
		ref.current!.instanceMatrix.needsUpdate = true;
		if (ref.current!.instanceColor) ref.current!.instanceColor.needsUpdate = true;
	});
	return <instancedMesh ref={ref} args={[geo, mat, n]} castShadow frustumCulled={false} />;
};
