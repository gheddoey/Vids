import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Card, Ground, Stage3D} from '../toon/Stage3D';
import {CafeBack, Defs} from './sets';
import {CafeRoom} from './Cafe25';
export const Test25: React.FC<{s: number; mode: number}> = ({mode}) => {
	const cam = {x: -500, y: -700, z: 2300, yaw: -14, pitch: 4};
	return (
		<AbsoluteFill>
			<svg width={0} height={0} style={{position: 'absolute'}}><Defs /></svg>
			<Stage3D cam={cam} bg="#f0f">
				{mode === 2 && <CafeRoom f={0} skip="lamps" />}{mode === 5 && <CafeRoom f={0} skip="walls" />}{mode === 6 && <CafeRoom f={0} skip="floor" />}
				{mode >= 3 && mode <= 4 && (
					<Card x={0} y={0} z={-1100} vb={[-2200, -2300, 4400, 2050]} s={1.35} noDof res={0.6}>
						<CafeBack f={0} />
					</Card>
				)}
				{mode === 3 && (
					<Ground x0={-2970} x1={2970} z0={-1100} z1={1500}>
						<rect x={-2970} y={-1100} width={5940} height={2600} fill="#3a7" />
					</Ground>
				)}
				{mode === 4 && [-1, 1].map((sd) => (
					<Card key={sd} x={sd * 2970} y={0} z={-1100} vb={[0, -2770, 2600, 2770]} anchor={[0, 1]} ry={-90} noDof res={0.4}>
						<rect x={0} y={-2770} width={2600} height={2770} fill={sd < 0 ? '#37a' : '#a73'} />
					</Card>
				))}
			</Stage3D>
		</AbsoluteFill>
	);
};
