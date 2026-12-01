// Antwerp heist sets for the 2.5D stage. Each set = projected polys (floors/walls/roads) + cards (everything else).
import React from 'react';
import {Card, ellipseXZ, Poly, quadXY, quadXZ, quadZY, V3} from '../toon/Stage3D';
import {INK, onTwos, Toon, BASE, Look} from '../toon/Toon';
import {Float, Prop, rnd} from '../toon/Actors';
import {BigText, BoxWall, Diamond, Dog as _Dog, Envelope, HeatSensor, Key, LightSensor, MagnetSensor, Monitor, Plant, SIGNF, Turnstile, VaultDoor} from './props';

void _Dog;
const SANS = '"Inter", sans-serif';

// ---------------------------------------------------------------- shared defs
export const AwDefs: React.FC = () => (
	<svg width={0} height={0} style={{position: 'absolute'}}>
		<defs>
			<radialGradient id="glowW">
				<stop offset="0%" stopColor="#fff3c8" stopOpacity={0.9} />
				<stop offset="100%" stopColor="#fff3c8" stopOpacity={0} />
			</radialGradient>
			<radialGradient id="glowO">
				<stop offset="0%" stopColor="#ffb54a" stopOpacity={0.8} />
				<stop offset="100%" stopColor="#ff8a2a" stopOpacity={0} />
			</radialGradient>
			<radialGradient id="glowR">
				<stop offset="0%" stopColor="#ff3a3a" stopOpacity={0.8} />
				<stop offset="100%" stopColor="#ff3a3a" stopOpacity={0} />
			</radialGradient>
			<linearGradient id="beamY" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stopColor="#fff6cf" stopOpacity={0.65} />
				<stop offset="100%" stopColor="#fff6cf" stopOpacity={0} />
			</linearGradient>
			<linearGradient id="heatCone" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stopColor="#ff4a3a" stopOpacity={0.5} />
				<stop offset="100%" stopColor="#ff4a3a" stopOpacity={0} />
			</linearGradient>
			<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0%" stopColor="#bcd6e6" />
				<stop offset="100%" stopColor="#7d9bb0" />
			</linearGradient>
			<linearGradient id="fogUp" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stopColor="#fff" stopOpacity={0} />
				<stop offset="100%" stopColor="#fff" stopOpacity={0.9} />
			</linearGradient>
		</defs>
	</svg>
);

/** Floor-light patch, wall quads, etc. */
const box = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, fill: string, stroke?: string): Poly[] => [
	{pts: quadXY(x0, x1, y0, y1, z1), fill, stroke, sw: 3},
	{pts: quadXZ(x0, x1, z0, z1, y0), fill: shade(fill, 1.12), stroke, sw: 3},
];
export const shade = (hex: string, k: number) => {
	const n = parseInt(hex.slice(1), 16);
	const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * k))));
	return `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
};

/** A room: floor (checker or solid), side walls, optional ceiling, back wall quad. */
export const roomPolys = (o: {x: number; z0: number; z1: number; h: number; floor: [string, string] | string; tile?: number; wall: string; wallLow?: string; low?: number; ceil?: string; back?: string}): Poly[] => {
	const p: Poly[] = [];
	const {x, z0, z1, h} = o;
	const f = typeof o.floor === 'string' ? [o.floor, o.floor] : o.floor;
	p.push({pts: quadXZ(-x, x, z0, z1), fill: f[0]});
	if (f[1] !== f[0]) {
		const t = o.tile ?? 300;
		for (let zz = z0, r = 0; zz < z1; zz += t, r++) for (let xx = -x, c = 0; xx < x; xx += t, c++) if ((r + c) % 2) p.push({pts: quadXZ(xx, Math.min(x, xx + t), zz, Math.min(z1, zz + t)), fill: f[1]});
	} else {
		for (let zz = z0; zz < z1; zz += o.tile ?? 400) p.push({pts: quadXZ(-x, x, zz, zz + 5), fill: shade(f[0], 0.85)});
	}
	if (o.back) p.push({pts: quadXY(-x, x, -h, 0, z0), fill: o.back});
	for (const sd of [-1, 1]) {
		p.push({pts: quadZY(sd * x, z0, z1, -h, 0), fill: o.wall});
		if (o.wallLow) p.push({pts: quadZY(sd * x, z0, z1, -(o.low ?? 500), 0), fill: o.wallLow});
		p.push({pts: quadXZ(sd < 0 ? -x : x - 90, sd < 0 ? -x + 90 : x, z0, z1), fill: '#0a0510', op: 0.25});
	}
	p.push({pts: quadXZ(-x, x, z0, z0 + 120), fill: '#0a0510', op: 0.25});
	if (o.ceil) p.push({pts: quadXZ(-x, x, z0, z1, -h), fill: o.ceil});
	return p;
};
export const lightPatch = (cx: number, cz: number, rx: number, rz: number, op = 0.25, c = '#fff3c8', y = 0): Poly => ({pts: ellipseXZ(cx, cz, rx, rz, y, 22), fill: c, op});

// ---------------------------------------------------------------- FOREST
export const forestPolys = (night: boolean, torch?: [number, number]): Poly[] => {
	const o: Poly[] = [];
	o.push({pts: quadXZ(-6000, 6000, -9000, 2500), fill: night ? '#1d1a17' : '#5a4a32'});
	const pal = night ? ['#3a2a1c', '#4a3420', '#2e2418', '#5a3a1c', '#3a3020'] : ['#b8642a', '#d08a3a', '#8a5a2a', '#c9a24a', '#7a4a20', '#a83a2a'];
	for (let i = 0; i < 700; i++) {
		const x = (rnd(i) - 0.5) * 6000, z = -3500 + rnd(i + 999) * 4800, s = 30 + rnd(i + 77) * 50, a = rnd(i + 5) * 6.28;
		const pts: V3[] = [0, 1, 2, 3].map((k) => [x + Math.cos(a + k * 1.57) * s * (k % 2 ? 0.5 : 1), 0, z + Math.sin(a + k * 1.57) * s * (k % 2 ? 0.5 : 1)] as V3);
		o.push({pts, fill: pal[i % pal.length]});
	}
	for (let i = 0; i < 40; i++) {
		const x = (rnd(i + 300) - 0.5) * 5000, z = -3000 + rnd(i + 400) * 4000;
		o.push({pts: ellipseXZ(x, z, 60 + rnd(i) * 60, 40, 0, 8), fill: night ? '#2a2a28' : '#8a8478'});
	}
	if (torch) o.push(lightPatch(torch[0], torch[1], 420, 260, 0.42, '#fff1b8'));
	return o;
};
const Tree: React.FC<{w: number; seed: number; night: boolean}> = ({w, seed, night}) => {
	const c = night ? '#2e2620' : '#5a4636';
	const c2 = night ? '#1e1814' : '#3e3024';
	return (
		<g>
			<path d={`M${-w * 0.6},0 L${-w * 0.5},-2600 L${w * 0.5},-2600 L${w * 0.6},0 Q0,30 ${-w * 0.6},0Z`} fill={c} stroke={INK} strokeWidth={8} />
			<path d={`M${w * 0.15},0 L${w * 0.2},-2600 L${w * 0.5},-2600 L${w * 0.6},0Z`} fill={c2} />
			{Array.from({length: 9}, (_, i) => <path key={i} d={`M${-w * 0.3 + rnd(seed + i) * w * 0.4},${-200 - i * 260} q${10},-60 0,-120`} stroke={c2} strokeWidth={6} fill="none" />)}
			{[0, 1, 2].map((i) => {
				const y = -1200 - i * 420 - rnd(seed + i) * 200, sd = i % 2 ? 1 : -1;
				return <path key={i} d={`M0,${y} Q${sd * 200},${y - 120} ${sd * 420},${y - 300}`} stroke={c} strokeWidth={w * 0.22} fill="none" strokeLinecap="round" />;
			})}
			<path d={`M${-w * 0.6},0 Q${-w},10 ${-w * 1.2},20 M${w * 0.6},0 Q${w},10 ${w * 1.3},24`} stroke={c} strokeWidth={26} strokeLinecap="round" fill="none" />
		</g>
	);
};
const Fern: React.FC<{night: boolean; seed: number}> = ({night, seed}) => (
	<g>
		{[-70, -40, -12, 15, 42, 70].map((a, i) => (
			<g key={i} transform={`rotate(${a + rnd(seed + i) * 10})`}>
				<path d="M0,0 Q20,-160 0,-300" stroke={night ? '#1e3020' : '#3f7a3a'} strokeWidth={10} fill="none" />
				{Array.from({length: 7}, (_, k) => <ellipse key={k} cx={k % 2 ? 18 : -18} cy={-40 - k * 36} rx={26} ry={10} fill={night ? '#24402a' : '#4f9a4a'} stroke={INK} strokeWidth={3} transform={`rotate(${k % 2 ? -30 : 30} ${k % 2 ? 18 : -18} ${-40 - k * 36})`} />)}
			</g>
		))}
	</g>
);
export const Forest: React.FC<{night: boolean; f: number; clear?: number; ferns?: boolean}> = ({night, f, clear = 600, ferns = true}) => {
	const fog = night ? '#0d1626' : '#e2e8e2';
	return (
		<>
			{night ? (
				<Card x={0} y={-5200} z={-12000} vb={[-4000, -1500, 8000, 3000]} anchor={[0.5, 0.5]} s={2.2} noDof res={0.2}>
					{Array.from({length: 120}, (_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 8000} cy={(rnd(i + 50) - 0.5) * 3000} r={2 + rnd(i + 9) * 5} fill="#fff" opacity={0.4 + 0.6 * Math.abs(Math.sin(f / 20 + i))} />)}
					<circle cx={1600} cy={-300} r={420} fill="url(#glowW)" />
					<circle cx={1600} cy={-300} r={170} fill="#f6f1dc" />
					<circle cx={1650} cy={-330} r={40} fill="#e2dcc4" />
				</Card>
			) : (
				<Card x={0} y={-3000} z={-12000} vb={[-4000, -1500, 8000, 3000]} anchor={[0.5, 0.5]} s={2.2} noDof res={0.2}>
					<circle cx={-1200} cy={-200} r={600} fill="url(#glowW)" />
				</Card>
			)}
			{Array.from({length: 46}, (_, i) => {
				let x = (rnd(i * 3) - 0.5) * 7000;
				const z = -7000 + rnd(i * 3 + 1) * 6600;
				if (Math.abs(x) < clear && z > -1800) x += x < 0 ? -clear : clear;
				const w = 90 + rnd(i * 3 + 2) * 90;
				const hz = Math.min(0.88, (-z + 600) / 7200);
				return (
					<Card key={i} x={x} y={0} z={z} vb={[-500, -2640, 1000, 2680]} anchor={[0.5, 2640 / 2680]} billboard haze={hz} hazeColor={fog} res={0.35}>
						<Tree w={w} seed={i} night={night} />
					</Card>
				);
			})}
			{/* low fog bands */}
			{[-5000, -3000, -1600].map((z, i) => (
				<Card key={z} x={0} y={0} z={z} vb={[-5000, -700, 10000, 720]} anchor={[0.5, 1]} noDof res={0.15}>
					<rect x={-5000} y={-700} width={10000} height={720} fill="url(#fogUp)" opacity={night ? 0.18 + i * 0.04 : 0.45 - i * 0.08} />
				</Card>
			))}
			{ferns && Array.from({length: 10}, (_, i) => {
				const x = (rnd(i + 70) - 0.5) * 4200, z = -1400 + rnd(i + 80) * 2000;
				if (Math.abs(x) < 900) return null;
				return (
					<Prop key={i} x={x} z={z} w={500} h={400} s={1 + rnd(i) * 0.5}>
						<Fern night={night} seed={i} />
					</Prop>
				);
			})}
		</>
	);
};

// ---------------------------------------------------------------- ANTWERP STREET
const FZ = -500;
const Gable: React.FC<{x: number; w: number; h: number; c: string; seed: number; shop?: 'diamonds' | 'jewels' | 'cafe' | null}> = ({x, w, h, c, seed, shop}) => {
	const steps = 4, sw = w / (steps * 2 + 1);
	let path = `M${x},0 L${x},${-h}`;
	for (let i = 0; i < steps; i++) path += ` L${x + sw * i},${-h - i * 110} L${x + sw * (i + 1)},${-h - i * 110}`;
	path += ` L${x + sw * steps},${-h - steps * 110} L${x + sw * (steps + 1)},${-h - steps * 110}`;
	for (let i = steps - 1; i >= 0; i--) path += ` L${x + w - sw * (i + 1)},${-h - i * 110} L${x + w - sw * i},${-h - i * 110}`;
	path += ` L${x + w},${-h} L${x + w},0Z`;
	const floors = Math.floor((h - 700) / 380);
	return (
		<g>
			<path d={path} fill={c} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
			{Array.from({length: Math.floor((h + 400) / 36)}, (_, i) => <line key={i} x1={x} y1={-i * 36} x2={x + w} y2={-i * 36} stroke="rgba(0,0,0,0.12)" strokeWidth={3} />)}
			{/* windows */}
			{Array.from({length: floors}, (_, r) =>
				[0.22, 0.5, 0.78].map((k, ci) => {
					const wx = x + w * k - 60, wy = -800 - r * 380;
					const lit = rnd(seed * 13 + r * 3 + ci) > 0.55;
					return (
						<g key={`${r}${ci}`}>
							<rect x={wx - 10} y={wy - 10} width={140} height={250} fill="#f4efe4" stroke={INK} strokeWidth={5} />
							<rect x={wx} y={wy} width={120} height={230} fill={lit ? '#ffd98f' : '#5a7088'} />
							<line x1={wx + 60} y1={wy} x2={wx + 60} y2={wy + 230} stroke="#f4efe4" strokeWidth={7} />
							{[1, 2].map((q) => <line key={q} x1={wx} y1={wy + q * 76} x2={wx + 120} y2={wy + q * 76} stroke="#f4efe4" strokeWidth={6} />)}
							<path d={`M${wx - 20},${wy - 10} L${wx + 140},${wy - 10} L${wx + 60},${wy - 50}Z`} fill="#e8e2d2" stroke={INK} strokeWidth={4} />
						</g>
					);
				}),
			)}
			{/* gable window + anchor plates */}
			<circle cx={x + w / 2} cy={-h - 150} r={60} fill="#f4efe4" stroke={INK} strokeWidth={5} />
			<circle cx={x + w / 2} cy={-h - 150} r={44} fill="#5a7088" />
			{[0.15, 0.85].map((k) => <path key={k} d={`M${x + w * k - 20},${-h + 60} l40,0 M${x + w * k},${-h + 40} l0,40`} stroke={INK} strokeWidth={8} />)}
			{/* ground floor */}
			<rect x={x + 20} y={-640} width={w - 40} height={640} fill={shop === 'diamonds' ? '#1a2440' : shop === 'jewels' ? '#3a1a2a' : '#4a3a2a'} stroke={INK} strokeWidth={7} />
			{shop && (
				<g>
					<rect x={x + 40} y={-620} width={w - 80} height={110} fill="#111" stroke="#c9a24a" strokeWidth={5} />
					<text x={x + w / 2} y={-545} textAnchor="middle" fontFamily={SIGNF} fontSize={58} fill="#e8c35a">
						{shop === 'diamonds' ? 'DIAMONDS' : shop === 'jewels' ? 'JEWELLERY' : 'KOFFIE'}
					</text>
					<rect x={x + 50} y={-480} width={w - 200} height={340} fill="#10141e" stroke={INK} strokeWidth={6} />
					{shop !== 'cafe' && Array.from({length: 6}, (_, i) => (
						<g key={i} transform={`translate(${x + 110 + (i % 3) * ((w - 260) / 3)} ${-370 + Math.floor(i / 3) * 140})`}>
							<rect x={-40} y={-10} width={80} height={60} fill="#3a1a4a" stroke={INK} strokeWidth={3} />
							<Diamond s={0.45} />
						</g>
					))}
					{shop === 'cafe' && <rect x={x + 50} y={-480} width={w - 200} height={340} fill="#ffcf85" />}
					<path d={`M${x + 70},-160 L${x + 160},-460 L${x + 190},-460 L${x + 100},-160Z`} fill="rgba(255,255,255,0.15)" />
					{/* security bars */}
					{Array.from({length: 8}, (_, i) => <line key={i} x1={x + 60 + i * ((w - 220) / 7)} y1={-480} x2={x + 60 + i * ((w - 220) / 7)} y2={-140} stroke="#2a2a30" strokeWidth={6} />)}
					<rect x={x + w - 140} y={-480} width={100} height={480} fill="#2a2a30" stroke={INK} strokeWidth={6} />
					<circle cx={x + w - 60} cy={-240} r={8} fill="#c9a24a" />
				</g>
			)}
			{/* CCTV camera on the facade */}
			<g transform={`translate(${x + w - 70} -700)`}>
				<rect x={-6} y={0} width={12} height={40} fill="#3a3a40" />
				<rect x={-70} y={-34} width={90} height={40} rx={6} fill="#e8e8e8" stroke={INK} strokeWidth={5} transform="rotate(14)" />
				<circle cx={-62} cy={-6} r={6} fill="#ff3a3a" />
			</g>
		</g>
	);
};
const DiamondCentre: React.FC<{x: number; w: number}> = ({x, w}) => (
	<g>
		<rect x={x} y={-3000} width={w} height={3000} fill="#b8b4aa" stroke={INK} strokeWidth={8} />
		{Array.from({length: 7}, (_, r) => (
			<g key={r}>
				<rect x={x + 40} y={-2900 + r * 340} width={w - 80} height={240} fill="url(#glass)" stroke={INK} strokeWidth={6} />
				{Array.from({length: 6}, (_, k) => <line key={k} x1={x + 40 + ((w - 80) / 6) * k} y1={-2900 + r * 340} x2={x + 40 + ((w - 80) / 6) * k} y2={-2660 + r * 340} stroke="#4a5a68" strokeWidth={6} />)}
				<path d={`M${x + 80 + r * 60},${-2880 + r * 340} l120,0 l-180,220 l-120,0Z`} fill="rgba(255,255,255,0.25)" />
			</g>
		))}
		<rect x={x + 30} y={-640} width={w - 60} height={130} fill="#2a2d33" stroke={INK} strokeWidth={6} />
		<text x={x + w / 2} y={-550} textAnchor="middle" fontFamily={SIGNF} fontSize={80} fill="#e6e8ec" letterSpacing={6}>
			DIAMOND CENTRE
		</text>
		<rect x={x + w / 2 - 220} y={-500} width={440} height={500} fill="#1d2630" stroke={INK} strokeWidth={8} />
		{[0, 1, 2].map((i) => <rect key={i} x={x + w / 2 - 200 + i * 135} y={-480} width={120} height={480} fill="url(#glass)" stroke={INK} strokeWidth={5} opacity={0.85} />)}
		<rect x={x + 40} y={-500} width={w / 2 - 300} height={430} fill="url(#glass)" stroke={INK} strokeWidth={6} />
		<rect x={x + w / 2 + 260} y={-500} width={w / 2 - 300} height={430} fill="url(#glass)" stroke={INK} strokeWidth={6} />
		<g transform={`translate(${x + 120} -720)`}>
			<rect x={-70} y={-34} width={100} height={44} rx={6} fill="#e8e8e8" stroke={INK} strokeWidth={5} transform="rotate(16)" />
		</g>
		<g transform={`translate(${x + w - 120} -720)`}>
			<rect x={-30} y={-34} width={100} height={44} rx={6} fill="#e8e8e8" stroke={INK} strokeWidth={5} transform="rotate(-16)" />
		</g>
	</g>
);
export const streetPolys = (): Poly[] => {
	const o: Poly[] = [];
	o.push({pts: quadXZ(-5000, 6000, FZ, 200), fill: '#b9b4aa'});
	for (let x = -5000; x < 6000; x += 160) o.push({pts: quadXZ(x, x + 6, FZ, 200), fill: '#9d988e'});
	o.push({pts: quadXZ(-5000, 6000, FZ, FZ + 80), fill: '#0a0510', op: 0.22});
	o.push({pts: quadXY(-5000, 6000, 0, 40, 200), fill: '#8a857c', stroke: INK, sw: 3});
	o.push({pts: quadXZ(-5000, 6000, 200, 4000, 40), fill: '#5d5650'});
	for (let r = 0; r < 34; r++)
		for (let c = 0; c < 80; c++) {
			const x = -4200 + c * 110 + (r % 2) * 55, z = 220 + r * 90;
			o.push({pts: quadXZ(x, x + 96, z, z + 74, 40), fill: rnd(r * 80 + c) > 0.5 ? '#77706a' : '#6c655f'});
		}
	for (const z of [900, 1050, 1700, 1850]) o.push({pts: quadXZ(-5000, 6000, z, z + 18, 39), fill: '#b4b8be'});
	for (let i = 0; i < 30; i++) o.push({pts: ellipseXZ((rnd(i) - 0.5) * 7000, 400 + rnd(i + 3) * 2400, 120 + rnd(i) * 150, 30, 39, 10), fill: '#f2f4f6', op: 0.55});
	return o;
};
export const Street: React.FC<{f: number; van?: number}> = ({f, van = 1}) => (
	<>
		<Card x={0} y={0} z={-4000} vb={[-6000, -4200, 12000, 4200]} s={1.4} haze={0.45} hazeColor="#c9d2dc" noDof res={0.15}>
			{Array.from({length: 20}, (_, i) => <path key={i} d={`M${-6000 + i * 620},0 L${-6000 + i * 620},${-2600 - rnd(i) * 800} l300,-260 l300,260 L${-5400 + i * 620},0Z`} fill={['#8a6a5a', '#7a6a6a', '#9a7a62'][i % 3]} />)}
			<path d="M800,-3200 L860,-4200 L920,-3200Z M760,-3200 h200 v3200 h-200Z" fill="#7a7068" />
		</Card>
		<Card x={-4200} y={0} z={FZ} vb={[-4200, -3200, 9600, 3240]} anchor={[0, 3200 / 3240]} noDof res={0.5}>
			<Gable x={-4200} w={820} h={1900} c="#a8563e" seed={1} shop="jewels" />
			<Gable x={-3380} w={760} h={2150} c="#8e4a36" seed={2} />
			<Gable x={-2620} w={840} h={1850} c="#b5683e" seed={3} shop="diamonds" />
			<DiamondCentre x={-1780} w={1900} />
			<Gable x={120} w={800} h={2000} c="#9a4e3a" seed={4} shop="diamonds" />
			<Gable x={920} w={760} h={2250} c="#a86044" seed={5} shop="cafe" />
			<Gable x={1680} w={880} h={1950} c="#8a5a42" seed={6} shop="jewels" />
			<Gable x={2560} w={820} h={2100} c="#a8563e" seed={7} />
			<Gable x={3380} w={780} h={1900} c="#b5683e" seed={8} shop="diamonds" />
			<Gable x={4160} w={1240} h={2000} c="#9a4e3a" seed={9} />
		</Card>
		{/* bollards + CCTV pole + van */}
		{Array.from({length: 14}, (_, i) => (
			<Prop key={i} x={-3600 + i * 500} z={150} w={120} h={300} noDof>
				<rect x={-26} y={-220} width={52} height={220} rx={10} fill="#2f3036" stroke={INK} strokeWidth={6} />
				<rect x={-26} y={-180} width={52} height={22} fill="#e8c35a" />
			</Prop>
		))}
		<Prop x={500} z={-200} w={300} h={1400}>
			<rect x={-14} y={-1300} width={28} height={1300} fill="#3a3d44" stroke={INK} strokeWidth={6} />
			<rect x={-90} y={-1320} width={130} height={56} rx={8} fill="#e8e8e8" stroke={INK} strokeWidth={6} transform="rotate(18 -20 -1300)" />
			<circle cx={-70} cy={-1270} r={8} fill="#ff3a3a" opacity={onTwos(f) % 30 < 15 ? 1 : 0.2} />
		</Prop>
		{van > 0 && (
			<Prop x={-2500 + (1 - van) * -3000} z={1300} w={1600} h={900}>
				<g>
					<ellipse cx={0} cy={6} rx={700} ry={40} fill="rgba(0,0,0,0.35)" />
					<path d="M-680,-120 L-680,-640 Q-680,-700 -620,-700 L300,-700 Q360,-700 400,-640 L560,-420 L680,-380 Q700,-370 700,-340 L700,-120Z" fill="#3e4a56" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
					<path d="M330,-660 L480,-430 L330,-430Z" fill="url(#glass)" stroke={INK} strokeWidth={6} />
					<rect x={-600} y={-560} width={760} height={160} fill="#2e3842" stroke={INK} strokeWidth={5} />
					<text x={-220} y={-460} textAnchor="middle" fontFamily={SIGNF} fontSize={66} fill="#e8c35a">
						SECURE
					</text>
					{[-440, 440].map((x) => (
						<g key={x}>
							<circle cx={x} cy={-110} r={110} fill="#1e1e22" stroke={INK} strokeWidth={8} />
							<circle cx={x} cy={-110} r={50} fill="#8a8e96" stroke={INK} strokeWidth={6} />
						</g>
					))}
					<rect x={600} y={-330} width={80} height={40} fill="#ffe28a" stroke={INK} strokeWidth={5} />
					<path d="M-640,-680 L280,-680" stroke="rgba(255,255,255,0.35)" strokeWidth={14} />
				</g>
			</Prop>
		)}
	</>
);
/** Screen-space falling snow (2 layers). */
export const Snow: React.FC<{f: number; n?: number; op?: number}> = ({f, n = 90, op = 0.85}) => (
	<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
		{Array.from({length: n}, (_, i) => {
			const sp = i % 3 === 0 ? 7 : 3.5;
			const x = (rnd(i) * 1200 + Math.sin(f / 25 + i) * 30) % 1180 - 50;
			const y = ((rnd(i + 40) * 2000 + f * sp) % 2000) - 40;
			return <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 7 : 4} fill="#fff" opacity={op * (i % 3 === 0 ? 0.9 : 0.6)} />;
		})}
	</svg>
);

// ---------------------------------------------------------------- CROSS-SECTION (slice-open building)
export const CrossSection: React.FC<{f: number; label?: number}> = ({f, label = 0}) => {
	const W = 2000;
	const fl = (y: number, i: number) => (
		<g key={i}>
			<rect x={-W / 2 + 60} y={y} width={W - 120} height={300} fill={i % 2 ? '#efe6d2' : '#e6dcc6'} stroke={INK} strokeWidth={6} />
			{[0, 1, 2].map((k) => (
				<g key={k} transform={`translate(${-W / 2 + 260 + k * 560} ${y + 300})`}>
					<rect x={-120} y={-110} width={240} height={14} fill="#8a5a33" />
					<rect x={-100} y={-96} width={14} height={96} fill="#6a4020" />
					<rect x={86} y={-96} width={14} height={96} fill="#6a4020" />
					<rect x={-40} y={-180} width={80} height={70} fill="#2a2d33" stroke={INK} strokeWidth={3} />
					<g transform={`translate(${130 + Math.sin(f / 15 + k + i) * 10} 0) scale(0.28)`}>
						<Toon look={MINI[(i + k) % MINI.length]} p={{...BASE, eyes: 'open', mouth: 'smile'}} shadow={false} />
					</g>
				</g>
			))}
		</g>
	);
	return (
		<>
			{/* above ground: building cut open */}
			<Card x={0} y={0} z={0} vb={[-W / 2 - 400, -2700, W + 800, 2700]} noDof res={0.6}>
				<rect x={-W / 2} y={-2600} width={W} height={2600} fill="#9a958c" stroke={INK} strokeWidth={10} />
				{[0, 1, 2, 3, 4, 5, 6].map((i) => fl(-2560 + i * 330, i))}
				<rect x={-W / 2 + 60} y={-250} width={W - 120} height={250} fill="#c9c2b0" stroke={INK} strokeWidth={6} />
				<rect x={-200} y={-200} width={400} height={180} fill="#2a2d33" stroke={INK} strokeWidth={5} />
				{[-120, 0, 120].map((x) => <rect key={x} x={x - 30} y={-170} width={60} height={150} fill="#c9c4b4" stroke={INK} strokeWidth={4} />)}
				<rect x={-W / 2 - 400} y={-20} width={W + 800} height={20} fill="#8a857c" />
				{/* street people & a car */}
				<g transform="translate(-1250 0) scale(0.32)">
					<Toon look={MINI[1]} p={{...BASE}} shadow={false} />
				</g>
				<g transform="translate(1250 0)">
					<rect x={-160} y={-120} width={320} height={90} rx={30} fill="#b8343c" stroke={INK} strokeWidth={6} />
					<rect x={-100} y={-170} width={180} height={60} rx={20} fill="#b8343c" stroke={INK} strokeWidth={6} />
					{[-100, 100].map((x) => <circle key={x} cx={x} cy={-30} r={34} fill="#1e1e22" stroke={INK} strokeWidth={5} />)}
				</g>
			</Card>
			{/* below ground: soil, -1 parking, -2 vault */}
			<Card x={0} y={0} z={0} vb={[-W / 2 - 400, 0, W + 800, 2600]} anchor={[0.5, 0]} noDof res={0.6}>
				<rect x={-W / 2 - 400} y={0} width={W + 800} height={2600} fill="#6a4e36" />
				{Array.from({length: 60}, (_, i) => <ellipse key={i} cx={(rnd(i) - 0.5) * (W + 700)} cy={60 + rnd(i + 9) * 2500} rx={20 + rnd(i + 3) * 40} ry={12 + rnd(i) * 20} fill={i % 2 ? '#806248' : '#5a402c'} />)}
				{[400, 1300, 2200].map((y, i) => <path key={y} d={`M${-W / 2 - 400},${y} Q0,${y + 40} ${W / 2 + 400},${y - 20}`} stroke="#5a402c" strokeWidth={16} fill="none" opacity={0.6 + i * 0.1} />)}
				<rect x={-W / 2 - 400} y={240} width={W + 800} height={36} fill="#7a8a96" stroke={INK} strokeWidth={5} />
				<rect x={-W / 2} y={80} width={W} height={2400} fill="#4a4c50" stroke={INK} strokeWidth={10} />
				{/* -1 parking */}
				<rect x={-W / 2 + 60} y={120} width={W - 120} height={900} fill="#7a7c80" stroke={INK} strokeWidth={6} />
				<text x={-W / 2 + 120} y={220} fontFamily={SIGNF} fontSize={70} fill="#e8c35a">
					−1
				</text>
				{[-400, 300].map((x, i) => (
					<g key={x} transform={`translate(${x} 1010)`}>
						<rect x={-200} y={-150} width={400} height={110} rx={36} fill={i ? '#2f5a8a' : '#e8e4dc'} stroke={INK} strokeWidth={6} />
						<rect x={-120} y={-210} width={220} height={70} rx={24} fill={i ? '#2f5a8a' : '#e8e4dc'} stroke={INK} strokeWidth={6} />
						{[-120, 120].map((k) => <circle key={k} cx={k} cy={-36} r={40} fill="#1e1e22" stroke={INK} strokeWidth={5} />)}
					</g>
				))}
				{/* -2 vault */}
				<rect x={-W / 2 + 60} y={1100} width={W - 120} height={1300} fill="#a49e92" stroke={INK} strokeWidth={8} />
				<text x={-W / 2 + 120} y={1200} fontFamily={SIGNF} fontSize={70} fill="#e8c35a">
					−2
				</text>
				<g transform="translate(-330 1720) scale(0.55)">
					<VaultDoor r={420} dial={f * 3} />
				</g>
				<g transform="translate(170 1300)">
					<BoxWall cols={6} rows={11} w={110} h={88} />
				</g>
				<rect x={-W / 2 + 60} y={1100} width={W - 120} height={1300} fill="none" stroke="#ff5a4a" strokeWidth={10} strokeDasharray="30 18" opacity={label} />
			</Card>
		</>
	);
};
const MINI: Look[] = [
	{suit: '#3a4a6a', suitDark: '#2a3450', shirt: '#f0f0f0', tie: {kind: 'long', color: '#b8343c'}, pants: '#2a3450', shoes: '#111', hair: {kind: 'short', color: '#4a3020'}},
	{suit: '#7a4a3a', suitDark: '#5a3426', shirt: '#f0e6d0', pants: '#3a2a20', shoes: '#111', hair: {kind: 'bob', color: '#c9a24a'}},
	{suit: '#4a6a5a', suitDark: '#34503f', shirt: '#fff', tie: {kind: 'bow', color: '#222'}, pants: '#222', shoes: '#111', hair: {kind: 'sides', color: '#888'}},
];

// ---------------------------------------------------------------- VAULT CORRIDOR (−2)
export const CX = 1100, CZ0 = -1600, CZ1 = 1600, CH = 1800;
export const corridorPolys = (dark: number): Poly[] => {
	const o = roomPolys({x: CX, z0: CZ0, z1: CZ1, h: CH, floor: '#8c8f94', tile: 300, wall: '#b9b4a6', wallLow: '#5f6e62', low: 620, ceil: '#6a6a6c', back: '#a8a396'});
	for (let z = CZ0 + 300; z < CZ1; z += 700) o.push({pts: quadXZ(-300, 300, z, z + 60, -CH + 2), fill: dark ? '#3a3a3a' : '#fffbe6'});
	o.push(lightPatch(0, -200, 700, 900, dark ? 0 : 0.12));
	o.push({pts: quadXZ(-600, 600, CZ0, CZ0 + 400), fill: '#6f7276'});
	for (const sd of [-1, 1]) for (let z = CZ0 + 200; z < CZ1; z += 400) o.push({pts: quadZY(sd * CX, z, z + 6, -CH, 0), fill: '#9a9588'});
	if (dark) o.push({pts: quadXZ(-CX, CX, CZ0, CZ1, 0), fill: '#04050a', op: 0.55 * dark});
	return o;
};
export const Corridor: React.FC<{f: number; dial?: number; sliced?: number; heat?: number; heatFog?: number; light?: number; taped?: number; field?: number; plate?: number; dark?: number; tags?: number}> = ({f, dial = 0, sliced = 0, heat = 1, heatFog = 0, light = 1, taped = 0, field = 0, plate = 0, dark = 0, tags = 0}) => (
	<>
		<Card x={0} y={0} z={CZ0 + 2} vb={[-CX, -CH, CX * 2, CH]} noDof res={0.6} haze={dark * 0.7} hazeColor="#04050a">
			{/* door wall details */}
			<rect x={-CX} y={-CH} width={CX * 2} height={CH} fill="#a8a396" />
			{Array.from({length: 8}, (_, i) => <line key={i} x1={-CX} y1={-CH + i * 230} x2={CX} y2={-CH + i * 230} stroke="rgba(0,0,0,0.08)" strokeWidth={4} />)}
			<rect x={-CX} y={-620} width={CX * 2} height={620} fill="#5f6e62" />
			<line x1={-CX} y1={-620} x2={CX} y2={-620} stroke="#3e4a40" strokeWidth={14} />
			<g transform="translate(0 -760) scale(0.95)">
				<VaultDoor r={430} dial={dial} sliced={sliced} />
			</g>
			<g transform="translate(-760 -1450) scale(0.8)">
				<HeatSensor on={heat} fog={heatFog} />
			</g>
			<g transform="translate(760 -1450) scale(0.8)">
				<LightSensor on={light} taped={taped} />
			</g>
			<g transform="translate(560 -760) scale(0.85)">
				<MagnetSensor field={field} plate={plate} />
			</g>
			<rect x={-CX + 60} y={-1700} width={260} height={110} rx={8} fill="#f2e04a" stroke={INK} strokeWidth={6} />
			<text x={-CX + 190} y={-1630} textAnchor="middle" fontFamily={SIGNF} fontSize={44} fill={INK}>
				VAULT −2
			</text>
			<g transform="translate(900 -1650)">
				<rect x={-40} y={-30} width={80} height={60} rx={10} fill="#5a1a1a" stroke={INK} strokeWidth={5} />
				<circle r={18} fill={onTwos(f) % 40 < 20 && !dark ? '#ff4a3a' : '#5a2222'} />
			</g>
		</Card>
		{/* wall CCTV cameras */}
		{[-1, 1].map((sd) => (
			<Card key={sd} x={sd * (CX - 10)} y={-1500} z={-300} vb={[-120, -80, 240, 160]} anchor={[0.5, 0.5]} ry={sd * 60} noDof>
				<rect x={-90} y={-30} width={150} height={60} rx={10} fill="#e8e8e8" stroke={INK} strokeWidth={6} />
				<circle cx={-90} cy={0} r={22} fill="#2a2d33" stroke={INK} strokeWidth={5} />
				<circle cx={50} cy={-12} r={7} fill="#ff3a3a" />
			</Card>
		))}
		{/* fluorescent fixtures glow */}
		{[CZ0 + 330, CZ0 + 1030, CZ0 + 1730].map((z) => (
			<Float key={z} x={0} y={-CH + 80} z={z} w={1400} h={500}>
				<ellipse cx={0} cy={0} rx={700} ry={220} fill="url(#glowW)" opacity={dark ? 0 : 0.35} />
			</Float>
		))}
		{/* numbered security tags (L3) */}
		{tags > 0 &&
			[
				[-760, -1450, CZ0 + 5],
				[760, -1450, CZ0 + 5],
				[560, -760, CZ0 + 5],
				[0, -760, CZ0 + 5],
				[-CX + 20, -1500, -300],
				[CX - 20, -1500, -300],
				[0, -1700, CZ0 + 5],
				[-350, -1200, CZ0 + 5],
				[580, -360, CZ0 + 5],
				[-560, -400, CZ0 + 5],
			].map(([x, y, z], i) => {
				const t = Math.max(0, Math.min(1, (tags * 10 - i) / 1.2));
				if (t <= 0) return null;
				return (
					<Float key={i} x={x} y={y - 140} z={z + 20} w={200} h={200} s={0.6 + 0.4 * t}>
						<circle r={60} fill="#ffd24a" stroke={INK} strokeWidth={8} />
						<text y={22} textAnchor="middle" fontFamily={SIGNF} fontSize={66} fill={INK}>
							{i + 1}
						</text>
					</Float>
				);
			})}
	</>
);

// ---------------------------------------------------------------- CLOSET (frontal mini set)
export const closetPolys = (): Poly[] => roomPolys({x: 900, z0: -900, z1: 1400, h: 1700, floor: '#6f7276', wall: '#9a9588', wallLow: '#5f6e62', low: 620, back: '#8f8a7e'});
export const Closet: React.FC<{f: number; open: number; keyGlint: number}> = ({f, open, keyGlint}) => (
	<>
		<Card x={0} y={0} z={-880} vb={[-900, -1700, 1800, 1700]} noDof res={0.6}>
			<rect x={-900} y={-1700} width={1800} height={1700} fill="#8f8a7e" />
			<rect x={-900} y={-620} width={1800} height={620} fill="#5f6e62" />
			{/* closet interior */}
			<rect x={-420} y={-1500} width={840} height={1500} fill="#3a2e22" stroke={INK} strokeWidth={10} />
			{[-1150, -800].map((y) => (
				<g key={y}>
					<rect x={-410} y={y} width={820} height={24} fill="#8a6a42" stroke={INK} strokeWidth={5} />
					{[0, 1, 2, 3].map((i) => (
						<rect key={i} x={-380 + i * 190} y={y - 120 - (i % 2) * 30} width={120} height={120 + (i % 2) * 30} rx={8} fill={['#c0402a', '#2f5a8a', '#e8c35a', '#3f7a4a'][i]} stroke={INK} strokeWidth={5} />
					))}
				</g>
			))}
			{/* mops and bucket */}
			{[-300, -200].map((x, i) => (
				<g key={x} transform={`rotate(${i ? 6 : -4} ${x} 0)`}>
					<rect x={x - 10} y={-700} width={20} height={680} fill="#c9a24a" stroke={INK} strokeWidth={5} />
					<path d={`M${x - 60},-20 q20,-90 60,-90 q40,0 60,90Z`} fill="#e8e4dc" stroke={INK} strokeWidth={5} />
				</g>
			))}
			<path d="M60,0 L80,-220 L300,-220 L320,0Z" fill="#3f7aa8" stroke={INK} strokeWidth={7} />
			<path d="M80,-220 Q190,-330 300,-220" fill="none" stroke={INK} strokeWidth={6} />
			{/* the key on a hook */}
			<g transform="translate(160 -560)">
				<rect x={-6} y={-60} width={12} height={40} fill="#555" />
				<g transform="rotate(8)">
					<Key s={1.1} />
				</g>
				{keyGlint > 0 && <path d="M60,-60 l10,-34 l10,34 l34,10 l-34,10 l-10,34 l-10,-34 l-34,-10Z" fill="#fff8cf" stroke={INK} strokeWidth={4} opacity={keyGlint} />}
			</g>
			<rect x={-470} y={-1560} width={940} height={60} fill="#6a6a6c" stroke={INK} strokeWidth={6} />
			<text x={0} y={-1515} textAnchor="middle" fontFamily={SIGNF} fontSize={40} fill="#e8e8e8">
				SCHOONMAAK
			</text>
		</Card>
		{/* the door swings open toward the camera */}
		<Card x={-420} y={0} z={-870} vb={[0, -1500, 840, 1500]} anchor={[0, 1]} ry={-open * 100} noDof res={0.6}>
			<rect x={0} y={-1500} width={840} height={1500} fill="#7a8a80" stroke={INK} strokeWidth={10} />
			<rect x={60} y={-1440} width={720} height={600} fill="#6e7e74" stroke={INK} strokeWidth={5} />
			<rect x={60} y={-760} width={720} height={680} fill="#6e7e74" stroke={INK} strokeWidth={5} />
			<circle cx={760} cy={-760} r={26} fill="#c9a24a" stroke={INK} strokeWidth={6} />
		</Card>
		<Float x={0} y={-1650} z={-600} w={600} h={300}>
			<ellipse rx={300} ry={110} fill="url(#glowW)" opacity={0.5} />
		</Float>
		{void f}
	</>
);

// ---------------------------------------------------------------- VAULT INTERIOR
export const VX = 1000, VZ0 = -1300, VZ1 = 1400, VH = 1700;
export const vaultPolys = (opened: number): Poly[] => {
	const o = roomPolys({x: VX, z0: VZ0, z1: VZ1, h: VH, floor: ['#9a9aa0', '#8a8a90'], tile: 260, wall: '#6a5a3a', ceil: '#55555a'});
	for (const sd of [-1, 1]) {
		for (let r = 0; r < 14; r++)
			for (let c = 0; c < 20; c++) {
				const z0 = VZ0 + 40 + c * 110, y0 = -VH + 140 + r * 100;
				const op = opened > 0 && rnd(r * 20 + c + (sd > 0 ? 500 : 0)) < 0.75 * opened;
				o.push({pts: quadZY(sd * VX, z0 + 4, z0 + 104, y0 + 4, y0 + 94), fill: op ? '#1a140c' : '#c9a24a', stroke: '#2a2016', sw: 2});
				if (op) o.push({pts: [[sd * VX - sd * 50, y0 + 12, z0 + 4], [sd * VX - sd * 50, y0 + 86, z0 + 4], [sd * VX, y0 + 94, z0 + 4], [sd * VX, y0 + 4, z0 + 4]] as V3[], fill: '#b8903a', stroke: INK, sw: 2});
			}
	}
	for (let i = 0; i < 70 * opened; i++) {
		const x = (rnd(i) - 0.5) * 1700, z = VZ0 + 200 + rnd(i + 5) * 2000, a = rnd(i + 9) * 3;
		o.push({pts: [0, 1, 2, 3].map((k) => [x + Math.cos(a + k * 1.57) * (k % 2 ? 50 : 70), 0, z + Math.sin(a + k * 1.57) * (k % 2 ? 50 : 70)] as V3), fill: i % 4 ? '#f2eee2' : '#e8c870', stroke: '#8a8478', sw: 1});
	}
	for (let z = VZ0 + 300; z < VZ1; z += 700) o.push({pts: quadXZ(-260, 260, z, z + 60, -VH + 2), fill: '#fffbe6'});
	return o;
};
export const Vault: React.FC<{f: number; opened: number}> = ({f, opened}) => (
	<>
		<Card x={0} y={0} z={VZ0 + 2} vb={[-VX, -VH, VX * 2, VH]} noDof res={0.6}>
			<rect x={-VX} y={-VH} width={VX * 2} height={VH} fill="#6a5a3a" />
			<g transform={`translate(${-VX + 40} ${-VH + 120})`}>
				<BoxWall cols={16} rows={14} w={120} h={100} open={(i) => (opened > 0 && rnd(i + 900) < 0.7 * opened ? 1 : 0)} />
			</g>
		</Card>
		{opened > 0 &&
			Array.from({length: 7}, (_, i) => (
				<Prop key={i} x={(rnd(i + 40) - 0.5) * 1400} z={VZ0 + 300 + rnd(i + 41) * 1500} w={300} h={260} noDof>
					{i % 3 === 0 ? (
						<g>
							<rect x={-80} y={-70} width={160} height={70} rx={8} fill="#5a1a3a" stroke={INK} strokeWidth={5} />
							<path d="M-80,-70 L-60,-140 L80,-140 L80,-70Z" fill="#7a2a4a" stroke={INK} strokeWidth={5} />
						</g>
					) : i % 3 === 1 ? (
						<Envelope s={0.8} r={-10 + i * 7} />
					) : (
						<g transform="translate(0 -10)">
							<Diamond s={0.5} tw={Math.abs(Math.sin(f / 8 + i))} />
						</g>
					)}
				</Prop>
			))}
		{[VZ0 + 330, VZ0 + 1030, VZ0 + 1730].map((z) => (
			<Float key={z} x={0} y={-VH + 80} z={z} w={1200} h={500}>
				<ellipse rx={600} ry={200} fill="url(#glowW)" opacity={0.35} />
			</Float>
		))}
	</>
);

// ---------------------------------------------------------------- LOBBY
export const LX = 1700, LZ0 = -1500, LZ1 = 1600, LH = 2100;
export const lobbyPolys = (window: string): Poly[] => {
	const o = roomPolys({x: LX, z0: LZ0, z1: LZ1, h: LH, floor: ['#e8e2d6', '#c9c0b0'], tile: 340, wall: '#d8cdb6', ceil: '#cfc6b4'});
	for (let z = LZ0 + 200; z < LZ1 - 200; z += 650) o.push({pts: quadZY(-LX + 1, z, z + 480, -1700, -300), fill: window}, {pts: quadZY(-LX + 2, z + 230, z + 250, -1700, -300), fill: '#5a5a5a'});
	for (let z = LZ0 + 200; z < LZ1 - 200; z += 650) o.push(lightPatch(-LX + 500, z + 240, 380, 200, 0.3, window));
	o.push({pts: quadXZ(-LX, LX, LZ0, LZ0 + 900), fill: '#000', op: 0.04});
	return o;
};
export const Lobby: React.FC<{f: number; light?: string}> = ({f, light = '#4ae08a'}) => (
	<>
		<Card x={0} y={0} z={LZ0 + 2} vb={[-LX, -LH, LX * 2, LH]} noDof res={0.55}>
			<rect x={-LX} y={-LH} width={LX * 2} height={LH} fill="#6b4a32" />
			{Array.from({length: 12}, (_, i) => <rect key={i} x={-LX + 40 + i * 282} y={-LH + 340} width={240} height={LH - 600} rx={8} fill="#7a5638" stroke="#4a2e1c" strokeWidth={6} />)}
			<rect x={-LX} y={-LH} width={LX * 2} height={300} fill="#d8cdb6" />
			<rect x={-900} y={-LH + 60} width={1800} height={180} fill="#2a2d33" stroke={INK} strokeWidth={8} />
			<text x={0} y={-LH + 185} textAnchor="middle" fontFamily={SIGNF} fontSize={110} fill="#e6e8ec" letterSpacing={8}>
				DIAMOND CENTRE
			</text>
			{/* elevators */}
			{[900, 1350].map((x) => (
				<g key={x}>
					<rect x={x - 180} y={-1200} width={360} height={1200} fill="#c9a24a" stroke={INK} strokeWidth={8} />
					<line x1={x} y1={-1200} x2={x} y2={0} stroke={INK} strokeWidth={6} />
					<rect x={x - 60} y={-1300} width={120} height={60} rx={6} fill="#1a1a1a" />
					<text x={x} y={-1255} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={40} fill="#ff8a3a">
						{x > 1000 ? '-2' : '4'}
					</text>
				</g>
			))}
			{/* clock */}
			<g transform="translate(-1300 -1500)">
				<circle r={110} fill="#f2efe6" stroke={INK} strokeWidth={10} />
				<line x1={0} y1={0} x2={0} y2={-70} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${f * 6})`} />
				<line x1={0} y1={0} x2={50} y2={0} stroke={INK} strokeWidth={12} strokeLinecap="round" transform={`rotate(${f * 0.5})`} />
			</g>
		</Card>
		{/* guard desk with CCTV wall */}
		<Prop x={-700} z={-800} w={1400} h={1200} noDof>
			<g>
				<rect x={-520} y={-1100} width={1040} height={460} fill="#2a2d33" stroke={INK} strokeWidth={7} />
				{[0, 1, 2, 3].map((i) => (
					<g key={i} transform={`translate(${-390 + i * 260} -700)`}>
						<Monitor f={f} seed={i} w={200} h={150} />
					</g>
				))}
				<rect x={-600} y={-440} width={1200} height={440} fill="#8a5a33" stroke={INK} strokeWidth={8} />
				<rect x={-620} y={-470} width={1240} height={44} rx={10} fill="#e8e2d6" stroke={INK} strokeWidth={7} />
				{Array.from({length: 5}, (_, i) => <rect key={i} x={-560 + i * 230} y={-400} width={190} height={360} rx={6} fill="#7a4a2a" stroke="#4a2e1c" strokeWidth={5} />)}
				<rect x={200} y={-520} width={120} height={50} fill="#1a1a1a" stroke={INK} strokeWidth={5} />
			</g>
		</Prop>
		{/* turnstiles */}
		{[-650, -150, 350].map((x, i) => (
			<Prop key={x} x={x} z={-100} w={600} h={400}>
				<Turnstile light={i === 1 ? light : '#4ae08a'} />
			</Prop>
		))}
		<Prop x={1400} z={-400} w={600} h={600}>
			<Plant s={1.2} />
		</Prop>
		<Prop x={-1450} z={600} w={600} h={600}>
			<Plant s={1.3} />
		</Prop>
	</>
);

// ---------------------------------------------------------------- OFFICE
export const OX = 1100, OZ0 = -1100, OZ1 = 1400, OH = 1800;
export const officePolys = (): Poly[] => {
	const o = roomPolys({x: OX, z0: OZ0, z1: OZ1, h: OH, floor: '#5a6474', tile: 260, wall: '#e3dccb', wallLow: '#c9bfa8', low: 140, ceil: '#e8e2d6'});
	for (let i = 0; i < 6; i++) o.push({pts: [[200 + i * 90, 0, OZ0], [260 + i * 90, 0, OZ0], [-100 + i * 60, 0, -100], [-160 + i * 60, 0, -100]], fill: '#fff4d0', op: 0.22});
	return o;
};
export const Office: React.FC<{f: number; plate?: number}> = ({f, plate = 1}) => (
	<>
		<Card x={0} y={0} z={OZ0 + 2} vb={[-OX, -OH, OX * 2, OH]} noDof res={0.55}>
			<rect x={-OX} y={-OH} width={OX * 2} height={OH} fill="#e3dccb" />
			<rect x={-OX} y={-140} width={OX * 2} height={140} fill="#c9bfa8" />
			{/* window with venetian blinds */}
			<rect x={120} y={-1500} width={800} height={900} fill="#bcd6e6" stroke={INK} strokeWidth={10} />
			<rect x={140} y={-1480} width={760} height={860} fill="#9fb2c4" />
			{Array.from({length: 4}, (_, i) => <path key={i} d={`M${160 + i * 190},-620 L${160 + i * 190},${-1000 - rnd(i) * 300} l90,-100 l90,100 L${340 + i * 190},-620Z`} fill="#8a5a42" opacity={0.7} />)}
			{Array.from({length: 18}, (_, i) => <rect key={i} x={130} y={-1490 + i * 50} width={780} height={22} fill="#efe9dc" stroke="rgba(0,0,0,0.25)" strokeWidth={2} />)}
			{/* framed certificate + calendar + safe */}
			<rect x={-900} y={-1500} width={360} height={260} fill="#c9a24a" stroke={INK} strokeWidth={7} />
			<rect x={-870} y={-1470} width={300} height={200} fill="#f6efd8" />
			<text x={-720} y={-1400} textAnchor="middle" fontFamily={SIGNF} fontSize={34} fill="#3a2a1a">
				LICENCE
			</text>
			<circle cx={-660} cy={-1320} r={22} fill="#b8343c" />
			<rect x={-420} y={-1500} width={280} height={360} fill="#fff" stroke={INK} strokeWidth={6} />
			<rect x={-420} y={-1500} width={280} height={80} fill="#b8343c" stroke={INK} strokeWidth={6} />
			<text x={-280} y={-1445} textAnchor="middle" fontFamily={SIGNF} fontSize={44} fill="#fff">
				2001
			</text>
			{Array.from({length: 20}, (_, i) => <rect key={i} x={-405 + (i % 5) * 52} y={-1400 + Math.floor(i / 5) * 60} width={40} height={44} fill={i === 11 ? '#ffd24a' : '#eee'} />)}
		</Card>
		{/* desk */}
		<Prop x={-120} z={-250} w={1500} h={1100} noDof>
			<g>
				<rect x={-620} y={-540} width={1240} height={60} rx={10} fill="#6b3f27" stroke={INK} strokeWidth={8} />
				<rect x={-600} y={-480} width={340} height={480} fill="#5b3421" stroke={INK} strokeWidth={7} />
				{[0, 1, 2].map((i) => <rect key={i} x={-580} y={-460 + i * 150} width={300} height={130} rx={6} fill="#6b3f27" stroke="#3a2015" strokeWidth={5} />)}
				<rect x={540} y={-480} width={40} height={480} fill="#5b3421" stroke={INK} strokeWidth={6} />
				<rect x={-262} y={-480} width={804} height={420} fill="#4e2c1b" stroke={INK} strokeWidth={6} />
				<rect x={-240} y={-460} width={760} height={30} fill="#5b3421" />
				{/* lamp */}
				<g transform="translate(420 -540)">
					<circle cx={-40} cy={-260} r={240} fill="url(#glowO)" opacity={0.7} />
					<rect x={-50} y={-20} width={100} height={20} fill="#2a5a3a" stroke={INK} strokeWidth={5} />
					<path d="M0,-20 L-40,-220" stroke={INK} strokeWidth={10} />
					<path d="M-120,-200 L40,-260 L50,-210 L-110,-160Z" fill="#2f6e4a" stroke={INK} strokeWidth={6} />
				</g>
				{/* velvet tray + diamonds, scale, loupe, papers */}
				<rect x={-140} y={-570} width={280} height={30} rx={6} fill="#1a1a3a" stroke={INK} strokeWidth={5} />
				{[-90, -30, 30, 90].map((x, i) => (
					<g key={x} transform={`translate(${x} -575) scale(0.4)`}>
						<Diamond tw={Math.abs(Math.sin(f / 9 + i))} />
					</g>
				))}
				<g transform="translate(-360 -540)">
					<rect x={-70} y={-30} width={140} height={30} fill="#c4c9d0" stroke={INK} strokeWidth={5} />
					<rect x={-50} y={-80} width={100} height={50} fill="#2a2d33" stroke={INK} strokeWidth={5} />
					<text x={0} y={-45} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={24} fill="#8affb0">
						1.02ct
					</text>
				</g>
				<g transform="translate(180 -560) rotate(-20)">
					<rect x={-110} y={-26} width={220} height={20} fill="#f6efd8" stroke={INK} strokeWidth={4} />
					<rect x={-100} y={-46} width={200} height={20} fill="#fff" stroke={INK} strokeWidth={4} />
				</g>
			</g>
		</Prop>
		{/* filing cabinet + safe + door with nameplate on the left */}
		<Prop x={850} z={-700} w={500} h={1000}>
			<rect x={-160} y={-860} width={320} height={860} fill="#8a9098" stroke={INK} strokeWidth={7} />
			{[0, 1, 2, 3].map((i) => (
				<g key={i}>
					<rect x={-140} y={-840 + i * 210} width={280} height={190} fill="#9aa0a8" stroke={INK} strokeWidth={5} />
					<rect x={-40} y={-780 + i * 210} width={80} height={20} rx={8} fill="#5a5e66" />
				</g>
			))}
		</Prop>
		<Card x={-OX + 2} y={0} z={-300} vb={[0, -1300, 700, 1300]} anchor={[0, 1]} ry={-90} noDof>
			<rect x={0} y={-1300} width={700} height={1300} fill="#8a6a4a" stroke={INK} strokeWidth={10} />
			<rect x={80} y={-1180} width={540} height={560} fill="#c9dce6" stroke={INK} strokeWidth={6} />
			<g opacity={plate}>
				<text x={350} y={-960} textAnchor="middle" fontFamily={SIGNF} fontSize={56} fill="#c9a24a" transform="translate(700 0) scale(-1 1)">
					L. NOTARBARTOLO
				</text>
				<text x={350} y={-880} textAnchor="middle" fontFamily={SIGNF} fontSize={46} fill="#c9a24a" transform="translate(700 0) scale(-1 1)">
					DIAMONDS
				</text>
			</g>
		</Card>
	</>
);

// ---------------------------------------------------------------- HIGHWAY (night)
export const highwayPolys = (f: number): Poly[] => {
	const o: Poly[] = [];
	o.push({pts: quadXZ(-9000, 9000, -30000, 4000), fill: '#141a16'});
	o.push({pts: quadXZ(-1300, 1300, -30000, 4000), fill: '#2a2c30'});
	const off = (f * 90) % 1200;
	for (let z = -30000; z < 4000; z += 1200) {
		o.push({pts: quadXZ(-20, 20, z + off, z + off + 600, -1), fill: '#e8e4d0'});
		for (const sd of [-1, 1]) o.push({pts: quadXZ(sd * 1240 - 14, sd * 1240 + 14, -30000, 4000, -1), fill: '#e8e4d0'});
	}
	o.push(lightPatch(0, -300, 900, 1400, 0.18, '#fff3c8'));
	return o;
};
export const Highway: React.FC<{f: number; carX?: number}> = ({f, carX = 400}) => {
	const off = (f * 90) % 3000;
	return (
		<>
			<Card x={0} y={-2500} z={-26000} vb={[-4000, -1200, 8000, 2400]} anchor={[0.5, 0.5]} s={4} noDof res={0.15}>
				{Array.from({length: 80}, (_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 8000} cy={(rnd(i + 3) - 0.5) * 2400} r={3 + rnd(i) * 4} fill="#fff" opacity={0.6} />)}
				<path d="M-4000,1200 L-3000,600 L-2000,900 L-800,500 L400,800 L1600,450 L2800,850 L4000,600 L4000,1200Z" fill="#0c1410" />
			</Card>
			{Array.from({length: 22}, (_, i) => {
				const z = -20000 + ((i * 1500 + off * 3) % 22000);
				return [-1, 1].map((sd) => (
					<Prop key={`${i}${sd}`} x={sd * (2100 + rnd(i + sd) * 700)} z={z} w={900} h={2400} haze={Math.min(0.9, (-z + 2000) / 18000)} hazeColor="#05070c" res={0.3}>
						<path d="M0,-2300 L-380,-500 L-150,-500 L-420,0 L420,0 L150,-500 L380,-500Z" fill="#16241a" stroke={INK} strokeWidth={8} />
					</Prop>
				));
			})}
			{Array.from({length: 8}, (_, i) => {
				const z = -16000 + ((i * 3000 + off * 3) % 18000);
				return (
					<Prop key={i} x={-1600} z={z} w={1000} h={2000} haze={Math.min(0.8, (-z + 2000) / 18000)} hazeColor="#05070c">
						<rect x={-14} y={-1800} width={28} height={1800} fill="#3a3d44" />
						<path d="M0,-1800 Q200,-1840 380,-1780" stroke="#3a3d44" strokeWidth={22} fill="none" />
						<circle cx={380} cy={-1760} r={300} fill="url(#glowO)" />
						<rect x={330} y={-1790} width={100} height={30} rx={8} fill="#ffcf7a" />
					</Prop>
				);
			})}
			{/* the car, seen from behind */}
			<Prop x={carX} z={300} w={1400} h={900}>
				<g>
					<ellipse cx={0} cy={6} rx={560} ry={40} fill="rgba(0,0,0,0.5)" />
					<path d="M-520,-80 L-520,-330 Q-500,-380 -420,-390 L-300,-600 Q-280,-620 -240,-620 L240,-620 Q280,-620 300,-600 L420,-390 Q500,-380 520,-330 L520,-80Z" fill="#2e3a4a" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
					<path d="M-270,-590 L270,-590 L370,-410 L-370,-410Z" fill="#0e141c" stroke={INK} strokeWidth={6} />
					{[-200, -40, 140].map((x, i) => (
						<g key={x}>
							<circle cx={x} cy={-470} r={56} fill="#05070a" />
							{i === 0 && <rect x={x - 50} y={-540} width={100} height={30} rx={14} fill="#05070a" />}
						</g>
					))}
					{[-1, 1].map((sd) => (
						<g key={sd}>
							<rect x={sd > 0 ? 330 : -490} y={-320} width={160} height={70} rx={10} fill="#ff3a2a" stroke={INK} strokeWidth={6} />
							<circle cx={sd * 410} cy={-285} r={180} fill="url(#glowR)" />
						</g>
					))}
					<rect x={-130} y={-260} width={260} height={70} fill="#f2f2e8" stroke={INK} strokeWidth={5} />
					<text x={0} y={-210} textAnchor="middle" fontFamily={SANS} fontWeight={800} fontSize={44} fill="#b8343c">
						1-ABC-123
					</text>
					{[-380, 380].map((x) => <rect key={x} x={x - 80} y={-90} width={160} height={90} rx={20} fill="#111" />)}
					<path d="M-500,-80 L500,-80" stroke="#1a2230" strokeWidth={20} />
				</g>
			</Prop>
		</>
	);
};

// ---------------------------------------------------------------- CAR INTERIOR (front view through windshield)
export const CarFront: React.FC<{f: number; rain?: boolean}> = ({f, rain = true}) => {
	const wiper = Math.sin(onTwos(f) / 6) * 50;
	return (
		<>
			{/* back window with passing lights */}
			<Card x={0} y={-700} z={-500} vb={[-900, -400, 1800, 800]} anchor={[0.5, 0.5]} noDof>
				<rect x={-900} y={-400} width={1800} height={800} fill="#05070c" />
				{Array.from({length: 5}, (_, i) => {
					const x = -900 + ((i * 520 + f * 60) % 2600) - 300;
					return <circle key={i} cx={x} cy={-60} r={140} fill="url(#glowO)" />;
				})}
			</Card>
			{/* seats */}
			{[-330, 330].map((x) => (
				<Prop key={x} x={x} z={-120} w={600} h={1100} noDof>
					<rect x={-220} y={-720} width={440} height={640} rx={90} fill="#3a2e2a" stroke={INK} strokeWidth={8} />
					<rect x={-120} y={-860} width={240} height={150} rx={50} fill="#3a2e2a" stroke={INK} strokeWidth={8} />
				</Prop>
			))}
		</>
	);
};
export const CarFrontFG: React.FC<{f: number}> = ({f}) => {
	const wiper = Math.sin(onTwos(f) / 6) * 46;
	return (
		<>
			{/* dashboard */}
			<Card x={0} y={-150} z={650} vb={[-1100, -260, 2200, 520]} anchor={[0.5, 0.5]} noDof>
				<path d="M-1100,-100 Q0,-260 1100,-100 L1100,260 L-1100,260Z" fill="#1e1a1c" stroke={INK} strokeWidth={10} />
				<g transform="translate(330 -70)">
					<circle r={150} fill="#141016" stroke={INK} strokeWidth={8} />
					<rect x={-150} y={-20} width={300} height={40} fill="#141016" stroke={INK} strokeWidth={6} />
					<rect x={-20} y={-150} width={40} height={300} fill="#141016" stroke={INK} strokeWidth={6} />
				</g>
				{[-300, -100].map((x) => (
					<g key={x}>
						<circle cx={x} cy={-60} r={62} fill="#0c1a12" stroke={INK} strokeWidth={6} />
						<line x1={x} y1={-60} x2={x + 40} y2={-90} stroke="#4aff9a" strokeWidth={6} />
					</g>
				))}
				<ellipse cx={-200} cy={-60} rx={300} ry={120} fill="#4aff9a" opacity={0.08} />
			</Card>
			{/* windshield frame + rain + wipers */}
			<Card x={0} y={-760} z={800} vb={[-1400, -1000, 2800, 2000]} anchor={[0.5, 0.5]} noDof res={0.5}>
				<path d="M-1400,-1000 L1400,-1000 L1400,1000 L-1400,1000Z M-980,-700 L980,-700 L1120,520 L-1120,520Z" fill="#141016" fillRule="evenodd" stroke={INK} strokeWidth={10} />
				{Array.from({length: 60}, (_, i) => {
					const x = (rnd(i) - 0.5) * 2000, y = -650 + rnd(i + 3) * 1100;
					return <ellipse key={i} cx={x} cy={y + ((f * 4 + i * 9) % 30)} rx={8} ry={12} fill="rgba(200,220,255,0.35)" />;
				})}
				{[-500, 400].map((x, i) => (
					<g key={x} transform={`rotate(${(i ? -1 : 1) * wiper} ${x} 500)`}>
						<path d={`M${x},500 L${x - 60},-300`} stroke={INK} strokeWidth={22} strokeLinecap="round" />
						<path d={`M${x},500 L${x - 60},-300`} stroke="#2a2a30" strokeWidth={10} strokeLinecap="round" />
					</g>
				))}
			</Card>
		</>
	);
};

// ---------------------------------------------------------------- POLICE EVIDENCE BOARD
export const BoardWall: React.FC<{f: number; string?: number; match?: number; leo: Look}> = ({f, string = 1, match = 0, leo}) => (
	<>
		<Card x={0} y={0} z={-800} vb={[-1600, -2000, 3200, 2000]} noDof res={0.55}>
			<rect x={-1600} y={-2000} width={3200} height={2000} fill="#3a4a5a" />
			<rect x={-1600} y={-500} width={3200} height={500} fill="#2a3440" />
			<rect x={-1200} y={-1750} width={2400} height={1100} fill="#b8864e" stroke="#6a4a2a" strokeWidth={24} />
			{Array.from({length: 200}, (_, i) => <circle key={i} cx={-1180 + rnd(i) * 2360} cy={-1730 + rnd(i + 7) * 1060} r={4} fill="#9a6e3c" />)}
			{/* Leo polaroid */}
			<g transform="translate(-700 -1300) rotate(-4)">
				<rect x={-180} y={-220} width={360} height={420} fill="#fafaf4" stroke={INK} strokeWidth={6} />
				<rect x={-150} y={-190} width={300} height={300} fill="#c9d6e0" />
				<g transform="translate(0 260) scale(0.55)">
					<Toon look={leo} p={{...BASE, eyes: 'half', mouth: 'smug', brow: -6}} shadow={false} />
				</g>
				<rect x={-150} y={-190} width={300} height={300} fill="none" stroke={INK} strokeWidth={4} />
				<text x={0} y={170} textAnchor="middle" fontFamily={SIGNF} fontSize={38} fill={INK}>
					NOTARBARTOLO
				</text>
				<circle cx={0} cy={-210} r={16} fill="#c0242f" stroke={INK} strokeWidth={4} />
			</g>
			{/* forest photo */}
			<g transform="translate(150 -1450) rotate(5)">
				<rect x={-180} y={-150} width={360} height={300} fill="#fafaf4" stroke={INK} strokeWidth={6} />
				<rect x={-150} y={-120} width={300} height={200} fill="#4a6a3a" />
				{[-100, -20, 60].map((x) => <rect key={x} x={x} y={-120} width={30} height={200} fill="#3a2a1a" />)}
				<ellipse cx={0} cy={50} rx={70} ry={30} fill="#222" />
				<circle cx={0} cy={-150} r={16} fill="#c0242f" stroke={INK} strokeWidth={4} />
			</g>
			{/* map of Belgium-ish */}
			<g transform="translate(800 -1250) rotate(-3)">
				<rect x={-280} y={-260} width={560} height={480} fill="#efe8d2" stroke={INK} strokeWidth={6} />
				<path d="M-200,-120 L-60,-200 L100,-170 L220,-60 L180,120 L20,170 L-140,90Z" fill="#d6e6c4" stroke="#6a8a5a" strokeWidth={6} />
				<path d="M-120,-60 L60,40" stroke="#b8343c" strokeWidth={8} strokeDasharray="20 12" />
				<circle cx={-120} cy={-60} r={14} fill="#b8343c" />
				<circle cx={60} cy={40} r={14} fill="#b8343c" />
				<circle cx={0} cy={-260} r={16} fill="#c0242f" stroke={INK} strokeWidth={4} />
			</g>
			{/* red strings */}
			<g opacity={string}>
				<path d="M-700,-1510 Q-280,-1400 150,-1600" stroke="#d01a2a" strokeWidth={8} fill="none" />
				<path d="M150,-1600 Q480,-1500 800,-1510" stroke="#d01a2a" strokeWidth={8} fill="none" />
				<path d="M-700,-1510 Q-200,-1000 100,-900" stroke="#d01a2a" strokeWidth={8} fill="none" />
			</g>
			{/* evidence bag with sandwich + DNA strip */}
			<g transform="translate(150 -920)">
				<rect x={-230} y={-180} width={460} height={320} rx={10} fill="rgba(230,240,250,0.55)" stroke={INK} strokeWidth={6} />
				<rect x={-230} y={-180} width={460} height={50} fill="#d01a2a" />
				<text x={0} y={-142} textAnchor="middle" fontFamily={SIGNF} fontSize={36} fill="#fff">
					EVIDENCE #27
				</text>
				<g transform="translate(0 100) scale(0.9)">
					<SandwichMini />
				</g>
			</g>
			<g transform="translate(-500 -880)">
				<rect x={-160} y={-90} width={320} height={180} fill="#fff" stroke={INK} strokeWidth={6} />
				{Array.from({length: 14}, (_, i) => <rect key={i} x={-140 + i * 20} y={-70} width={10} height={40 + rnd(i) * 80} fill={['#2a7ad0', '#d02a4a', '#2ab06a', '#e8a32a'][i % 4]} />)}
				<text x={0} y={80} textAnchor="middle" fontFamily={SIGNF} fontSize={30} fill={INK}>
					DNA
				</text>
				{match > 0 && (
					<g transform={`rotate(-14) scale(${0.6 + 0.4 * match})`} opacity={match}>
						<rect x={-150} y={-50} width={300} height={100} rx={14} fill="none" stroke="#d01a2a" strokeWidth={12} />
						<text x={0} y={26} textAnchor="middle" fontFamily={SIGNF} fontSize={76} fill="#d01a2a">
							MATCH
						</text>
					</g>
				)}
			</g>
			{void f}
		</Card>
	</>
);
const SandwichMini: React.FC = () => (
	<g transform="scale(0.8)">
		<path d="M-180,0 Q-190,-40 -150,-46 L150,-46 Q190,-40 180,0 Q0,14 -180,0Z" fill="#d9a45a" stroke={INK} strokeWidth={7} />
		<ellipse cx={-60} cy={-58} rx={100} ry={16} fill="#b8343c" stroke={INK} strokeWidth={5} />
		<path d="M-176,-74 Q-186,-150 -60,-160 Q60,-168 110,-140 Q86,-128 96,-110 Q70,-108 76,-88 Q60,-86 64,-72 Z" fill="#e3b06a" stroke={INK} strokeWidth={7} />
	</g>
);

// ---------------------------------------------------------------- CELL
export const KX = 900, KZ0 = -900, KZ1 = 1400, KH = 1700;
export const cellPolys = (): Poly[] => {
	const o = roomPolys({x: KX, z0: KZ0, z1: KZ1, h: KH, floor: '#6a6e68', tile: 300, wall: '#9aa392', wallLow: '#6e7a68', low: 700, ceil: '#7a8274'});
	o.push({pts: [[-150, 0, KZ0 + 300], [250, 0, KZ0 + 300], [500, 0, 600], [-100, 0, 600]] as V3[], fill: '#fff4d0', op: 0.22});
	return o;
};
export const Cell: React.FC<{f: number; bars?: number}> = ({f, bars = 0}) => (
	<>
		<Card x={0} y={0} z={KZ0 + 2} vb={[-KX, -KH, KX * 2, KH]} noDof res={0.55}>
			<rect x={-KX} y={-KH} width={KX * 2} height={KH} fill="#9aa392" />
			<rect x={-KX} y={-700} width={KX * 2} height={700} fill="#6e7a68" />
			{Array.from({length: 40}, (_, i) => <rect key={i} x={-KX + (i % 8) * 230 + (Math.floor(i / 8) % 2) * 115} y={-KH + Math.floor(i / 8) * 200} width={220} height={190} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth={4} />)}
			{/* high barred window */}
			<rect x={-100} y={-1550} width={360} height={260} fill="#c9e0f0" stroke={INK} strokeWidth={10} />
			{[0, 1, 2, 3].map((i) => <rect key={i} x={-70 + i * 84} y={-1550} width={18} height={260} fill="#3a3d44" />)}
			{/* tally marks */}
			{Array.from({length: 6}, (_, g) => (
				<g key={g} transform={`translate(${-700 + g * 90} -1000)`}>
					{[0, 1, 2, 3].map((k) => <line key={k} x1={k * 14} y1={0} x2={k * 14} y2={60} stroke="#3a3a3a" strokeWidth={5} />)}
					<line x1={-6} y1={44} x2={50} y2={14} stroke="#3a3a3a" strokeWidth={5} />
				</g>
			))}
		</Card>
		<Float x={80} y={-900} z={KZ0 + 200} w={900} h={1400} noDof>
			<path d="M-180,-700 L180,-700 L450,700 L-50,700Z" fill="url(#beamY)" opacity={0.5} />
		</Float>
		{/* bunk */}
		<Prop x={-560} z={-450} w={900} h={900} noDof>
			<rect x={-380} y={-420} width={760} height={60} fill="#5a5e66" stroke={INK} strokeWidth={7} />
			<rect x={-370} y={-470} width={740} height={60} rx={20} fill="#c9c2b0" stroke={INK} strokeWidth={6} />
			<rect x={-360} y={-500} width={200} height={50} rx={20} fill="#efe9dc" stroke={INK} strokeWidth={5} />
			{[-360, 340].map((x) => <rect key={x} x={x} y={-420} width={24} height={420} fill="#5a5e66" stroke={INK} strokeWidth={5} />)}
		</Prop>
		{/* toilet + sink */}
		<Prop x={640} z={-500} w={500} h={700}>
			<rect x={-80} y={-260} width={160} height={260} rx={30} fill="#dfe3ea" stroke={INK} strokeWidth={7} />
			<ellipse cx={0} cy={-260} rx={100} ry={30} fill="#eef1f5" stroke={INK} strokeWidth={6} />
			<rect x={-60} y={-520} width={120} height={160} rx={10} fill="#dfe3ea" stroke={INK} strokeWidth={6} />
		</Prop>
		{/* cell door bars in the foreground (slide in) */}
		<Card x={bars * 0 - (1 - bars) * 1800} y={0} z={1100} vb={[-1000, -1900, 2000, 1900]} noDof res={0.5}>
			{Array.from({length: 18}, (_, i) => (
				<g key={i}>
					<rect x={-960 + i * 115} y={-1900} width={46} height={1900} fill="#2e3036" stroke={INK} strokeWidth={6} />
					<rect x={-950 + i * 115} y={-1900} width={10} height={1900} fill="#6a6e78" />
				</g>
			))}
			<rect x={-1000} y={-1200} width={2000} height={50} fill="#2e3036" stroke={INK} strokeWidth={6} />
		</Card>
		{void f}
	</>
);
