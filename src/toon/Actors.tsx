// Shared 2.5D helpers: characters and props as billboard cards with ground shadows.
import React from 'react';
import {Card} from './Stage3D';
import {Look, Pose, Toon} from './Toon';

/** A character as a billboard card at depth z, with a soft shadow on the ground. */
export const Actor: React.FC<{look: Look; p: Pose; z: number; light?: number; rim?: string; holdL?: React.ReactNode; holdR?: React.ReactNode; front?: React.ReactNode; shadow?: boolean; groundY?: number; dim?: number}> = ({look, p, z, light = 0.6, rim, holdL, holdR, front, shadow = true, groundY = 0, dim = 0}) => (
	<>
		{shadow && (
			<Card x={p.x - light * 30} y={groundY - 1} z={z} vb={[-200, -60, 400, 120]} anchor={[0.5, 0.5]} rx={90} s={p.s} noDof>
				<ellipse cx={0} cy={0} rx={125 * (look.width ?? 1)} ry={42} fill="rgba(15,8,15,0.35)" />
			</Card>
		)}
		<Card x={p.x} y={p.y} z={z} vb={[-360, -1060, 720, 1120]} anchor={[0.5, 1060 / 1120]} s={p.s} billboard haze={dim} hazeColor="#05060c">
			<Toon look={look} p={{...p, x: 0, y: 0, s: 1}} shadow={false} light={light} rim={rim} holdL={holdL} holdR={holdR} front={front} />
		</Card>
	</>
);

/** Any SVG prop as a billboard card standing on the ground at (x, z); draw it with its base at y = 0. */
export const Prop: React.FC<{x: number; z: number; y?: number; w?: number; h?: number; s?: number; ry?: number; rz?: number; billboard?: boolean; haze?: number; hazeColor?: string; noDof?: boolean; res?: number; children: React.ReactNode}> = ({x, z, y = 0, w = 700, h = 900, s = 1, ry = 0, rz = 0, billboard = true, haze, hazeColor, noDof, res, children}) => (
	<Card x={x} y={y} z={z} vb={[-w / 2, -h + 40, w, h]} anchor={[0.5, (h - 40) / h]} s={s} ry={ry} rz={rz} billboard={billboard} haze={haze} hazeColor={hazeColor} noDof={noDof} res={res}>
		{children}
	</Card>
);

/** A flat card centred on (x, y, z) — for effects, labels, floating things. */
export const Float: React.FC<{x: number; y: number; z: number; w?: number; h?: number; s?: number; rz?: number; billboard?: boolean; noDof?: boolean; children: React.ReactNode}> = ({x, y, z, w = 400, h = 400, s = 1, rz = 0, billboard = true, noDof = true, children}) => (
	<Card x={x} y={y} z={z} vb={[-w / 2, -h / 2, w, h]} anchor={[0.5, 0.5]} s={s} rz={rz} billboard={billboard} noDof={noDof}>
		{children}
	</Card>
);

export const rnd = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
