// Rooftop (the lookout), police station (front desk + cells). Toon 3D, metres, y up.
import React from 'react';
import * as THREE from 'three';
import {glow, TBox, TCyl, TPanel} from '../toon3d/kit';
import {rnd} from '../toon/Actors';

export type PlaceTex = Record<'city' | 'brick' | 'notice' | 'policeWall' | 'roofTar', THREE.Texture>;

/** Flat roof with parapet, chimney stacks, TV aerials, a water tank and the London skyline. */
export const Rooftop: React.FC<{f: number; tex: PlaceTex}> = ({f, tex}) => (
	<group>
		<TBox pos={[0, -0.1, -2]} size={[16, 0.2, 14]} color="#ffffff" map={tex.roofTar} tile={2} ol={0.02} />
		{/* parapet along the front edge (the street side) */}
		<TBox pos={[0, 0.45, 3.1]} size={[16, 0.9, 0.3]} color="#ffffff" map={tex.brick} tile={1.2} ol={0.02} />
		<TBox pos={[0, 0.94, 3.1]} size={[16.2, 0.08, 0.45]} color="#c9c2b0" ol={0.015} />
		{/* chimney stacks with pots */}
		{[[-3.5, -1.5], [2.8, -3.2], [-0.5, -6.5], [5.5, -0.8]].map(([x, z], i) => (
			<group key={i} position={[x, 0, z]}>
				<TBox pos={[0, 1.1, 0]} size={[1.4, 2.2, 0.7]} color="#ffffff" map={tex.brick} tile={1.2} ol={0.02} />
				<TBox pos={[0, 2.25, 0]} size={[1.5, 0.1, 0.8]} color="#c9c2b0" ol={0.015} />
				{[-0.45, 0, 0.45].map((px) => <TCyl key={px} pos={[px, 2.55, 0]} r={0.12} r2={0.1} h={0.5} color="#b8643a" ol={0.012} />)}
				{i % 2 === 0 && (
					<group position={[0.2, 2.3, 0]}>
						<TBox pos={[0, 0.8, 0]} size={[0.03, 1.6, 0.03]} color="#2a2a2a" ol={0.006} />
						{[1.2, 1.4, 1.55].map((y, k) => <TBox key={y} pos={[0, y, 0]} size={[0.8 - k * 0.15, 0.025, 0.025]} color="#2a2a2a" ol={0.005} />)}
						<TBox pos={[0, 1.4, 0]} size={[0.025, 0.025, 0.6]} color="#2a2a2a" ol={0.005} />
					</group>
				)}
			</group>
		))}
		{/* water tank + skylight */}
		<group position={[-5.5, 0, -4]}>
			<TBox pos={[0, 0.6, 0]} size={[1.6, 1.2, 1.2]} color="#7a8088" ol={0.02} />
			{[-0.6, 0.6].map((x) => <TBox key={x} pos={[x, 1.3, 0]} size={[0.05, 0.2, 1.2]} color="#5a5e66" ol={0.008} />)}
		</group>
		<group position={[1.5, 0, 0.2]}>
			<TBox pos={[0, 0.25, 0]} size={[1.2, 0.5, 0.9]} color="#5a5e66" ol={0.02} />
			<TBox pos={[0, 0.52, 0]} size={[1.1, 0.04, 0.8]} color="#ffdf9a" emissive={0.6} ol={0.01} />
		</group>
		{/* far skyline (Post Office Tower, rooftops, lit windows) */}
		<TPanel pos={[0, 6, -28]} w={70} h={32} map={tex.city} basic />
		{/* drifting cloud wisps */}
		{[0, 1, 2].map((i) => (
			<mesh key={i} position={[-12 + ((f * 0.02 + i * 9) % 30), 13 + i * 1.5, -22]} material={glow('#2a3460')}>
				<boxGeometry args={[6 + i * 2, 0.6, 0.1]} />
			</mesh>
		))}
		{Array.from({length: 30}, (_, i) => (
			<mesh key={`s${i}`} position={[(rnd(i) - 0.5) * 60, 12 + rnd(i + 2) * 10, -26]} material={glow('#e8ecff')}>
				<boxGeometry args={[0.08, 0.08, 0.01]} />
			</mesh>
		))}
	</group>
);

/** Police station: front desk with phone and lamp; cells along the right. */
export const PoliceStation: React.FC<{f: number; tex: PlaceTex; cellBars?: boolean}> = ({tex, cellBars = true}) => (
	<group>
		<TBox pos={[0, -0.05, 0]} size={[10, 0.1, 8]} color="#6a6e68" ol={0} />
		<TBox pos={[0, 1.5, -3.6]} size={[10, 3, 0.2]} color="#ffffff" map={tex.policeWall} tile={1} ol={0} />
		<TBox pos={[-5, 1.5, 0]} size={[0.2, 3, 8]} color="#9aa392" ol={0} />
		<TPanel pos={[-1.6, 1.8, -3.48]} w={1.6} h={1.1} map={tex.notice} ol={0.02} />
		{/* window with the blue lamp outside */}
		<TBox pos={[-3.7, 1.9, -3.46]} size={[1.2, 1.1, 0.05]} color="#1a2440" ol={0.03} />
		<TBox pos={[-3.7, 1.9, -3.4]} size={[0.05, 1.1, 0.06]} color="#e8e2d2" ol={0.008} />
		<mesh position={[-3.7, 2.15, -3.6]} material={glow('#4a8aff')}>
			<boxGeometry args={[0.3, 0.3, 0.1]} />
		</mesh>
		{/* front desk */}
		<TBox pos={[-1.5, 0.55, -1.2]} size={[3, 1.1, 0.7]} color="#5a3a24" ol={0.02} />
		<TBox pos={[-1.5, 1.12, -1.2]} size={[3.1, 0.05, 0.8]} color="#7a5034" ol={0.015} />
		<group position={[-2.3, 1.145, -1.25]}>
			<TBox pos={[0, 0.05, 0]} size={[0.2, 0.1, 0.22]} color="#1a1a1e" ol={0.008} />
			<TCyl pos={[0, 0.1, 0.04]} rot={[0.3, 0, 0]} r={0.065} h={0.01} color="#e8e4d8" ol={0.004} />
		</group>
		<group position={[-0.5, 1.145, -1.3]}>
			<TBox pos={[0, 0.02, 0]} size={[0.5, 0.04, 0.35]} color="#f2ead6" ol={0.008} />
			<TBox pos={[0.3, 0.06, 0.1]} size={[0.04, 0.12, 0.04]} color="#2a2a2e" ol={0.006} />
		</group>
		<group position={[-0.1, 1.145, -1.4]}>
			<TCyl pos={[0, 0.02, 0]} r={0.09} h={0.04} color="#2a2a30" ol={0.01} />
			<TBox pos={[0, 0.22, 0]} size={[0.025, 0.4, 0.025]} color="#2a2a30" ol={0.008} />
			<TCyl pos={[0, 0.45, 0.1]} rot={[1.1, 0, 0]} r={0.12} r2={0.05} h={0.16} color="#2a2a30" ol={0.01} />
			<pointLight position={[0, 0.38, 0.25]} color="#ffd8a0" intensity={1.8} distance={4} decay={1.4} />
		</group>
		{/* cells on the right */}
		<group position={[3, 0, -1]}>
			<TBox pos={[0, 1.5, -2.5]} size={[4, 3, 0.2]} color="#8a9284" ol={0} />
			<TBox pos={[-2, 1.5, -1.2]} size={[0.2, 3, 2.6]} color="#8a9284" ol={0.02} />
			<TBox pos={[0, 0.25, -2]} size={[1.8, 0.1, 0.7]} color="#5a5e66" ol={0.015} />
			{cellBars && Array.from({length: 14}, (_, i) => <TCyl key={i} pos={[-1.8 + i * 0.28, 1.5, 0.15]} r={0.025} h={3} color="#2e3036" ol={0.008} />)}
			{cellBars && <TBox pos={[0, 2.2, 0.15]} size={[3.9, 0.06, 0.06]} color="#2e3036" ol={0.008} />}
			<mesh position={[0, 2.8, -1]} material={glow('#fff6d8')}>
				<boxGeometry args={[0.5, 0.04, 0.15]} />
			</mesh>
			<pointLight position={[0, 2.6, -0.8]} color="#fff0d0" intensity={2} distance={5} decay={1.3} />
		</group>
		<pointLight position={[-1.5, 2.8, 0]} color="#fff0d0" intensity={2.2} distance={7} decay={1.3} />
	</group>
);
