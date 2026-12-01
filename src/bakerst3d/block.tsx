// Baker Street block as a 3D toon diorama: three buildings (Le Sac, Chicken Inn, Lloyds Bank) above ground,
// and the ground sliced open at z = 0 showing the shaft, the tunnel, the bank basement corridor and the vault.
// Units: metres, y up. Cavities are 1.8 m deep (z -1.8 .. 0); solid soil behind (z -5 .. -1.8).
import React from 'react';
import * as THREE from 'three';
import {glow, INK3, TBox, TCyl, TPanel} from '../toon3d/kit';
import {rnd} from '../toon/Actors';

export type BlockTex = Record<'soil' | 'leSac' | 'chicken' | 'lloyds' | 'stone' | 'tiles' | 'message' | 'city' | 'brick', THREE.Texture>;
export const TUN = {y0: -4.3, y1: -2.4, x0: -6.8, x1: 6.4};
export const BASE = {y0: -2.2, y1: -0.2};
export const COR = {x0: 1.0, x1: 4.45};
export const VAULT = {x0: 4.75, x1: 9.2};
export const HOLE = {x0: 5.6, x1: 6.4};
const ZB = -1.8; // back wall of the cavities

const Soil: React.FC<{x0: number; x1: number; y0: number; y1: number; tex: THREE.Texture; z0?: number; z1?: number}> = ({x0, x1, y0, y1, tex, z0 = ZB, z1 = 0}) => (
	<TBox pos={[(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]} size={[x1 - x0, y1 - y0, z1 - z0]} color="#ffffff" map={tex} tile={1.6} ol={0.03} />
);

export type VaultState = {opened?: number; message?: number; doorOpen?: number; hole?: number; dug?: number};
export const Block: React.FC<{f: number; tex: BlockTex; morning?: boolean; v?: VaultState; above?: boolean}> = ({f, tex, morning, v = {}, above = true}) => {
	const {opened = 0, message = 0, doorOpen = 0, hole = 1, dug = 1} = v;
	const tunX1 = TUN.x0 + (TUN.x1 - TUN.x0) * dug;
	const boxes = React.useMemo(() => Array.from({length: 12 * 7}, (_, i) => ({c: i % 12, r: Math.floor(i / 12), k: rnd(i + 40)})), []);
	return (
		<group>
			{/* ---------------- underground: solid soil around the cavities */}
			<Soil x0={-14} x1={14} y0={-6.5} y1={0} z0={-5} z1={ZB} tex={tex.soil} />
			<Soil x0={-14} x1={14} y0={-6.5} y1={TUN.y0} tex={tex.soil} />
			<Soil x0={-14} x1={TUN.x0} y0={TUN.y0} y1={0} tex={tex.soil} />
			<Soil x0={-5.6} x1={COR.x0} y0={TUN.y1} y1={0} tex={tex.soil} />
			<Soil x0={tunX1} x1={14} y0={TUN.y0} y1={TUN.y1} tex={tex.soil} />
			{/* slab under the basement, with the hole up into the vault */}
			<TBox pos={[(COR.x0 + HOLE.x0) / 2, -2.3, ZB / 2]} size={[HOLE.x0 - COR.x0, 0.2, -ZB]} color="#8a8478" ol={0.02} />
			<TBox pos={[(HOLE.x1 + VAULT.x1) / 2, -2.3, ZB / 2]} size={[VAULT.x1 - HOLE.x1, 0.2, -ZB]} color="#8a8478" ol={0.02} />
			{hole < 1 && <TBox pos={[(HOLE.x0 + HOLE.x1) / 2, -2.3, ZB / 2]} size={[HOLE.x1 - HOLE.x0, 0.2, -ZB]} color="#8a8478" ol={0.02} />}
			<Soil x0={VAULT.x1} x1={14} y0={TUN.y1} y1={0} tex={tex.soil} />
			<TBox pos={[(COR.x0 + VAULT.x1) / 2, -0.1, ZB / 2]} size={[VAULT.x1 - COR.x0, 0.2, -ZB]} color="#8a8478" ol={0.02} />
			{/* dividing wall corridor | vault, with the round vault door on the corridor side */}
			<TBox pos={[(COR.x1 + VAULT.x0) / 2, (BASE.y0 + BASE.y1) / 2, ZB / 2]} size={[VAULT.x0 - COR.x1, BASE.y1 - BASE.y0, -ZB]} color="#9a968c" ol={0.02} />
			<group position={[COR.x1 - 0.02, -1.15, -0.9]} rotation={[0, -doorOpen * 1.4, 0]}>
				<group position={[0, 0, doorOpen * 0]}>
					<TCyl rot={[0, 0, Math.PI / 2]} pos={[-0.1, 0, 0]} r={0.78} h={0.22} color="#9aa0a8" ol={0.025} seg={36} />
					<TCyl rot={[0, 0, Math.PI / 2]} pos={[-0.23, 0, 0]} r={0.2} h={0.08} color="#2a2d33" ol={0.012} />
					{[0, 1.05, 2.1].map((a) => <TBox key={a} pos={[-0.27, 0, 0]} rot={[a, 0, 0]} size={[0.05, 0.9, 0.06]} color="#c9a24a" ol={0.01} />)}
				</group>
			</group>
			{/* corridor dressing: tiled back wall, ceiling lamp, bench */}
			<TPanel pos={[(COR.x0 + COR.x1) / 2, (BASE.y0 + BASE.y1) / 2, ZB + 0.01]} w={COR.x1 - COR.x0} h={BASE.y1 - BASE.y0} map={tex.tiles} />
			<pointLight position={[2.6, -0.6, -0.6]} color="#fff0d0" intensity={morning ? 3 : 0.6} distance={5} decay={1.3} />
			{/* vault: 3D wall of safe-deposit boxes on the back wall */}
			<TBox pos={[(VAULT.x0 + VAULT.x1) / 2, (BASE.y0 + BASE.y1) / 2, ZB + 0.06]} size={[VAULT.x1 - VAULT.x0 - 0.1, BASE.y1 - BASE.y0 - 0.1, 0.12]} color="#6a5a3a" ol={0.02} />
			{boxes.map(({c, r, k}) => {
				const x = VAULT.x0 + 0.38 + c * 0.335, y = BASE.y0 + 0.28 + r * 0.2;
				const open = opened > 0 && k < 0.65 * opened;
				return (
					<group key={`${c}-${r}`} position={[x, y, ZB + 0.14]}>
						<TBox size={[0.3, 0.17, 0.03]} color={open ? '#1a140c' : '#c9a24a'} ol={0.006} shadow={false} />
						{open && (
							<group position={[-0.15, 0, 0.02]} rotation={[0, -1.6, 0]}>
								<TBox pos={[0.15, 0, 0]} size={[0.3, 0.17, 0.015]} color="#b8903a" ol={0.006} shadow={false} />
							</group>
						)}
						{!open && <TBox pos={[0.08, 0, 0.02]} size={[0.03, 0.03, 0.02]} color="#5a4a2a" ol={0} shadow={false} />}
					</group>
				);
			})}
			{message > 0 && <TPanel pos={[(VAULT.x0 + VAULT.x1) / 2, -0.4, ZB + 0.13]} w={VAULT.x1 - VAULT.x0 - 0.3} h={0.32} map={tex.message} alpha />}
			<pointLight position={[7, -0.6, -0.4]} color="#fff0d0" intensity={morning ? 3.5 : 1.6} distance={6} decay={1.3} />
			{/* tunnel: timber props + lamps; shaft with ladder under Le Sac */}
			{Array.from({length: 9}, (_, i) => {
				const x = TUN.x0 + 1.2 + i * 1.5;
				if (x > tunX1 - 0.3) return null;
				return (
					<group key={i} position={[x, 0, -0.9]}>
						<TBox pos={[0, TUN.y1 - 0.08, 0]} size={[0.16, 0.14, 1.7]} color="#8a6a42" ol={0.012} />
						<TBox pos={[0, (TUN.y0 + TUN.y1) / 2, ZB + 0.98]} size={[0.12, TUN.y1 - TUN.y0, 0.12]} color="#8a6a42" ol={0.012} />
					</group>
				);
			})}
			{[-4.5, -0.8, 3.2].map((x) =>
				x < tunX1 ? (
					<group key={x}>
						<mesh position={[x, TUN.y1 - 0.3, -0.9]} material={glow('#fff3c8')}>
							<sphereGeometry args={[0.07, 12, 8]} />
						</mesh>
						<pointLight position={[x, TUN.y1 - 0.4, -0.4]} color="#ffb860" intensity={2.4} distance={4.5} decay={1.3} />
					</group>
				) : null,
			)}
			{[-6.6, -5.8].map((x) => <TBox key={x} pos={[x, -2.1, -0.9]} size={[0.06, 4.2, 0.06]} color="#8a6a42" ol={0.008} />)}
			{Array.from({length: 14}, (_, i) => <TBox key={i} pos={[-6.2, -4.1 + i * 0.3, -0.9]} size={[0.8, 0.05, 0.05]} color="#8a6a42" ol={0.006} />)}
			{/* spoil heap + buckets + pick in the tunnel */}
			<TBox pos={[-5.9, TUN.y0 + 0.15, -1.2]} size={[0.9, 0.3, 0.8]} color="#6a5038" ol={0.015} />
			<TCyl pos={[-4.0, TUN.y0 + 0.15, -1.3]} r={0.15} r2={0.18} h={0.3} color="#6a6e76" ol={0.01} />
			{/* ground slab (pavement + road) floating over the cut, with a dark earth edge under it */}
			<TBox pos={[0, -0.08, 1.6]} size={[28, 0.16, 3.2]} color="#7a7a80" ol={0.02} />
			<TBox pos={[0, -0.12, 6.4]} size={[28, 0.1, 6.4]} color={morning ? '#5a5c64' : '#2a2c34'} ol={0} />
			<TBox pos={[0, -0.02, 3.2]} size={[28, 0.12, 0.18]} color="#9a968c" ol={0.012} />
			{/* ---------------- above ground */}
			{above && (
				<group>
					{/* Le Sac */}
					<TBox pos={[-6.5, 4.5, -3]} size={[4, 9, 6]} color="#8a4a36" map={tex.brick} tile={1.2} ol={0.03} />
					<TPanel pos={[-6.5, 4.5, 0.01]} w={4} h={9} map={tex.leSac} />
					{/* Chicken Inn */}
					<TBox pos={[-2.0, 4.0, -3]} size={[5, 8, 6]} color="#a85a3e" map={tex.brick} tile={1.2} ol={0.03} />
					<TPanel pos={[-2.0, 4.0, 0.01]} w={5} h={8} map={tex.chicken} />
					{/* Lloyds Bank */}
					<TBox pos={[5.0, 5.0, -3]} size={[9, 10, 6]} color="#d8d0bc" map={tex.stone} tile={1.5} ol={0.03} />
					<TPanel pos={[5.0, 5.0, 0.01]} w={9} h={10} map={tex.lloyds} />
					{[1.2, 8.8].map((x) => <TCyl key={x} pos={[x, 1.95, 0.25]} r={0.22} h={3.9} color="#e8e2d2" ol={0.02} />)}
					<TBox pos={[5, 4.05, 0.25]} size={[8.4, 0.3, 0.6]} color="#e8e2d2" ol={0.02} />
					{/* street lamps */}
					{[-9, -0.5, 10].map((x) => (
						<group key={x} position={[x, 0, 2.6]}>
							<TCyl pos={[0, 2, 0]} r={0.07} h={4} color="#1a1a22" ol={0.012} />
							<TBox pos={[0, 4.1, 0]} size={[0.34, 0.4, 0.34]} color="#fff0b8" emissive={morning ? 0.2 : 0.9} ol={0.02} />
							{!morning && <pointLight position={[0, 3.9, 0.3]} color="#ffc878" intensity={9} distance={12} decay={1.4} />}
						</group>
					))}
					{/* skyline backdrop */}
					<TPanel pos={[0, 8, -30]} w={80} h={36} map={tex.city} basic />
				</group>
			)}
			<TBox pos={[0, -6.6, -2]} size={[28, 0.2, 8]} color={INK3} ol={0} />
		</group>
	);
};

// ---------------------------------------------------------------- loot (cash bundles + jewels) for inserts
export const CashBundle: React.FC<{pos: [number, number, number]; rot?: [number, number, number]}> = ({pos, rot = [0, 0, 0]}) => (
	<group position={pos} rotation={rot}>
		<TBox size={[0.26, 0.07, 0.13]} color="#9ab890" ol={0.008} />
		<TBox size={[0.05, 0.074, 0.134]} color="#e8d8a8" ol={0} />
	</group>
);
export const Jewel: React.FC<{pos: [number, number, number]; c?: string; s?: number}> = ({pos, c = '#9ae8ff', s = 1}) => (
	<mesh position={pos} scale={s} material={glow(c)}>
		<octahedronGeometry args={[0.035, 0]} />
	</mesh>
);
