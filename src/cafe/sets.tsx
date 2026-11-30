// Sets + props for the 2D cafe test. Flat-colour shapes with ink outlines, soft light, layered depth.
import React from 'react';
import {INK, Layer, onTwos, Puff} from '../toon/Toon';

export const SIGN = '"Limelight", serif';
export const DISPLAY = '"Lilita One", sans-serif';
const rnd = (i: number) => {
	const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};

// ---------- small props ----------
export const Croissant: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
		<path d="M-58,10 Q-60,-30 -20,-38 Q0,-44 20,-38 Q60,-30 58,10 Q40,-4 28,-2 Q0,-10 -28,-2 Q-40,-4 -58,10Z" fill="#e3a04a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		{[-30, -10, 10, 30].map((d) => (
			<path key={d} d={`M${d},-40 Q${d * 1.2},-20 ${d * 0.9},-4`} stroke="#a8622a" strokeWidth={4} fill="none" strokeLinecap="round" />
		))}
		<path d="M-30,-32 Q0,-40 26,-32" stroke="rgba(255,240,200,0.7)" strokeWidth={5} fill="none" strokeLinecap="round" />
	</g>
);
export const Cup: React.FC<{x: number; y: number; s?: number; steam?: number}> = ({x, y, s = 1, steam}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<ellipse cx={0} cy={6} rx={56} ry={14} fill="#fff" stroke={INK} strokeWidth={5} />
		<path d="M-34,-44 L34,-44 L26,0 Q0,10 -26,0Z" fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<path d="M32,-34 Q56,-34 50,-14 Q46,-4 28,-8" fill="none" stroke={INK} strokeWidth={5} />
		<ellipse cx={0} cy={-44} rx={34} ry={8} fill="#5a3320" stroke={INK} strokeWidth={4} />
		<line x1={-30} y1={-30} x2={30} y2={-30} stroke="#2f6f8f" strokeWidth={5} />
		{steam !== undefined && [0, 0.33, 0.66].map((o) => <Puff key={o} x={-6} y={-60} t={(steam + o) % 1} r={10} />)}
	</g>
);
export const Plate: React.FC<{x: number; y: number; s?: number; children?: React.ReactNode}> = ({x, y, s = 1, children}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<ellipse cx={0} cy={0} rx={96} ry={22} fill="#f7f4ee" stroke={INK} strokeWidth={5} />
		<ellipse cx={0} cy={-2} rx={64} ry={13} fill="none" stroke="#7fb0c9" strokeWidth={3} />
		{children}
	</g>
);
export const Egg: React.FC<{x: number; y: number}> = ({x, y}) => (
	<g transform={`translate(${x} ${y})`}>
		<path d="M-40,0 Q-46,-14 -24,-16 Q-10,-26 10,-18 Q42,-20 38,-2 Q20,8 -40,0Z" fill="#fff" stroke={INK} strokeWidth={4} />
		<ellipse cx={2} cy={-10} rx={14} ry={9} fill="#ffb81f" stroke={INK} strokeWidth={3} />
	</g>
);
export const Jar: React.FC<{x: number; y: number; c: string}> = ({x, y, c}) => (
	<g transform={`translate(${x} ${y})`}>
		<rect x={-20} y={-46} width={40} height={46} rx={6} fill={c} stroke={INK} strokeWidth={4} />
		<path d="M-24,-46 Q0,-64 24,-46Z" fill="#f2f0e9" stroke={INK} strokeWidth={4} />
		<path d="M-24,-46 l6,-6 l6,6 l6,-6 l6,6 l6,-6 l6,6 l6,-6 l6,6" fill="#d9493f" stroke={INK} strokeWidth={2} />
		<rect x={-12} y={-30} width={24} height={14} fill="#f6ead0" />
	</g>
);
export const Baguette: React.FC<{x: number; y: number; r?: number; s?: number}> = ({x, y, r = 0, s = 1}) => (
	<g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
		<rect x={-130} y={-18} width={260} height={36} rx={18} fill="#d99647" stroke={INK} strokeWidth={5} />
		{[-80, -30, 20, 70].map((d) => (
			<path key={d} d={`M${d},-12 q18,8 30,22`} stroke="#f3c98b" strokeWidth={6} fill="none" strokeLinecap="round" />
		))}
	</g>
);
/** The hero prop: a three-tier breakfast tower. */
export const BreakfastTower: React.FC<{x: number; y: number; s?: number; eaten?: number}> = ({x, y, s = 1, eaten = 0}) => {
	const tiers = [
		{y: 0, rx: 190},
		{y: -190, rx: 150},
		{y: -360, rx: 110},
	];
	return (
		<g transform={`translate(${x} ${y}) scale(${s})`}>
			<rect x={-9} y={-470} width={18} height={470} fill="#d6ab4b" stroke={INK} strokeWidth={5} />
			<circle cx={0} cy={-482} r={20} fill="#d6ab4b" stroke={INK} strokeWidth={5} />
			{tiers.map((t, i) => (
				<g key={i}>
					{i === 0 && (
						<>
							<Croissant x={-110} y={t.y - 30} s={1.05} r={-8} />
							<Croissant x={0} y={t.y - 40} s={1.15} />
							<Croissant x={110} y={t.y - 30} s={1.05} r={8} />
							<Croissant x={-56} y={t.y - 80} s={1} r={-4} />
							<Croissant x={60} y={t.y - 84} s={1} r={5} />
						</>
					)}
					{i === 1 && (
						<>
							{[-90, -30, 30, 90].map((d, k) => (
								<g key={d} transform={`translate(${d} ${t.y - 34})`}>
									<rect x={-28} y={-30} width={56} height={34} rx={8} fill="#c98a3e" stroke={INK} strokeWidth={4} />
									<rect x={-20} y={-18} width={40} height={8} fill="#4a2716" />
									{k % 2 === 0 && <circle cx={10} cy={-30} r={6} fill="#c0242f" stroke={INK} strokeWidth={3} />}
								</g>
							))}
							<Croissant x={0} y={t.y - 76} s={0.9} />
						</>
					)}
					{i === 2 && (
						<>
							{[-50, 0, 50].map((d) => (
								<g key={d}>
									<path d={`M${d - 26},${t.y - 4} L${d - 20},${t.y - 50} Q${d},${t.y - 66} ${d + 20},${t.y - 50} L${d + 26},${t.y - 4}Z`} fill={d === 0 ? '#f3b4c4' : '#bfe0a5'} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
									<circle cx={d} cy={t.y - 64} r={8} fill="#c0242f" stroke={INK} strokeWidth={3} />
								</g>
							))}
							{eaten < 1 && <Croissant x={0} y={t.y - 82} s={0.8} />}
						</>
					)}
					<ellipse cx={0} cy={t.y} rx={t.rx} ry={t.rx * 0.18} fill="#f7f4ee" stroke={INK} strokeWidth={6} />
					<path d={`M${-t.rx + 20},${t.y + 6} Q0,${t.y + t.rx * 0.2} ${t.rx - 20},${t.y + 6}`} stroke="#d6ab4b" strokeWidth={5} fill="none" />
				</g>
			))}
		</g>
	);
};

const Bottle: React.FC<{x: number; y: number; c: string; k: number}> = ({x, y, c, k}) => {
	const h = 90 + (k % 3) * 22, w = 34 + (k % 2) * 10;
	return (
		<g transform={`translate(${x} ${y})`}>
			<path d={`M${-w / 2},0 L${-w / 2},${-h + 30} Q${-w / 2},${-h + 10} -8,${-h + 4} L-8,${-h - 26} L8,${-h - 26} L8,${-h + 4} Q${w / 2},${-h + 10} ${w / 2},${-h + 30} L${w / 2},0Z`} fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
			<rect x={-w / 2 + 4} y={-h * 0.55} width={w - 8} height={h * 0.28} fill="#f4e8c8" />
			<rect x={-9} y={-h - 30} width={18} height={10} fill="#c9a24a" stroke={INK} strokeWidth={3} />
			<rect x={-w / 2 + 6} y={-h + 32} width={5} height={h * 0.5} fill="rgba(255,255,255,0.45)" />
		</g>
	);
};

export const Lamp: React.FC<{x: number; top: number; y: number; on?: number}> = ({x, top, y, on = 1}) => (
	<g>
		<line x1={x} y1={top} x2={x} y2={y - 60} stroke={INK} strokeWidth={5} />
		<circle cx={x} cy={y} r={260} fill="url(#lampGlow)" opacity={on} style={{mixBlendMode: 'screen'}} />
		<rect x={x - 18} y={y - 64} width={36} height={26} rx={4} fill="#c9a24a" stroke={INK} strokeWidth={5} />
		<path d={`M${x - 26},${y - 40} Q${x - 30},${y - 10} ${x - 78},${y + 22} L${x + 78},${y + 22} Q${x + 30},${y - 10} ${x + 26},${y - 40}Z`} fill="#fbe7b8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<ellipse cx={x} cy={y + 24} rx={42} ry={10} fill="#fff8de" />
		<path d={`M${x - 14},${y - 30} Q${x - 22},${y} ${x - 54},${y + 14}`} stroke="rgba(255,255,255,0.8)" strokeWidth={6} fill="none" strokeLinecap="round" />
	</g>
);

export const Table: React.FC<{x: number; y: number; s?: number; cloth?: string; children?: React.ReactNode}> = ({x, y, s = 1, cloth = '#fffaf0', children}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<rect x={-14} y={-40} width={28} height={250} fill="#2c2a2e" stroke={INK} strokeWidth={5} />
		<path d="M-90,210 Q0,180 90,210" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
		<path d={`M-250,-60 L250,-60 L268,60 Q200,80 130,64 Q60,84 0,66 Q-60,84 -130,64 Q-200,80 -268,60Z`} fill={cloth} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
		{[-200, -120, -40, 40, 120, 200].map((d) => (
			<line key={d} x1={d} y1={-50} x2={d * 1.07} y2={62} stroke="rgba(190,60,60,0.35)" strokeWidth={12} />
		))}
		<line x1={-262} y1={14} x2={262} y2={14} stroke="rgba(190,60,60,0.35)" strokeWidth={12} />
		<ellipse cx={0} cy={-60} rx={250} ry={44} fill={cloth} stroke={INK} strokeWidth={7} />
		<ellipse cx={0} cy={-60} rx={250} ry={44} fill="none" stroke="rgba(190,60,60,0.3)" strokeWidth={10} strokeDasharray="30 50" />
		<g transform="translate(0 -60)">{children}</g>
	</g>
);
export const Chair: React.FC<{x: number; y: number; s?: number; back?: boolean}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M-90,0 L-100,-250 Q-100,-340 0,-342 Q100,-340 100,-250 L90,0" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
		<path d="M-90,0 L-100,-250 Q-100,-340 0,-342 Q100,-340 100,-250 L90,0" fill="none" stroke="#5a3322" strokeWidth={16} strokeLinecap="round" />
		<path d="M-70,-250 Q0,-300 70,-250" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
		<path d="M-70,-250 Q0,-300 70,-250" fill="none" stroke="#5a3322" strokeWidth={10} strokeLinecap="round" />
		<path d="M-90,-120 L90,-120" stroke={INK} strokeWidth={24} strokeLinecap="round" />
		<path d="M-90,-120 L90,-120" stroke="#6d4029" strokeWidth={12} strokeLinecap="round" />
	</g>
);

export const Defs: React.FC = () => (
	<defs>
		<radialGradient id="lampGlow">
			<stop offset="0%" stopColor="#ffd98a" stopOpacity={0.75} />
			<stop offset="45%" stopColor="#ffb257" stopOpacity={0.22} />
			<stop offset="100%" stopColor="#ff9a40" stopOpacity={0} />
		</radialGradient>
		<pattern id="paper" width={90} height={120} patternUnits="userSpaceOnUse">
			<rect width={90} height={120} fill="#2e5c52" />
			<rect x={0} width={6} height={120} fill="#336558" />
			<path d="M45,30 l12,18 l-12,18 l-12,-18Z" fill="#c9a24a" opacity={0.55} />
			<circle cx={45} cy={48} r={4} fill="#2e5c52" />
			<circle cx={0} cy={100} r={5} fill="#c9a24a" opacity={0.4} />
			<circle cx={90} cy={100} r={5} fill="#c9a24a" opacity={0.4} />
		</pattern>
		<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0%" stopColor="#fff4d0" stopOpacity={0.55} />
			<stop offset="100%" stopColor="#fff4d0" stopOpacity={0} />
		</linearGradient>
		<linearGradient id="morning" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0%" stopColor="#8fc3e8" />
			<stop offset="70%" stopColor="#f8e0b8" />
			<stop offset="100%" stopColor="#ffd3a1" />
		</linearGradient>
		<linearGradient id="floorFade" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0%" stopColor="#1a0f12" stopOpacity={0.45} />
			<stop offset="40%" stopColor="#1a0f12" stopOpacity={0} />
		</linearGradient>
	</defs>
);

/** Facade seen through the window / used far back on the street. */
export const Facade: React.FC<{x: number; y: number; w: number; h: number; c?: string; seed?: number}> = ({x, y, w, h, c = '#ead7b3', seed = 1}) => {
	const cols = Math.max(2, Math.floor(w / 150));
	const rows = Math.floor(h / 260);
	return (
		<g>
			<rect x={x} y={y} width={w} height={h} fill={c} stroke={INK} strokeWidth={6} />
			{Array.from({length: Math.floor(h / 40)}, (_, i) => (
				<line key={i} x1={x} y1={y + i * 40} x2={x + w} y2={y + i * 40} stroke="rgba(120,90,50,0.18)" strokeWidth={3} />
			))}
			{Array.from({length: rows}, (_, r) =>
				Array.from({length: cols}, (_, k) => {
					const wx = x + (w / cols) * (k + 0.5) - 40, wy = y + 60 + r * 260;
					const lit = rnd(seed * 31 + r * 7 + k) > 0.6;
					return (
						<g key={`${r}-${k}`}>
							<rect x={wx - 20} y={wy - 14} width={120} height={14} fill="#d9c49d" stroke={INK} strokeWidth={4} />
							<rect x={wx} y={wy} width={80} height={170} fill={lit ? '#ffd98f' : '#3d5a78'} stroke={INK} strokeWidth={5} />
							<line x1={wx + 40} y1={wy} x2={wx + 40} y2={wy + 170} stroke={INK} strokeWidth={4} />
							<line x1={wx} y1={wy + 70} x2={wx + 80} y2={wy + 70} stroke={INK} strokeWidth={4} />
							<rect x={wx - 28} y={wy} width={24} height={170} fill="#3f6b5a" stroke={INK} strokeWidth={4} />
							<rect x={wx + 84} y={wy} width={24} height={170} fill="#3f6b5a" stroke={INK} strokeWidth={4} />
							{r % 2 === 0 && (
								<g>
									<rect x={wx - 14} y={wy + 120} width={108} height={50} fill="none" stroke={INK} strokeWidth={5} />
									{Array.from({length: 9}, (_, q) => (
										<line key={q} x1={wx - 14 + q * 13.5} y1={wy + 120} x2={wx - 14 + q * 13.5} y2={wy + 170} stroke={INK} strokeWidth={3} />
									))}
								</g>
							)}
						</g>
					);
				}),
			)}
		</g>
	);
};

// ---------- CAFE INTERIOR ----------
const yh = -480; // horizon
const K = 1380;
export const depthScale = (feetY: number) => (feetY - yh) / (0 - yh);

const Floor: React.FC = () => {
	const tiles: React.ReactNode[] = [];
	const z0 = K / (-260 - yh);
	const zs: number[] = [];
	for (let z = z0; z > 0.55; z -= 0.42) zs.push(z);
	for (let r = 0; r < zs.length - 1; r++) {
		const za = zs[r], zb = zs[r + 1];
		const ya = yh + K / za, yb = yh + K / zb;
		for (let c = -14; c < 14; c++) {
			const X0 = c * 300 * 0.42 * 3.2, X1 = (c + 1) * 300 * 0.42 * 3.2;
			const s = (r + c) % 2 === 0;
			tiles.push(
				<polygon
					key={`${r}${c}`}
					points={`${(X0 / za) * 0.7},${ya} ${(X1 / za) * 0.7},${ya} ${(X1 / zb) * 0.7},${yb} ${(X0 / zb) * 0.7},${yb}`}
					fill={s ? '#efe4cc' : '#3b3036'}
					stroke="rgba(0,0,0,0.25)"
					strokeWidth={2}
				/>,
			);
		}
	}
	return (
		<g>
			<rect x={-3000} y={-262} width={6000} height={2000} fill="#3b3036" />
			{tiles}
			<rect x={-3000} y={-262} width={6000} height={1200} fill="url(#floorFade)" />
		</g>
	);
};

export const CafeBack: React.FC<{f: number}> = ({f}) => (
	<g>
		{/* wall */}
		<rect x={-2200} y={-2300} width={4400} height={2050} fill="url(#paper)" />
		<rect x={-2200} y={-1880} width={4400} height={70} fill="#e9d6a8" stroke={INK} strokeWidth={6} />
		<rect x={-2200} y={-1810} width={4400} height={24} fill="#b8904a" stroke={INK} strokeWidth={4} />
		{/* wainscot */}
		<rect x={-2200} y={-720} width={4400} height={470} fill="#5b3421" stroke={INK} strokeWidth={6} />
		<rect x={-2200} y={-740} width={4400} height={34} fill="#8a5a33" stroke={INK} strokeWidth={6} />
		{Array.from({length: 22}, (_, i) => (
			<g key={i}>
				<rect x={-2160 + i * 200} y={-680} width={160} height={380} rx={6} fill="#6b3f27" stroke="#3a2015" strokeWidth={6} />
				<line x1={-2152 + i * 200} y1={-672} x2={-2010 + i * 200} y2={-672} stroke="rgba(255,220,170,0.25)" strokeWidth={5} />
			</g>
		))}
		{/* window */}
		<g>
			<path d="M140,-640 L140,-1260 Q140,-1520 450,-1520 Q760,-1520 760,-1260 L760,-640Z" fill="url(#morning)" />
			<g clipPath="url(#winClip)">
				<Facade x={120} y={-1500} w={420} h={1000} seed={3} />
				<Facade x={540} y={-1600} w={360} h={1100} c="#e3c9a6" seed={5} />
				<rect x={100} y={-860} width={820} height={60} fill="#b8414a" stroke={INK} strokeWidth={5} />
				{Array.from({length: 11}, (_, i) => (
					<rect key={i} x={100 + i * 80} y={-860} width={40} height={60} fill="#f3ece0" />
				))}
				<rect x={100} y={-800} width={820} height={200} fill="#4b6e5c" />
				<rect x={100} y={-700} width={820} height={70} fill="#9a8f86" />
				{/* pigeon on the sill outside */}
				<g transform={`translate(${620 + Math.sin(onTwos(f) / 6) * 3} -660)`}>
					<ellipse cx={0} cy={-20} rx={30} ry={20} fill="#8d93a6" stroke={INK} strokeWidth={4} />
					<circle cx={24} cy={-40} r={13} fill="#8d93a6" stroke={INK} strokeWidth={4} />
					<path d="M36,-40 l12,4 l-12,3Z" fill="#e8a33a" />
					<circle cx={27} cy={-43} r={3} fill={INK} />
				</g>
			</g>
			<clipPath id="winClip">
				<path d="M140,-640 L140,-1260 Q140,-1520 450,-1520 Q760,-1520 760,-1260 L760,-640Z" />
			</clipPath>
			{/* glass reflections */}
			<path d="M200,-700 L380,-1400 L440,-1400 L260,-700Z" fill="rgba(255,255,255,0.14)" />
			<path d="M520,-700 L640,-1200 L670,-1200 L550,-700Z" fill="rgba(255,255,255,0.12)" />
			{/* mirrored gold lettering */}
			<g transform="translate(450 -1150) scale(-1 1)">
				<text x={0} y={0} textAnchor="middle" fontFamily={SIGN} fontSize={74} fill="#e8b84a" stroke="#7a5212" strokeWidth={3} opacity={0.9}>
					CAFÉ
				</text>
				<text x={0} y={64} textAnchor="middle" fontFamily={SIGN} fontSize={40} fill="#e8b84a" opacity={0.85}>
					DU COIN
				</text>
			</g>
			<path d="M140,-640 L140,-1260 Q140,-1520 450,-1520 Q760,-1520 760,-1260 L760,-640Z" fill="none" stroke="#3e2416" strokeWidth={36} />
			<path d="M140,-640 L140,-1260 Q140,-1520 450,-1520 Q760,-1520 760,-1260 L760,-640Z" fill="none" stroke={INK} strokeWidth={6} />
			<line x1={450} y1={-1520} x2={450} y2={-640} stroke="#3e2416" strokeWidth={18} />
			<line x1={140} y1={-1020} x2={760} y2={-1020} stroke="#3e2416" strokeWidth={18} />
			<rect x={110} y={-660} width={680} height={36} fill="#8a5a33" stroke={INK} strokeWidth={6} />
			{/* potted geraniums on the sill */}
			{[200, 330].map((x) => (
				<g key={x}>
					<path d={`M${x - 34},-660 L${x - 26},-720 L${x + 26},-720 L${x + 34},-660Z`} fill="#c0643a" stroke={INK} strokeWidth={5} />
					{[-22, 0, 22, -10, 12].map((d, i) => (
						<circle key={i} cx={x + d} cy={-748 - (i > 2 ? 26 : 0)} r={16} fill={i % 2 ? '#e2453f' : '#3f8a4a'} stroke={INK} strokeWidth={4} />
					))}
				</g>
			))}
		</g>
		{/* chalkboard menu */}
		<g>
			<rect x={-330} y={-1500} width={400} height={560} rx={10} fill="#6b3f27" stroke={INK} strokeWidth={7} />
			<rect x={-305} y={-1475} width={350} height={510} fill="#26302c" />
			<text x={-130} y={-1405} textAnchor="middle" fontFamily={SIGN} fontSize={44} fill="#f1ead8">
				PETIT
			</text>
			<text x={-130} y={-1355} textAnchor="middle" fontFamily={SIGN} fontSize={38} fill="#f1ead8">
				DÉJEUNER
			</text>
			{[
				['Croissant', '1F'],
				['Café crème', '2F'],
				['Œufs', '3F'],
				['Tartine', '2F'],
				['Le Grand', '40F'],
			].map(([a, b], i) => (
				<g key={a}>
					<text x={-280} y={-1270 + i * 58} fontFamily='"Inter", sans-serif' fontWeight={600} fontSize={32} fill={i === 4 ? '#ffd25a' : '#e9e4d8'} opacity={0.9}>
						{a}
					</text>
					<text x={30} y={-1270 + i * 58} textAnchor="end" fontFamily='"Inter", sans-serif' fontWeight={700} fontSize={32} fill={i === 4 ? '#ffd25a' : '#e9e4d8'} opacity={0.9}>
						{b}
					</text>
				</g>
			))}
			<path d="M-160,-985 q20,-40 60,0" stroke="#e9e4d8" strokeWidth={4} fill="none" opacity={0.7} />
		</g>
		{/* wall clock */}
		<g transform="translate(-880 -1600)">
			<circle r={88} fill="#f7efdc" stroke="#b8904a" strokeWidth={16} />
			<circle r={88} fill="none" stroke={INK} strokeWidth={6} />
			{Array.from({length: 12}, (_, i) => (
				<line key={i} x1={0} y1={-70} x2={0} y2={-58} stroke={INK} strokeWidth={5} transform={`rotate(${i * 30})`} />
			))}
			<line x1={0} y1={0} x2={0} y2={-48} stroke={INK} strokeWidth={8} strokeLinecap="round" transform="rotate(240)" />
			<line x1={0} y1={0} x2={0} y2={-66} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${30 + f * 0.6})`} />
			<circle r={8} fill={INK} />
		</g>
		{/* bar: mirror + shelves + counter */}
		<g>
			<rect x={-1500} y={-1400} width={1000} height={700} fill="#a9c2c8" stroke="#b8904a" strokeWidth={22} />
			<rect x={-1500} y={-1400} width={1000} height={700} fill="none" stroke={INK} strokeWidth={6} />
			<path d="M-1450,-760 L-1250,-1360 L-1180,-1360 L-1380,-760Z" fill="rgba(255,255,255,0.3)" />
			{[-1200, -980].map((y, r) => (
				<g key={y}>
					<rect x={-1490} y={y} width={980} height={22} fill="#6b3f27" stroke={INK} strokeWidth={5} />
					{Array.from({length: 11}, (_, i) => (
						<Bottle key={i} x={-1440 + i * 88} y={y} c={['#3f7a4a', '#7a2a2a', '#c99a3a', '#3a5a7a', '#5a3a6a', '#2f5a3a'][(i + r * 3) % 6]} k={i + r} />
					))}
				</g>
			))}
			<rect x={-1600} y={-650} width={1180} height={40} rx={8} fill="#e8e4dc" stroke={INK} strokeWidth={6} />
			<rect x={-1580} y={-610} width={1140} height={360} fill="#6b3f27" stroke={INK} strokeWidth={6} />
			{Array.from({length: 5}, (_, i) => (
				<rect key={i} x={-1550 + i * 224} y={-585} width={190} height={290} rx={6} fill="#7c4a2e" stroke="#3a2015" strokeWidth={5} />
			))}
			<line x1={-1580} y1={-300} x2={-440} y2={-300} stroke="#d6ab4b" strokeWidth={12} />
			{/* espresso machine */}
			<g transform="translate(-820 -650)">
				<rect x={-90} y={-220} width={180} height={220} rx={16} fill="#d6ab4b" stroke={INK} strokeWidth={6} />
				<path d="M-90,-220 Q0,-330 90,-220Z" fill="#e2bd62" stroke={INK} strokeWidth={6} />
				<circle cx={0} cy={-300} r={18} fill="#d6ab4b" stroke={INK} strokeWidth={5} />
				<circle cx={0} cy={-150} r={36} fill="#f7efdc" stroke={INK} strokeWidth={5} />
				<line x1={0} y1={-150} x2={18} y2={-168} stroke={INK} strokeWidth={4} />
				<rect x={-60} y={-70} width={120} height={20} fill="#3a3a3a" stroke={INK} strokeWidth={4} />
				<path d="M-70,-200 L-70,-20" stroke="rgba(255,255,255,0.6)" strokeWidth={8} strokeLinecap="round" />
				{[0, 0.5].map((o) => (
					<Puff key={o} x={20} y={-330} t={((f / 40) + o) % 1} r={22} />
				))}
			</g>
			{/* cake dome */}
			<g transform="translate(-570 -650)">
				<ellipse cx={0} cy={0} rx={80} ry={14} fill="#f7f4ee" stroke={INK} strokeWidth={5} />
				<rect x={-50} y={-60} width={100} height={60} fill="#f3b4c4" stroke={INK} strokeWidth={5} />
				<path d="M-50,-60 q12,14 25,0 t25,0 t25,0 t25,0" fill="#fff" stroke={INK} strokeWidth={4} />
				<path d="M-74,0 L-74,-80 Q-74,-150 0,-150 Q74,-150 74,-80 L74,0" fill="rgba(220,240,255,0.25)" stroke={INK} strokeWidth={5} />
				<path d="M-50,-30 Q-56,-110 -20,-130" stroke="rgba(255,255,255,0.8)" strokeWidth={6} fill="none" strokeLinecap="round" />
			</g>
		</g>
		{/* door, right */}
		<g transform="translate(1180 -260)">
			<rect x={-190} y={-1120} width={380} height={1120} fill="#3e2416" stroke={INK} strokeWidth={7} />
			<rect x={-150} y={-1080} width={300} height={640} fill="url(#morning)" stroke={INK} strokeWidth={6} />
			<rect x={-150} y={-400} width={300} height={360} fill="#5b3421" stroke={INK} strokeWidth={6} />
			<path d="M-120,-1040 L40,-1040 L-120,-700Z" fill="rgba(255,255,255,0.18)" />
			<circle cx={120} cy={-460} r={16} fill="#d6ab4b" stroke={INK} strokeWidth={5} />
			<g transform="translate(0 -1150)">
				<path d="M0,0 L0,20" stroke={INK} strokeWidth={4} />
				<path d="M-22,48 Q-22,18 0,18 Q22,18 22,48Z" fill="#d6ab4b" stroke={INK} strokeWidth={5} />
			</g>
			<text x={0} y={-960} textAnchor="middle" fontFamily={SIGN} fontSize={40} fill="#e8b84a" transform="scale(-1 1)">
				OUVERT
			</text>
		</g>
		{/* gilt painting */}
		<g transform="translate(1000 -1500)">
			<rect x={-130} y={-100} width={260} height={200} fill="#c9a24a" stroke={INK} strokeWidth={6} />
			<rect x={-104} y={-74} width={208} height={148} fill="#87b7c9" />
			<path d="M-104,40 Q-40,-10 20,30 Q70,0 104,20 L104,74 L-104,74Z" fill="#5f8f4a" />
			<circle cx={50} cy={-30} r={20} fill="#fbe7a8" />
		</g>
	</g>
);

export const CafeInterior: React.FC<{f: number; patrons?: React.ReactNode; children?: React.ReactNode; fg?: React.ReactNode; lamps?: boolean}> = ({f, patrons, children, fg, lamps = true}) => (
	<>
		<Layer d={0.88}>
			<Defs />
			<CafeBack f={f} />
		</Layer>
		<Layer d={1}>
			<Floor />
			{/* sun beams from the window */}
			<path d="M140,-650 L760,-650 L1100,700 L-200,700Z" fill="url(#beam)" opacity={0.55} style={{mixBlendMode: 'screen'}} />
			{Array.from({length: 14}, (_, i) => {
				const t = ((f / 120 + rnd(i)) % 1);
				return <circle key={i} cx={200 + rnd(i + 9) * 600 + t * 120} cy={-600 + rnd(i + 3) * 1000 - t * 160} r={3 + rnd(i) * 4} fill="#fff6d8" opacity={Math.sin(t * Math.PI) * 0.8} />;
			})}
			{patrons}
			{children}
			{lamps && [-700, -60, 620].map((x) => <Lamp key={x} x={x} top={-2400} y={-1560} />)}
		</Layer>
		{fg && <Layer d={1.35}>{fg}</Layer>}
	</>
);

export const Palm: React.FC<{x: number; y: number; s?: number; dark?: boolean}> = ({x, y, s = 1, dark}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`} opacity={dark ? 1 : 1}>
		{[-70, -40, -10, 20, 50, 80, -100, 110].map((a, i) => (
			<g key={i} transform={`rotate(${a})`}>
				<path d="M0,-200 Q30,-420 0,-640 Q-30,-420 0,-200Z" fill={dark ? '#1f3a2a' : '#3f7a4a'} stroke={INK} strokeWidth={6} />
				<line x1={0} y1={-200} x2={0} y2={-620} stroke={dark ? '#14281d' : '#2c5c36'} strokeWidth={4} />
			</g>
		))}
		<path d="M-110,0 L-90,-220 L90,-220 L110,0Z" fill={dark ? '#4a2416' : '#b5582e'} stroke={INK} strokeWidth={7} />
		<rect x={-100} y={-240} width={200} height={40} rx={6} fill={dark ? '#5a2c1a' : '#c96a3a'} stroke={INK} strokeWidth={6} />
	</g>
);

// ---------- STREET ----------
export const Shop: React.FC<{x: number; w: number; name: string; front: string; sign: string; awning?: [string, string]; window?: React.ReactNode; door?: boolean}> = ({x, w, name, front, sign, awning, window, door = true}) => (
	<g>
		<rect x={x} y={-1060} width={w} height={810} fill={front} stroke={INK} strokeWidth={7} />
		<rect x={x + 30} y={-1030} width={w - 60} height={130} fill={sign} stroke={INK} strokeWidth={6} />
		<rect x={x + 44} y={-1016} width={w - 88} height={102} fill="none" stroke="#e8b84a" strokeWidth={4} />
		<text x={x + w / 2} y={-937} textAnchor="middle" fontFamily={SIGN} fontSize={Math.min(76, (w - 120) / name.length * 1.7)} fill="#f0c45a" stroke="#6a4610" strokeWidth={2}>
			{name}
		</text>
		{/* window */}
		<rect x={x + 40} y={-860} width={w - (door ? 300 : 80)} height={480} fill="#ffe0a3" stroke={INK} strokeWidth={6} />
		<g clipPath={`url(#cl${x})`}>{window}</g>
		<clipPath id={`cl${x}`}>
			<rect x={x + 40} y={-860} width={w - (door ? 300 : 80)} height={480} />
		</clipPath>
		<path d={`M${x + 60},-400 L${x + 200},-850 L${x + 250},-850 L${x + 110},-400Z`} fill="rgba(255,255,255,0.2)" />
		<rect x={x + 30} y={-380} width={w - (door ? 280 : 60)} height={130} fill={front} stroke={INK} strokeWidth={6} />
		<rect x={x + 50} y={-360} width={w - (door ? 320 : 100)} height={90} fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth={5} />
		{door && (
			<g>
				<rect x={x + w - 230} y={-860} width={180} height={610} fill={front} stroke={INK} strokeWidth={7} />
				<rect x={x + w - 205} y={-830} width={130} height={330} fill="#ffe0a3" stroke={INK} strokeWidth={5} />
				<circle cx={x + w - 80} cy={-470} r={12} fill="#d6ab4b" stroke={INK} strokeWidth={4} />
			</g>
		)}
		{awning && (
			<g>
				<path d={`M${x - 10},-900 L${x + w + 10},-900 L${x + w + 50},-760 L${x - 50},-760Z`} fill={awning[0]} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
				{Array.from({length: Math.floor(w / 60)}, (_, i) => {
					const a = x - 10 + i * 60, b = x - 50 + i * ((w + 100) / Math.floor(w / 60));
					return <path key={i} d={`M${a},-900 L${a + 30},-900 L${b + (w + 100) / Math.floor(w / 60) / 2},-760 L${b},-760Z`} fill={awning[1]} />;
				})}
				<path d={`M${x - 50},-760 ${Array.from({length: Math.ceil((w + 100) / 50)}, (_, i) => `q25,36 50,0`).join(' ')}`} fill={awning[0]} stroke={INK} strokeWidth={6} />
			</g>
		)}
	</g>
);

export const Lamppost: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<path d="M-50,0 L-36,-80 L36,-80 L50,0Z" fill="#2f4a3c" stroke={INK} strokeWidth={7} />
		<rect x={-16} y={-1100} width={32} height={1040} fill="#2f4a3c" stroke={INK} strokeWidth={7} />
		<rect x={-26} y={-700} width={52} height={30} fill="#2f4a3c" stroke={INK} strokeWidth={6} />
		<path d="M-60,-1110 L60,-1110 L44,-1260 L-44,-1260Z" fill="#fff3c4" stroke={INK} strokeWidth={7} />
		<path d="M-70,-1260 L70,-1260 L0,-1320Z" fill="#2f4a3c" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
		<line x1={0} y1={-1110} x2={0} y2={-1260} stroke={INK} strokeWidth={5} />
		<path d="M-16,-1000 Q-120,-1020 -100,-1100" stroke="#2f4a3c" strokeWidth={14} fill="none" />
	</g>
);

export const Pigeon: React.FC<{x: number; y: number; fly?: number; flip?: number; f: number}> = ({x, y, fly = 0, flip = 1, f}) => {
	const up = fly > 0 ? fly * fly * 900 : 0;
	const flap = fly > 0 ? Math.sin(onTwos(f) * 1.4) * 40 : 0;
	return (
		<g transform={`translate(${x + fly * 500 * flip} ${y - up}) scale(${flip} 1)`}>
			<ellipse cx={0} cy={-22} rx={34} ry={22} fill="#8d93a6" stroke={INK} strokeWidth={5} />
			<path d={`M-10,-30 L-50,${-50 - flap} L-6,-14Z`} fill="#6f7488" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
			<circle cx={28} cy={-44} r={14} fill="#8d93a6" stroke={INK} strokeWidth={5} />
			<path d="M40,-44 l14,4 l-14,4Z" fill="#e8a33a" stroke={INK} strokeWidth={2} />
			<circle cx={31} cy={-47} r={3} fill={INK} />
			{fly === 0 && <path d="M-6,0 l0,8 M8,0 l0,8" stroke="#e8a33a" strokeWidth={5} />}
		</g>
	);
};

export const Street: React.FC<{f: number; pigeons?: number; children?: React.ReactNode; fgLamps?: number[]}> = ({f, pigeons = 0, children, fgLamps = [900, 2500]}) => (
	<>
		<Layer d={0.15}>
			<Defs />
			<rect x={-3000} y={-3600} width={7000} height={3200} fill="url(#morning)" />
			<circle cx={700} cy={-1700} r={160} fill="#fff6d4" opacity={0.85} />
			{[[-300, -1900], [900, -2100], [1800, -1800]].map(([x, y], i) => (
				<g key={i} fill="#fffaf0" opacity={0.85}>
					<ellipse cx={x + ((f * 0.4) % 400)} cy={y} rx={160} ry={50} />
					<ellipse cx={x + 90 + ((f * 0.4) % 400)} cy={y - 30} rx={110} ry={50} />
				</g>
			))}
		</Layer>
		<Layer d={0.45}>
			{Array.from({length: 12}, (_, i) => (
				<g key={i}>
					<rect x={-2000 + i * 520} y={-2200 + rnd(i) * 300} width={540} height={2000} fill="#c9b8a6" stroke="rgba(33,26,36,0.4)" strokeWidth={5} />
					<path d={`M${-2000 + i * 520},${-2200 + rnd(i) * 300} L${-1960 + i * 520},${-2330 + rnd(i) * 300} L${-1500 + i * 520},${-2330 + rnd(i) * 300} L${-1460 + i * 520},${-2200 + rnd(i) * 300}Z`} fill="#8592a6" />
					<rect x={-1800 + i * 520} y={-2400 + rnd(i) * 300} width={40} height={90} fill="#a5776a" />
				</g>
			))}
		</Layer>
		<Layer d={1}>
			{/* upper floors */}
			{[-1500, -300, 1000, 2300, 3600].map((x, i) => (
				<Facade key={x} x={x} y={-2900} w={1300} h={1840} c={i % 2 ? '#e8d3ad' : '#efdfc0'} seed={i + 2} />
			))}
			<Shop x={-1500} w={820} name="CHAPEAUX" front="#5a2a3a" sign="#2a1520" window={[0, 1, 2, 3].map((i) => (
				<g key={i} transform={`translate(${-1380 + i * 140} -560)`}>
					<rect x={-4} y={0} width={8} height={170} fill={INK} />
					<ellipse cx={0} cy={-10} rx={60} ry={14} fill={['#d9c27a', '#3a3a5a', '#7a2a2a', '#d9c27a'][i]} stroke={INK} strokeWidth={4} />
					<rect x={-36} y={-60} width={72} height={52} rx={10} fill={['#d9c27a', '#3a3a5a', '#7a2a2a', '#d9c27a'][i]} stroke={INK} strokeWidth={4} />
				</g>
			))} />
			<Shop x={-680} w={1300} name="CAFÉ DU COIN" front="#24483c" sign="#14261f" awning={['#b8343c', '#f3ece0']} window={
				<g>
					<rect x={-680} y={-860} width={1300} height={480} fill="#ffcf85" />
					<circle cx={-300} cy={-700} r={160} fill="#fff1c2" opacity={0.7} />
					{[-500, -250, 0].map((x, i) => (
						<g key={x} fill="#9c5d3a" opacity={0.6}>
							<circle cx={x} cy={-560} r={44} />
							<rect x={x - 50} y={-520} width={100} height={140} rx={30} />
						</g>
					))}
				</g>
			} />
			<Shop x={620} w={900} name="BOULANGERIE" front="#2f5a8a" sign="#1a3354" window={
				<g>
					{Array.from({length: 6}, (_, i) => (
						<Baguette key={i} x={720 + (i % 3) * 170} y={-700 + Math.floor(i / 3) * 140} r={-20 + (i % 2) * 40} s={0.6} />
					))}
					{[0, 1, 2].map((i) => <Croissant key={i} x={720 + i * 150} y={-420} s={0.8} />)}
				</g>
			} />
			<Shop x={1520} w={880} name="FLEURS" front="#6a8a3a" sign="#34481a" awning={['#3f7a4a', '#f3ece0']} window={
				<g>
					{Array.from({length: 14}, (_, i) => (
						<circle key={i} cx={1590 + (i % 7) * 75} cy={-700 + Math.floor(i / 7) * 170} r={30} fill={['#e2453f', '#f2c14e', '#e98bb5', '#fff'][i % 4]} stroke={INK} strokeWidth={4} />
					))}
				</g>
			} />
			<Shop x={2400} w={1000} name="LIBRAIRIE" front="#7a4a2a" sign="#3e2416" window={
				<g>
					{Array.from({length: 24}, (_, i) => (
						<rect key={i} x={2460 + (i % 12) * 48} y={-820 + Math.floor(i / 12) * 220} width={40} height={180} fill={['#7a2a2a', '#3a5a7a', '#c99a3a', '#3f7a4a'][i % 4]} stroke={INK} strokeWidth={3} />
					))}
				</g>
			} />
			{/* sidewalk */}
			<rect x={-3000} y={-252} width={8000} height={330} fill="#cfc6b8" stroke={INK} strokeWidth={6} />
			{Array.from({length: 60}, (_, i) => (
				<line key={i} x1={-3000 + i * 140} y1={-250} x2={-3040 + i * 140} y2={76} stroke="rgba(0,0,0,0.15)" strokeWidth={4} />
			))}
			<rect x={-3000} y={78} width={8000} height={40} fill="#a99f92" stroke={INK} strokeWidth={6} />
			<rect x={-3000} y={118} width={8000} height={1200} fill="#7a7068" />
			{Array.from({length: 7}, (_, r) =>
				Array.from({length: 70}, (_, c) => (
					<rect key={`${r}-${c}`} x={-3000 + c * 116 + (r % 2) * 58} y={140 + r * 70} width={100} height={56} rx={22} fill={rnd(r * 70 + c) > 0.5 ? '#8a8078' : '#837970'} stroke="rgba(33,26,36,0.4)" strokeWidth={4} />
				)),
			)}
			{/* outside cafe furniture */}
			<Table x={-460} y={-120} s={0.55} cloth="#f3ece0">
				<Cup x={-60} y={-10} s={0.9} />
			</Table>
			<Chair x={-640} y={-60} s={0.6} />
			{/* chalk A-frame */}
			<g transform="translate(-120 -40)">
				<path d="M-70,0 L-50,-300 L50,-300 L70,0" fill="#5a3322" stroke={INK} strokeWidth={6} />
				<rect x={-48} y={-280} width={96} height={230} fill="#26302c" />
				<text x={0} y={-220} textAnchor="middle" fontFamily='"Inter", sans-serif' fontWeight={700} fontSize={22} fill="#eee">
					CROISSANTS
				</text>
				<Croissant x={0} y={-130} s={0.6} />
			</g>
			{/* bicycle */}
			<g transform="translate(1900 -60)" fill="none" stroke={INK} strokeWidth={8}>
				<circle cx={-110} cy={-60} r={70} />
				<circle cx={110} cy={-60} r={70} />
				<path d="M-110,-60 L-20,-60 L40,-170 L-60,-170 Z M40,-170 L110,-60 M-60,-170 L-70,-200 M40,-170 L50,-220 L90,-220" stroke="#2f5a8a" strokeWidth={10} />
				<rect x={-110} y={-210} width={80} height={18} fill="#5a3322" />
			</g>
			{[1050, 1130, 1220].map((x, i) => (
				<Pigeon key={x} x={x} y={-20 + i * 20} f={f} fly={Math.max(0, pigeons - i * 0.08)} flip={i % 2 ? 1 : -1} />
			))}
			{children}
		</Layer>
		<Layer d={1.5}>
			{fgLamps.map((x) => (
				<Lamppost key={x} x={x} y={560} s={1.1} />
			))}
		</Layer>
	</>
);
