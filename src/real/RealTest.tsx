import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Person, REST, Pose} from './Person';
import {DETECTIVE, ELS, GENIUS, JAN, KEYS, LEO, LOCAL, MONSTER, SPEEDY, WARDEN} from './cast';

const ALL = [LEO, SPEEDY, GENIUS, MONSTER, KEYS, JAN, ELS, LOCAL, DETECTIVE, WARDEN];
const EXPR: Partial<Pose>[] = [
	{mouth: 'smirk', eyes: 'half', brow: 0.3},
	{mouth: 'open', eyes: 'wide', brow: -0.6, browUp: 1, sweat: 1},
	{mouth: 'closed', eyes: 'squint', brow: 0.6},
	{mouth: 'grit', eyes: 'open', brow: 1},
	{mouth: 'grin', eyes: 'half', browUp: 0.5},
	{mouth: 'o', eyes: 'wide', browUp: 1},
	{mouth: 'smile', eyes: 'open'},
	{mouth: 'talkA', eyes: 'open', brow: -0.2},
	{mouth: 'frown', eyes: 'half', brow: 0.4},
	{mouth: 'closed', eyes: 'open', brow: 0.2},
];
/** sheet: 0 = full-body lineup, 1 = face close-ups. */
export const RealTest: React.FC<{sheet: number}> = ({sheet}) => {
	const f = useCurrentFrame();
	if (sheet === 0)
		return (
			<AbsoluteFill style={{background: 'linear-gradient(#e9e2d2,#cfc4ae)'}}>
				<svg viewBox="0 0 1080 1920" width={1080} height={1920}>
					{ALL.map((lk, i) => (
						<Person key={i} look={lk} f={f} p={{...REST, x: 110 + (i % 5) * 215, y: 900 + Math.floor(i / 5) * 900, s: 0.78 * (i === 3 ? 1.05 : i === 4 ? 0.95 : 1), turn: 0.3 - (i % 3) * 0.2, ...EXPR[i], aR: i === 0 ? 70 : 6, bR: i === 0 ? 60 : 8, hR: i === 0 ? 'point' : 'relax'}} />
					))}
				</svg>
			</AbsoluteFill>
		);
	return (
		<AbsoluteFill style={{background: 'linear-gradient(#2a3446,#151a24)'}}>
			<svg viewBox="0 0 1080 1920" width={1080} height={1920}>
				{ALL.slice(0, 6).map((lk, i) => (
					<g key={i} transform={`translate(${270 + (i % 2) * 540} ${(Math.floor(i / 2)) * 640 + 330}) scale(2.3)`}>
						<g transform="translate(0 830)">
							<Person look={lk} f={f} shadow={false} p={{...REST, turn: i % 2 ? -0.3 : 0.3, ...EXPR[i]}} />
						</g>
					</g>
				))}
			</svg>
		</AbsoluteFill>
	);
};
