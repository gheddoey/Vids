import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Arrow, Big, Callout, Chip, DISPLAY, Emoji, FONT, FactList, H, Heading, Panel, W, appear, ease, lin, pop, useScene} from './kit';

export const SpaceTechIntro: React.FC = () => {
	const {f, at} = useScene();
	return (
		<AbsoluteFill>
			<Heading>New space technology</Heading>
			<div style={{position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center', gap: 200}}>
				<div style={{textAlign: 'center', ...appear(f, at('telescopes'))}}>
					<Emoji c="🔭" size={230} />
					<Big size={52}>Telescopes</Big>
				</div>
				<div style={{textAlign: 'center', ...appear(f, at('probes'))}}>
					<Emoji c="🛰️" size={230} />
					<Big size={52}>Space probes</Big>
				</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', ...appear(f, at('observe'))}}>
				<Big size={36} color="#c78bff">Observe distant objects · study places that are hard to study from Earth</Big>
			</div>
		</AbsoluteFill>
	);
};

const Hexes: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => {
	const cells: [number, number][] = [];
	const rows = [2, 3, 4, 3, 2];
	rows.forEach((n, r) => {
		for (let i = 0; i < n; i++) cells.push([(i - (n - 1) / 2) * s * 1.75, (r - 2) * s * 1.52]);
	});
	const hex = (cx: number, cy: number) =>
		Array.from({length: 6}, (_, k) => {
			const a = (Math.PI / 3) * k + Math.PI / 6;
			return `${cx + s * Math.cos(a)},${cy + s * Math.sin(a)}`;
		}).join(' ');
	return (
		<g>
			<polygon points={`${x - s * 6},${y + s * 5.5} ${x + s * 6},${y + s * 5.5} ${x + s * 4},${y + s * 7.5} ${x - s * 4},${y + s * 7.5}`} fill="#c8c0e8" opacity={0.6} />
			{cells.map(([dx, dy], i) => (
				<polygon key={i} points={hex(x + dx, y + dy)} fill="url(#goldG)" stroke="#7a5a10" strokeWidth={3} />
			))}
		</g>
	);
};

export const Webb: React.FC = () => {
	const {f, at} = useScene();
	const ir = at('infrared');
	const clear = ease(f, ir + 10, ir + 50);
	return (
		<AbsoluteFill>
			<Heading sub="Launched December 2021">James Webb Space Telescope</Heading>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id="goldG" x1="0" x2="1" y1="0" y2="1">
						<stop offset="0%" stopColor="#fff0a8" />
						<stop offset="50%" stopColor="#e7b53a" />
						<stop offset="100%" stopColor="#b9831a" />
					</linearGradient>
					<radialGradient id="cloudG">
						<stop offset="0%" stopColor="#8a5a7a" />
						<stop offset="100%" stopColor="#3a2040" stopOpacity={0} />
					</radialGradient>
				</defs>
				<g transform={`translate(0 ${Math.sin(f / 30) * 8})`}>
					<Hexes x={480} y={560} s={58} />
				</g>
				{/* Hidden stars behind a dust cloud */}
				{Array.from({length: 18}, (_, i) => (
					<circle key={i} cx={1250 + ((i * 97) % 520)} cy={420 + ((i * 61) % 360)} r={4 + (i % 3) * 3} fill="#ffe9c4" opacity={clear} />
				))}
				<circle cx={1500} cy={600} r={300} fill="url(#cloudG)" opacity={1 - 0.75 * clear} />
				<path d={`M800 560 L 1200 560`} stroke="#ff6b6b" strokeWidth={8} strokeDasharray="20 14" strokeDashoffset={-f * 3} opacity={ease(f, ir, ir + 10)} />
			</svg>
			<div style={{position: 'absolute', left: 840, top: 470, ...appear(f, ir)}}>
				<Big size={34} color="#ff8a8a">INFRARED</Big>
			</div>
			<div style={{position: 'absolute', left: 1150, top: 860, width: 700, textAlign: 'center', ...appear(f, at('through'))}}>
				<Big size={34}>Sees through dust & gas → reveals hidden objects</Big>
			</div>
		</AbsoluteFill>
	);
};

export const AdaptiveOptics: React.FC = () => {
	const {f, at} = useScene();
	const fx = at('fixes');
	const sharp = ease(f, fx, fx + 25);
	const jit = (k: number) => (1 - sharp) * 10 * Math.sin(f / 2 + k);
	return (
		<AbsoluteFill>
			<Heading>Adaptive optics</Heading>
			<Panel x={160} y={260} w={700} h={560} at={0} tint="rgba(0,0,0,0.5)">
				<svg width={700} height={460}>
					{[0, 1, 2, 3].map((k) => (
						<circle key={k} cx={350 + jit(k)} cy={230 + jit(k + 2)} r={40 + k * 18} fill="#ffe9c4" opacity={0.25} style={{filter: 'blur(14px)'}} />
					))}
				</svg>
				<Big size={36} style={{textAlign: 'center'}}>😵‍💫 Blurred by Earth’s atmosphere</Big>
			</Panel>
			<div style={{position: 'absolute', left: 900, top: 470, fontSize: 90, color: '#c78bff', ...appear(f, fx)}}>➜</div>
			<Panel x={1060} y={260} w={700} h={560} at={fx} tint="rgba(0,0,0,0.5)">
				<svg width={700} height={460}>
					<circle cx={350} cy={230} r={60 - 40 * sharp} fill="#ffe9c4" opacity={0.4} style={{filter: `blur(${12 * (1 - sharp)}px)`}} />
					<circle cx={350} cy={230} r={18} fill="#fff" />
					<path d="M350 170 L350 290 M290 230 L410 230" stroke="#fff" strokeWidth={3} opacity={sharp} />
				</svg>
				<Big size={36} style={{textAlign: 'center'}}>✨ Clearer images</Big>
			</Panel>
			<div style={{position: 'absolute', left: 0, right: 0, top: 860, textAlign: 'center', ...appear(f, at('ground-based'))}}>
				<Big size={34} color="#c78bff">Matters most for ground-based telescopes</Big>
			</div>
		</AbsoluteFill>
	);
};

export const BlackHole: React.FC = () => {
	const {f, at, after} = useScene();
	const here = at('form*');
	const steps = [
		{k: 'massive', t: 'Massive star burns its fuel', c: '#ffd23f', e: '⭐'},
		{k: 'red', t: 'Runs out → red giant', c: '#ff6b4a', e: '🔴'},
		{k: 'supernova', t: 'Supernova explosion', c: '#ffb3ff', e: '💥'},
		{k: 'collapses', t: 'Core collapses', c: '#9a8aff', e: '⬇️'},
		{k: 'singularity', t: 'Singularity: tiny, ultra-dense point', c: '#ffffff', e: '•'},
		{k: 'horizon', t: 'Event horizon: nothing escapes', c: '#ffb020', e: '⭕'},
	];
	const eht = after('event horizon telescope', 0);
	const def = at('gravity');
	const ring = pop(f, eht);
	return (
		<AbsoluteFill>
			<Heading>Black holes</Heading>
			<div style={{position: 'absolute', left: 110, top: 240, ...appear(f, def)}}>
				<Big size={36}>Gravity so strong that <span style={{color: '#c78bff'}}>no light escapes</span></Big>
			</div>
			<div style={{position: 'absolute', left: 110, top: 330, display: 'grid', gridTemplateColumns: 'repeat(3, 360px)', gap: 22, opacity: 1 - 0.6 * ring}}>
				{steps.map((s, i) => {
					const a = s.k === 'horizon' ? at('horizon') : at(s.k);
					return (
						<div key={i} style={{height: 220, borderRadius: 24, background: 'rgba(255,255,255,0.08)', border: `3px solid ${s.c}55`, padding: 20, ...appear(f, a < here ? here : a, 30)}}>
							<div style={{display: 'flex', alignItems: 'center', gap: 14}}>
								<div style={{width: 52, height: 52, borderRadius: 26, background: s.c, color: '#111', fontFamily: FONT, fontWeight: 900, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
								<Emoji c={s.e} size={56} />
							</div>
							<Big size={32} style={{marginTop: 16}}>{s.t}</Big>
						</div>
					);
				})}
			</div>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<radialGradient id="bhG">
						<stop offset="45%" stopColor="#000" />
						<stop offset="55%" stopColor="#ffb020" />
						<stop offset="75%" stopColor="#ff6b1a" stopOpacity={0.7} />
						<stop offset="100%" stopColor="#ff6b1a" stopOpacity={0} />
					</radialGradient>
				</defs>
				<g transform={`translate(1520 560) scale(${0.6 + 0.4 * ring}) rotate(${f})`} opacity={Math.max(ring, ease(f, at('horizon'), at('horizon') + 15) * 0.8)}>
					<circle r={230} fill="url(#bhG)" />
				</g>
			</svg>
			<div style={{position: 'absolute', left: 1240, top: 830, width: 560, textAlign: 'center', ...appear(f, eht)}}>
				<Big size={32}>📸 First image: the Event Horizon Telescope</Big>
			</div>
		</AbsoluteFill>
	);
};

export const EarlyUniverse: React.FC = () => {
	const {f, at} = useScene();
	const t = lin(f, at('far'), at('far') + 90);
	return (
		<AbsoluteFill>
			<Heading>Looking back in time</Heading>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<g transform="translate(1600 520)">
					{Array.from({length: 40}, (_, i) => {
						const a = i * 0.5;
						const r = i * 4;
						return <circle key={i} cx={r * Math.cos(a + f / 40)} cy={r * 0.5 * Math.sin(a + f / 40)} r={4} fill="#ffd9ff" opacity={0.8} />;
					})}
				</g>
				<path d={`M1520 520 ${Array.from({length: 60}, (_, i) => `L ${1520 - i * 20} ${520 + 18 * Math.sin(i / 1.5 - f / 4)}`).join(' ')}`} fill="none" stroke="#ffd9ff" strokeWidth={4} strokeDasharray={`${1200 * t} 2000`} />
				<g transform="translate(300 520)">
					<polygon points="-40,-60 40,-60 60,0 40,60 -40,60 -60,0" fill="#e7b53a" stroke="#7a5a10" strokeWidth={4} />
				</g>
			</svg>
			<div style={{position: 'absolute', left: 1400, top: 640, ...appear(f, at('far'))}}>
				<Big size={30}>Very distant galaxy</Big>
			</div>
			<div style={{position: 'absolute', left: 700, top: 360, ...appear(f, at('billions'))}}>
				<Big size={40} color="#c78bff">Light traveled for billions of years</Big>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', ...appear(f, at('first'))}}>
				<Big size={40}>🌟 How the first stars & galaxies formed</Big>
			</div>
		</AbsoluteFill>
	);
};

export const Probes: React.FC = () => {
	const {f, at} = useScene();
	const nh = at('new');
	const x = Math.max(1560, Math.min(1840, lin(f, nh, nh + 240, 1840, 1560)));
	return (
		<AbsoluteFill>
			<Heading>Space probes</Heading>
			<FactList
				x={110}
				y={240}
				w={760}
				size={32}
				items={[
					{at: at('unpiloted'), text: 'Unpiloted devices', icon: '🤖'},
					{at: at('planets'), text: 'Explore planets, moons & comets', icon: '🪐'},
					{at: at('detailed'), text: 'Send back detailed photos & data', icon: '📷'},
				]}
			/>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<g opacity={ease(f, nh, nh + 10)}>
					<circle cx={1300} cy={640} r={200} fill="#d8b48c" />
					<path d="M1240 660 q60 -80 120 0 q-60 90 -120 0z" fill="#f4e2c8" />
					<g transform={`translate(${x} 380)`}>
						<line x1={20} y1={0} x2={90} y2={30} stroke="#bbb" strokeWidth={5} />
						<rect x={-30} y={-20} width={60} height={40} rx={4} fill="#e9c46a" />
						<rect x={-22} y={-12} width={44} height={24} fill="#c9a44a" />
						<path d="M-70 -60 a 50 50 0 0 0 100 0 z" fill="#f2f2f6" transform="rotate(-20)" />
						<line x1={0} y1={-20} x2={-12} y2={-52} stroke="#f2f2f6" strokeWidth={4} />
					</g>
				</g>
			</svg>
			<div style={{position: 'absolute', left: 960, top: 880, width: 840, textAlign: 'center', ...appear(f, nh)}}>
				<Big size={34}>🛰️ New Horizons passed Pluto in <span style={{color: '#c78bff'}}>2015</span>: first detailed photos</Big>
			</div>
		</AbsoluteFill>
	);
};

export const InSitu: React.FC = () => {
	const {f, at} = useScene();
	const rv = at('curiosity');
	const x = lin(f, rv, rv + 260, 1300, 900);
	return (
		<AbsoluteFill style={{background: `linear-gradient(transparent 60%, rgba(150,60,30,${0.6 * ease(f, rv, rv + 15)}) 60%)`}}>
			<Heading>In-situ analysis</Heading>
			<div style={{position: 'absolute', left: 110, top: 260, width: 800, ...appear(f, at('measuring'))}}>
				<Big size={40}>Measuring the object <span style={{color: '#c78bff'}}>directly</span>, right where it is</Big>
			</div>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}} opacity={ease(f, rv, rv + 10)}>
				<g transform={`translate(${x} 560)`}>
					<rect x={-120} y={-60} width={240} height={70} rx={10} fill="#e9e4da" stroke="#555" strokeWidth={4} />
					<rect x={40} y={-150} width={20} height={90} fill="#ccc" />
					<rect x={20} y={-180} width={70} height={40} rx={6} fill="#ddd" stroke="#555" strokeWidth={4} />
					{[-90, -10, 70].map((wx, i) => (
						<circle key={i} cx={wx} cy={30} r={30} fill="#333" stroke="#888" strokeWidth={6} />
					))}
				</g>
			</svg>
			<FactList
				x={1150}
				y={240}
				w={680}
				size={32}
				items={[
					{at: rv, text: 'Mars Curiosity rover', icon: '🔴'},
					{at: at('2012'), text: 'Exploring since 2012', icon: '📅'},
					{at: at('geology'), text: 'Studies Mars’s geology & climate', icon: '🪨'},
				]}
			/>
		</AbsoluteFill>
	);
};

export const Exoplanets: React.FC = () => {
	const {f, at} = useScene();
	const tr = at('transit');
	const rv = at('radial');
	const di = at('direct');
	const ph = (f % 120) / 120;
	const px = 60 + ph * 420;
	const dip = Math.abs(px - 270) < 40 ? 1 : 0;
	return (
		<AbsoluteFill>
			<Heading sub="Planets orbiting other stars · thousands found">Exoplanets</Heading>
			<Panel x={110} y={330} w={540} h={520} at={tr}>
				<svg width={540} height={330}>
					<circle cx={270} cy={130} r={70} fill="#ffd23f" />
					<circle cx={px} cy={130} r={18} fill="#1a1a2a" />
					<polyline
						points={Array.from({length: 60}, (_, i) => {
							const xx = 30 + i * 8;
							const d = Math.abs(xx - 270) < 40 ? 30 : 0;
							return `${xx},${260 + d}`;
						}).join(' ')}
						fill="none"
						stroke="#7cc4ff"
						strokeWidth={5}
					/>
					<circle cx={30 + ph * 470} cy={260 + (dip ? 30 : 0)} r={8} fill="#fff" />
				</svg>
				<div style={{padding: '0 24px'}}>
					<Big size={34} color="#c78bff">Transit photometry</Big>
					<Big size={26}>Star dims when a planet passes in front</Big>
				</div>
			</Panel>
			<Panel x={690} y={330} w={540} h={520} at={rv}>
				<svg width={540} height={330}>
					<circle cx={270 + 20 * Math.cos(f / 10)} cy={150} r={60} fill={Math.cos(f / 10) > 0 ? '#ffb38a' : '#9ec8ff'} />
					<circle cx={270 - 180 * Math.cos(f / 10)} cy={150 - 40 * Math.sin(f / 10)} r={16} fill="#6ee7a1" />
				</svg>
				<div style={{padding: '0 24px'}}>
					<Big size={34} color="#c78bff">Radial velocity</Big>
					<Big size={26}>The planet makes its star wobble</Big>
				</div>
			</Panel>
			<Panel x={1270} y={330} w={540} h={520} at={di}>
				<svg width={540} height={330}>
					<circle cx={270} cy={150} r={90} fill="#000" stroke="#555" strokeWidth={4} />
					<circle cx={420} cy={90} r={12} fill="#6ee7a1" />
					<rect x={380} y={50} width={80} height={80} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="8 6" />
				</svg>
				<div style={{padding: '0 24px'}}>
					<Big size={34} color="#c78bff">Direct imaging</Big>
					<Big size={26}>Take a picture of the planet</Big>
				</div>
			</Panel>
			<div style={{position: 'absolute', left: 0, right: 0, top: 880, display: 'flex', justifyContent: 'center', gap: 20}}>
				<Chip at={at('kepler')} icon="🔭" text="Kepler Space Telescope" size={30} />
				<Chip at={at('tess')} icon="🛰️" text="TESS: Transiting Exoplanet Survey Satellite" size={30} />
			</div>
		</AbsoluteFill>
	);
};

const Binoculars: React.FC = () => (
	<svg width={200} height={170} viewBox="0 0 200 170">
		<rect x={20} y={40} width={60} height={110} rx={20} fill="#333" stroke="#111" strokeWidth={5} />
		<rect x={120} y={40} width={60} height={110} rx={20} fill="#333" stroke="#111" strokeWidth={5} />
		<rect x={75} y={60} width={50} height={40} fill="#444" />
		<circle cx={50} cy={150} r={26} fill="#7cc4ff" stroke="#111" strokeWidth={5} />
		<circle cx={150} cy={150} r={26} fill="#7cc4ff" stroke="#111" strokeWidth={5} />
	</svg>
);

export const Optical: React.FC = () => {
	const {f, at} = useScene();
	const items = [
		{k: 'magnifying', e: '🔍', t: 'Magnifying glass', d: 'Enlarges objects'},
		{k: 'compound', e: '🔬', t: 'Compound microscope', d: 'Tiny specimens on a glass slide'},
		{k: 'binoculars', e: '', t: 'Binoculars', d: 'Distant objects'},
		{k: 'telescopes', e: '🔭', t: 'Telescope', d: 'Distant objects'},
	];
	return (
		<AbsoluteFill>
			<Heading>Optical devices</Heading>
			<div style={{position: 'absolute', left: 110, top: 260, display: 'flex', gap: 30}}>
				{items.map((it, i) => (
					<div key={i} style={{width: 400, height: 430, borderRadius: 30, background: 'rgba(255,255,255,0.08)', border: '2px solid rgba(255,255,255,0.15)', textAlign: 'center', paddingTop: 30, ...appear(f, at(it.k), 40)}}>
						<div style={{height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{it.e ? <Emoji c={it.e} size={170} /> : <Binoculars />}</div>
						<Big size={38} style={{marginTop: 20}}>{it.t}</Big>
						<Big size={28} color="rgba(255,255,255,0.75)" style={{marginTop: 10, padding: '0 20px'}}>{it.d}</Big>
					</div>
				))}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 740, textAlign: 'center', ...appear(f, at('pick'))}}>
				<Big size={34} color="#c78bff">Pick by size, distance & detail · they’ve improved science research</Big>
			</div>
		</AbsoluteFill>
	);
};
