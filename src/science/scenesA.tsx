import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Big, Callout, Chip, DISPLAY, Emoji, FONT, FactList, H, Heading, Panel, TipCard, W, appear, ease, lin, pop, useScene} from './kit';

// ===================== Intro =====================
export const Intro: React.FC = () => {
	const {f, at} = useScene();
	const tiles = [
		{k: 'outer', icon: '🌌', t: 'Outer space'},
		{k: "earth's", icon: '🌍', t: "Earth's layers"},
		{k: 'seismic', icon: '📈', t: 'Seismic waves'},
		{k: 'technology', icon: '🔭', t: 'Space tech'},
		{k: 'biodiversity', icon: '🦋', t: 'Biodiversity'},
		{k: 'ecosystems', icon: '🌴', t: 'PH ecosystems'},
	];
	const p = pop(f, 0, 12);
	return (
		<AbsoluteFill>
			<div style={{position: 'absolute', top: 130, width: W, textAlign: 'center', opacity: p, transform: `scale(${0.8 + 0.2 * p})`}}>
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 36, letterSpacing: 10, color: '#ffd23f'}}>SCIENCE 9</div>
				<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 120, color: '#fff', letterSpacing: -3, lineHeight: 1}}>Term Exam Review</div>
				<div style={{fontFamily: FONT, fontWeight: 700, fontSize: 40, color: 'rgba(255,255,255,0.75)', marginTop: 10}}>Six lessons. One video.</div>
			</div>
			<div style={{position: 'absolute', top: 480, left: 110, width: 1700, display: 'flex', flexWrap: 'wrap', gap: 28, justifyContent: 'center'}}>
				{tiles.map((t, i) => {
					const a = at(t.k);
					const q = pop(f, a, 11);
					return (
						<div key={i} style={{width: 520, height: 150, borderRadius: 28, background: 'rgba(255,255,255,0.09)', border: '2px solid rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', gap: 26, padding: '0 34px', ...appear(f, a, 40)}}>
							<Emoji c={t.icon} size={80} style={{transform: `rotate(${(1 - q) * 25}deg)`}} />
							<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 46, color: '#fff'}}>
								<span style={{color: '#ffd23f'}}>{i + 1}.</span> {t.t}
							</div>
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};

// ===================== Chapter 1: Outer space =====================
export const OuterSpace: React.FC = () => {
	const {f, at} = useScene();
	const atm = at('atmosphere');
	const glow = ease(f, atm, atm + 20);
	const res = [
		{k: 'comets', icon: '☄️', t: 'Comets'},
		{k: 'meteoroids', icon: '🪨', t: 'Meteoroids'},
		{k: 'asteroids', icon: '🌑', t: 'Asteroids'},
		{k: 'dwarf', icon: '🪐', t: 'Dwarf planets'},
	];
	const stuff = [
		{k: 'plasma', t: 'Hydrogen & helium plasma'},
		{k: 'dust', t: 'Dust'},
		{k: 'radiation', t: 'Radiation'},
		{k: 'magnetic', t: 'Magnetic fields'},
		{k: 'neutrinos', t: 'Neutrinos'},
		{k: 'cosmic', t: 'Cosmic rays'},
	];
	return (
		<AbsoluteFill>
			<Heading>Outer space</Heading>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<radialGradient id="earthG" cx="40%" cy="35%">
						<stop offset="0%" stopColor="#4fa3ff" />
						<stop offset="70%" stopColor="#1d5bc7" />
						<stop offset="100%" stopColor="#0d2f73" />
					</radialGradient>
				</defs>
				<circle cx={420} cy={1020} r={500} fill="#7cc4ff" opacity={0.12 + 0.25 * glow} />
				<circle cx={420} cy={1020} r={470} fill="#7cc4ff" opacity={0.12 + 0.2 * glow} />
				<circle cx={420} cy={1020} r={440} fill="url(#earthG)" />
				<path d="M150 760 q60 -60 140 -30 q60 30 120 -10 q50 -30 100 10 l-20 60 q-80 20 -140 -10 q-70 -20 -120 20z" fill="#3fbf6f" opacity={0.9} />
				<path d="M520 690 q70 -30 140 20 q30 40 -20 70 q-60 10 -100 -30z" fill="#3fbf6f" opacity={0.9} />
			</svg>
			<Callout x={600} y={360} px={560} py={560} at={atm} title="Earth's atmosphere" sub="Outer space = everything outside it" w={440} />
			<FactList
				x={1120}
				y={180}
				w={700}
				size={34}
				items={[
					{at: at('celestial'), text: 'Between celestial bodies', icon: '✨'},
					{at: at('vacuum'), text: 'Not empty: a nearly perfect vacuum', icon: '🫙'},
				]}
			/>
			<div style={{position: 'absolute', left: 1120, top: 440, width: 720, display: 'flex', flexWrap: 'wrap', gap: 14}}>
				{stuff.map((s, i) => (
					<Chip key={i} at={at(s.k)} text={s.t} size={28} />
				))}
			</div>
			<div style={{position: 'absolute', left: 620, top: 700, display: 'flex', gap: 22}}>
				{res.map((r, i) => (
					<Chip key={i} at={at(r.k)} icon={r.icon} text={r.t} size={34} active />
				))}
			</div>
		</AbsoluteFill>
	);
};

// ----- Comet drawing -----
export const Comet: React.FC<{cx?: number; cy?: number; nucleus?: number; coma?: number; ion?: number; dust?: number; sun?: number; zoom?: number}> = ({
	cx = 1000,
	cy = 560,
	nucleus = 1,
	coma = 0,
	ion = 0,
	dust = 0,
	sun = 0,
	zoom = 1,
}) => {
	const {f} = useScene();
	const wob = Math.sin(f / 9) * 4;
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
			<defs>
				<radialGradient id="sunG">
					<stop offset="0%" stopColor="#fff7c2" />
					<stop offset="45%" stopColor="#ffc93c" />
					<stop offset="100%" stopColor="#ff8a00" stopOpacity={0} />
				</radialGradient>
				<radialGradient id="comaG">
					<stop offset="0%" stopColor="#e9f6ff" stopOpacity={0.95} />
					<stop offset="40%" stopColor="#9fd6ff" stopOpacity={0.45} />
					<stop offset="100%" stopColor="#9fd6ff" stopOpacity={0} />
				</radialGradient>
				<linearGradient id="ionG" x1="0" x2="1">
					<stop offset="0%" stopColor="#7cc4ff" stopOpacity={0.95} />
					<stop offset="100%" stopColor="#3d7bff" stopOpacity={0} />
				</linearGradient>
				<linearGradient id="dustG" x1="0" x2="1">
					<stop offset="0%" stopColor="#fff1c4" stopOpacity={0.9} />
					<stop offset="100%" stopColor="#ffcf6b" stopOpacity={0} />
				</linearGradient>
			</defs>
			<g opacity={sun}>
				<circle cx={140} cy={cy} r={260} fill="url(#sunG)" />
				<circle cx={140} cy={cy} r={110} fill="#ffd54a" />
			</g>
			<g transform={`translate(${cx} ${cy}) scale(${zoom}) translate(${-cx} ${-cy})`}>
				{/* Dust tail: curved, follows the orbit */}
				<path
					d={`M${cx} ${cy} Q ${cx + 380 * dust} ${cy + 40 * dust} ${cx + 760 * dust} ${cy + 300 * dust} L ${cx + 700 * dust} ${cy + 360 * dust} Q ${cx + 330 * dust} ${cy + 110 * dust} ${cx} ${cy + 40}`}
					fill="url(#dustG)"
					opacity={dust}
				/>
				{/* Ion tail: straight, away from the Sun */}
				<polygon points={`${cx},${cy - 22} ${cx + 860 * ion},${cy - 70 * ion} ${cx + 860 * ion},${cy + 6 * ion} ${cx},${cy + 18}`} fill="url(#ionG)" opacity={ion} />
				{Array.from({length: 7}, (_, i) => (
					<line key={i} x1={cx + 40} y1={cy - 14 + i * 4} x2={cx + 820 * ion} y2={cy - 60 * ion + i * 9 * ion} stroke="#bfe3ff" strokeWidth={2} opacity={0.35 * ion} />
				))}
				<circle cx={cx} cy={cy} r={170 * coma + wob * coma} fill="url(#comaG)" opacity={coma} />
				<g opacity={nucleus}>
					<path
						d={`M${cx - 34} ${cy - 10} q8 -26 34 -28 q30 -2 38 22 q8 24 -10 40 q-26 16 -50 4 q-20 -12 -12 -38z`}
						fill="#5b5f6e"
						stroke="#2e3140"
						strokeWidth={3}
					/>
					<circle cx={cx - 8} cy={cy - 6} r={7} fill="#3f4352" />
					<circle cx={cx + 16} cy={cy + 12} r={5} fill="#3f4352" />
					<path d={`M${cx - 20} ${cy - 22} q14 -8 30 -4`} stroke="#dfe8ff" strokeWidth={4} fill="none" opacity={0.7} />
				</g>
			</g>
		</svg>
	);
};

export const CometIntro: React.FC = () => {
	const {f, at} = useScene();
	return (
		<AbsoluteFill>
			<Heading>Comets</Heading>
			<Comet cx={760} cy={640} coma={0.8} ion={0.8} dust={0.8} />
			<div style={{position: 'absolute', left: 110, top: 300, display: 'flex', gap: 16, flexWrap: 'wrap', width: 1700}}>
				<Chip at={at('icy')} icon="🧊" text="Icy body orbiting the Sun" size={30} />
				<Chip at={at('rock')} icon="🪨" text="Rock · dust · ice" size={30} />
				<Chip at={at('sizes')} icon="📏" text="All sizes & shapes" size={30} />
				<Chip at={at('oldest')} icon="⏳" text="Oldest material in the solar system" size={30} />
			</div>
			<Callout x={420} y={760} px={760} py={640} at={at('nucleus')} title="1. Nucleus" w={300} />
			<Callout x={700} y={430} px={800} py={570} at={at('coma')} title="2. Coma" w={260} />
			<Callout x={1380} y={760} px={1300} py={640} at={at('tail')} title="3. Tail" w={260} />
		</AbsoluteFill>
	);
};

export const Nucleus: React.FC = () => {
	const {f, at} = useScene();
	return (
		<AbsoluteFill>
			<Heading>Part 1: the nucleus</Heading>
			<Comet cx={620} cy={600} zoom={3.2} />
			<FactList
				x={1060}
				y={240}
				w={760}
				items={[
					{at: at('solid'), text: 'Solid, icy core', icon: '🧊'},
					{at: at('frozen'), text: 'Frozen gases, dust & rock', icon: '🪨'},
					{at: at('few'), text: 'Just a few kilometers wide', icon: '📏'},
					{at: at('far'), text: 'Far from the Sun, it’s the only part you can see', icon: '👀'},
				]}
			/>
		</AbsoluteFill>
	);
};

export const Coma: React.FC = () => {
	const {f, at} = useScene();
	const sun = ease(f, 0, 15);
	const c = ease(f, at('coma'), at('coma') + 30);
	const sub = at('sublimation');
	return (
		<AbsoluteFill>
			<Heading x={520}>Part 2: the coma</Heading>
			<Comet cx={1000} cy={620} sun={sun} coma={c} zoom={1.6} />
			<Panel x={1260} y={110} w={600} h={250} at={at('gas')}>
				<div style={{padding: 26, fontFamily: FONT}}>
					<div style={{display: 'flex', alignItems: 'center', gap: 16, fontWeight: 900, fontSize: 40, color: '#fff'}}>
						<Emoji c="🧊" size={56} /> ICE <span style={{color: '#7cc4ff'}}>→</span> <Emoji c="💨" size={56} /> GAS
					</div>
					<div style={{fontWeight: 700, fontSize: 30, color: 'rgba(255,255,255,0.8)', marginTop: 10}}>
						No liquid in between! <span style={{textDecoration: 'line-through', opacity: 0.7}}>💧 melting</span>
					</div>
					<div style={{fontWeight: 900, fontSize: 40, color: '#ffd23f', marginTop: 12, ...appear(f, sub)}}>= Sublimation</div>
				</div>
			</Panel>
			<Callout x={1200} y={760} px={1120} py={680} at={at('hair')} title="Coma = 'hair' (Greek)" sub="A fuzzy cloud of gas & dust around the nucleus" w={560} />
			<Callout x={420} y={820} px={900} py={760} at={at('hundred')} title="Several 100,000 km across" w={460} align="right" />
		</AbsoluteFill>
	);
};

export const Tails: React.FC = () => {
	const {f, at, after} = useScene();
	const ionA = at('ion');
	const dustA = after('dust', ionA);
	const ion = ease(f, ionA, ionA + 25);
	const dust = ease(f, dustA, dustA + 25);
	return (
		<AbsoluteFill>
			<Heading x={520}>Part 3: two tails</Heading>
			<Comet cx={700} cy={560} sun={1} coma={0.9} ion={ion} dust={dust} />
			<Callout x={1280} y={300} px={1300} py={500} at={ionA} title="ION TAIL" sub="Bluish · straight · charged gas (ions)" color="#7cc4ff" w={540} />
			<Callout x={1180} y={830} px={1250} py={760} at={dustA} title="DUST TAIL" sub="Whitish/yellowish · curved · tiny dust" color="#ffd27a" w={560} />
			<div style={{position: 'absolute', left: 420, top: 330, ...appear(f, at('away'))}}>
				<Big size={32} color="#fff">☀️ ➜ Both point AWAY from the Sun</Big>
			</div>
			<div style={{position: 'absolute', left: 420, top: 380, ...appear(f, at('curves'))}}>
				<Big size={30} color="#ffd27a">Dust tail curves along the comet’s path</Big>
			</div>
		</AbsoluteFill>
	);
};

export const TipTails: React.FC = () => {
	const {at} = useScene();
	return (
		<TipCard
			rows={[
				{at: at('blue'), a: 'Blue & straight', b: '→ ION tail'},
				{at: at('curved'), a: 'Curved & yellowish', b: '→ DUST tail'},
			]}
		/>
	);
};

// ===================== Chapter 2: space rocks =====================
const STAGES = [
	{name: 'METEOROID', where: 'In space', color: '#9fb4ff'},
	{name: 'METEOR', where: 'In the sky', color: '#ffb36b'},
	{name: 'METEORITE', where: 'On the ground', color: '#c7a27a'},
];

const StagePanel: React.FC<{i: number; x: number; on: number; active: boolean; notes: {at: number; t: string}[]; showWhere: number}> = ({i, x, on, active, notes, showWhere}) => {
	const {f} = useScene();
	const s = STAGES[i];
	const y = 230;
	const w = 540;
	const h = 470;
	const drift = Math.sin(f / 20) * 6;
	const streak = (f % 60) / 60;
	return (
		<div style={{position: 'absolute', left: x, top: y, width: w, ...appear(f, on, 40)}}>
			<div
				style={{
					width: w,
					height: h,
					borderRadius: 30,
					overflow: 'hidden',
					border: `4px solid ${active ? s.color : 'rgba(255,255,255,0.15)'}`,
					boxShadow: active ? `0 0 40px ${s.color}66` : '0 20px 40px rgba(0,0,0,0.4)',
					position: 'relative',
					background: i === 0 ? 'linear-gradient(#05071a,#141a45)' : i === 1 ? 'linear-gradient(#0b1a4a,#2b5aa8 70%,#7fb0e6)' : 'linear-gradient(#8fc2ff,#cfe6ff 55%,#7a5a3a 55%,#5c4128)',
					transform: `scale(${active ? 1.03 : 1})`,
				}}
			>
				<svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
					{i === 0 ? (
						<>
							{Array.from({length: 30}, (_, k) => (
								<circle key={k} cx={(k * 97) % w} cy={(k * 53) % h} r={1.5} fill="#fff" opacity={0.6} />
							))}
							<g transform={`translate(${270 + drift * 3} ${230 + drift}) rotate(${f})`}>
								<path d="M-50 -20 q10 -40 50 -36 q46 4 50 40 q2 40 -40 52 q-50 8 -64 -24z" fill="#8a7f74" stroke="#4d453e" strokeWidth={4} />
								<circle cx={-10} cy={-6} r={9} fill="#6b625a" />
								<circle cx={22} cy={18} r={6} fill="#6b625a" />
							</g>
						</>
					) : i === 1 ? (
						<>
							<path d={`M0 ${h - 70} Q ${w / 2} ${h - 130} ${w} ${h - 70} L ${w} ${h} L 0 ${h}z`} fill="#1d3a22" />
							<line x1={60 + streak * 200} y1={60 + streak * 140} x2={240 + streak * 200} y2={180 + streak * 140} stroke="#fff4d0" strokeWidth={10} strokeLinecap="round" opacity={0.9} />
							<circle cx={240 + streak * 200} cy={180 + streak * 140} r={14} fill="#ffcf6b" />
							<circle cx={240 + streak * 200} cy={180 + streak * 140} r={34} fill="#ff9f40" opacity={0.35} />
						</>
					) : (
						<>
							<ellipse cx={270} cy={300} rx={150} ry={34} fill="#3f2c1a" />
							<path d="M200 300 q10 -50 70 -52 q60 0 70 50z" fill="#4a4440" stroke="#2a2623" strokeWidth={4} />
							<circle cx={250} cy={275} r={7} fill="#2f2b28" />
						</>
					)}
				</svg>
			</div>
			<div style={{textAlign: 'center', marginTop: 16}}>
				<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 54, color: active ? s.color : '#fff', letterSpacing: -1}}>{s.name}</div>
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 32, color: s.color, ...appear(f, showWhere)}}>{s.where.toUpperCase()}</div>
			</div>
			<div style={{position: 'absolute', left: 24, top: 24, right: 24, display: 'flex', flexDirection: 'column', gap: 10}}>
				{notes.map((n, k) => (
					<div key={k} style={{alignSelf: 'flex-start', background: 'rgba(0,0,0,0.6)', color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: 26, padding: '8px 14px', borderRadius: 12, ...appear(f, n.at, 14)}}>
						{n.t}
					</div>
				))}
			</div>
		</div>
	);
};

export const MeteorTrap: React.FC = () => {
	const {f, at} = useScene();
	const a = [at('meteoroid'), at('meteor'), at('meteorite')];
	let act = -1;
	a.forEach((v, i) => f >= v && (act = i));
	return (
		<AbsoluteFill>
			<Heading>Same rock, different stages</Heading>
			{STAGES.map((_, i) => (
				<StagePanel key={i} i={i} x={110 + i * 590} on={a[i]} active={act === i} notes={[]} showWhere={99999} />
			))}
		</AbsoluteFill>
	);
};

export const MeteorDetail: React.FC = () => {
	const {f, at, after} = useScene();
	const m1 = at('meteoroid');
	const m2 = at('meteor');
	const m3 = at('meteorite');
	let act = 0;
	if (f >= m2) act = 1;
	if (f >= m3) act = 2;
	return (
		<AbsoluteFill>
			<Heading>Meteoroid → meteor → meteorite</Heading>
			<StagePanel i={0} x={110} on={0} active={act === 0} showWhere={99999} notes={[{at: at('small'), t: 'Small rock or metal object'}, {at: at('asteroid'), t: 'From an asteroid or comet'}, {at: at('before'), t: 'Before entering the atmosphere'}]} />
			<StagePanel i={1} x={700} on={0} active={act === 1} showWhere={99999} notes={[{at: at('streak'), t: 'Streak of light'}, {at: at('heats'), t: 'It heats the air'}, {at: at('shooting'), t: '“Shooting star”, NOT a star'}]} />
			<StagePanel i={2} x={1290} on={0} active={act === 2} showWhere={99999} notes={[{at: at('survives'), t: 'Survives & lands'}, {at: after('collect', m3), t: 'Scientists collect & study it'}]} />
		</AbsoluteFill>
	);
};

export const MeteorWhere: React.FC = () => {
	const {f, at} = useScene();
	const w = [at('space'), at('sky'), at('ground')];
	let act = -1;
	w.forEach((v, i) => f >= v && (act = i));
	return (
		<AbsoluteFill>
			<Heading>Remember it like this</Heading>
			{STAGES.map((_, i) => (
				<StagePanel key={i} i={i} x={110 + i * 590} on={0} active={act === i} notes={[]} showWhere={w[i]} />
			))}
		</AbsoluteFill>
	);
};

export const Showers: React.FC = () => {
	const {f, at} = useScene();
	const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
	const sh: Record<number, {k: string; t: string}[]> = {
		0: [{k: 'quadrantids', t: 'Quadrantids'}],
		3: [{k: 'lyrids', t: 'Lyrids'}],
		4: [{k: 'eta', t: 'Eta Aquariids'}],
		7: [{k: 'perseids', t: 'Perseids'}],
		9: [{k: 'orionids', t: 'Orionids'}],
		10: [{k: 'leonids', t: 'Leonids'}],
		11: [
			{k: 'geminids', t: 'Geminids'},
			{k: 'ursids', t: 'Ursids'},
		],
	};
	return (
		<AbsoluteFill>
			<Heading>Meteor showers</Heading>
			<svg width={W} height={500} style={{position: 'absolute', left: 0, top: 80}}>
				{Array.from({length: 14}, (_, i) => {
					const t = ((f + i * 13) % 50) / 50;
					const x = 900 + (i % 7) * 110 + t * 260;
					const y = 40 + (i * 37) % 200 + t * 180;
					return <line key={i} x1={x - 90} y1={y - 60} x2={x} y2={y} stroke="#fff3c4" strokeWidth={4} strokeLinecap="round" opacity={(1 - t) * 0.9} />;
				})}
			</svg>
			<div style={{position: 'absolute', left: 110, top: 260, width: 820, ...appear(f, at('debris'))}}>
				<Big size={36}>Earth passes through debris left by a <span style={{color: '#ff9f68'}}>comet</span> (sometimes an asteroid) → lots of meteors in a short time</Big>
			</div>
			<div style={{position: 'absolute', left: 60, top: 560, display: 'flex', gap: 10}}>
				{months.map((m, i) => (
					<div key={i} style={{width: 140, height: 300, borderRadius: 18, background: 'rgba(255,255,255,0.07)', border: '2px solid rgba(255,255,255,0.14)', padding: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
						<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 28, color: 'rgba(255,255,255,0.7)'}}>{m}</div>
						{(sh[i] ?? []).map((s, k) => (
							<div key={k} style={{background: '#ff9f68', color: '#1a1020', borderRadius: 12, padding: '10px 6px', fontFamily: FONT, fontWeight: 900, fontSize: 21, textAlign: 'center', width: 124, ...appear(f, at(s.k), 30)}}>
								🌠
								<br />
								{s.t}
							</div>
						))}
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};

export const Asteroids: React.FC = () => {
	const {f, at} = useScene();
	const cx = 640;
	const cy = 590;
	const rot = f / 6;
	const belt = ease(f, at('belt'), at('belt') + 20);
	const near = ease(f, at('near-earth'), at('near-earth') + 20);
	const troj = ease(f, at('trojan'), at('trojan') + 20);
	const orb = [
		{r: 70, c: '#bbb', s: 6},
		{r: 110, c: '#e8c27a', s: 9},
		{r: 155, c: '#4fa3ff', s: 10, n: 'Earth'},
		{r: 205, c: '#e0603a', s: 8, n: 'Mars'},
		{r: 380, c: '#d9a066', s: 26, n: 'Jupiter'},
	];
	const jAng = (rot * 0.4 * Math.PI) / 180 + 1.2;
	return (
		<AbsoluteFill>
			<Heading>Asteroids</Heading>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<circle cx={cx} cy={cy} r={34} fill="#ffcf4a" />
				<circle cx={cx} cy={cy} r={60} fill="#ffcf4a" opacity={0.2} />
				{orb.map((o, i) => {
					const a = ((rot * (1.6 - i * 0.28)) * Math.PI) / 180 + i;
					const ang = o.n === 'Jupiter' ? jAng : a;
					return (
						<g key={i}>
							<circle cx={cx} cy={cy} r={o.r} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={2} />
							<circle cx={cx + o.r * Math.cos(ang)} cy={cy + o.r * Math.sin(ang)} r={o.s} fill={o.c} />
							{o.n ? (
								<text x={cx + o.r * Math.cos(ang) + o.s + 8} y={cy + o.r * Math.sin(ang) + 8} fill="#fff" fontFamily="Inter" fontWeight={800} fontSize={24}>
									{o.n}
								</text>
							) : null}
						</g>
					);
				})}
				{Array.from({length: 260}, (_, i) => {
					const a = (i / 260) * Math.PI * 2 + rot * 0.004;
					const r = 245 + ((i * 37) % 50);
					return <circle key={i} cx={cx + r * Math.cos(a)} cy={cy + r * Math.sin(a)} r={2.2 + (i % 3)} fill="#c9b8a4" opacity={0.25 + 0.75 * belt} />;
				})}
				{[-1, 1].map((sg) =>
					Array.from({length: 30}, (_, i) => {
						const a = jAng + sg * (Math.PI / 3) + ((i % 6) - 3) * 0.03;
						const r = 380 + ((i * 13) % 24) - 12;
						return <circle key={sg + '-' + i} cx={cx + r * Math.cos(a)} cy={cy + r * Math.sin(a)} r={3} fill="#9fe08a" opacity={troj} />;
					}),
				)}
				{Array.from({length: 8}, (_, i) => {
					const a = (rot * 1.1 * Math.PI) / 180 + i * 0.8;
					const r = 155 + ((i % 3) - 1) * 14;
					return <circle key={i} cx={cx + r * Math.cos(a)} cy={cy + r * Math.sin(a)} r={4} fill="#ff7b7b" opacity={near} />;
				})}
			</svg>
			<FactList
				x={1150}
				y={190}
				w={700}
				size={32}
				items={[
					{at: at('rocky'), text: 'Small rocky or metallic objects orbiting the Sun', icon: '🌑'},
					{at: at('leftovers'), text: 'Leftovers from 4.6 billion years ago', icon: '⏳'},
					{at: at('belt'), text: 'Most: asteroid belt, between Mars & Jupiter', icon: '💫'},
					{at: at('near-earth'), text: 'Near-Earth asteroids: near Earth’s orbit', icon: '🔴'},
					{at: at('trojan'), text: 'Trojans: share a planet’s orbit (Jupiter)', icon: '🟢'},
				]}
			/>
		</AbsoluteFill>
	);
};

export const Ceres: React.FC = () => {
	const {f, at} = useScene();
	const p = pop(f, 0);
	return (
		<AbsoluteFill>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<radialGradient id="ceresG" cx="38%" cy="35%">
						<stop offset="0%" stopColor="#c9c4bd" />
						<stop offset="75%" stopColor="#7d776f" />
						<stop offset="100%" stopColor="#4a4540" />
					</radialGradient>
				</defs>
				<g transform={`translate(520 560) scale(${p}) rotate(${f / 10})`}>
					<circle r={300} fill="url(#ceresG)" />
					{[[-90, -60, 40], [80, 40, 55], [20, -150, 28], [-140, 110, 34], [150, -90, 22]].map(([x, y, r], i) => (
						<circle key={i} cx={x} cy={y} r={r} fill="#6a645d" stroke="#5a544d" strokeWidth={5} />
					))}
					<circle cx={30} cy={-20} r={14} fill="#f2f0ea" />
				</g>
			</svg>
			<div style={{position: 'absolute', left: 1000, top: 170, ...appear(f, 0)}}>
				<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 130, color: '#fff', letterSpacing: -4}}>CERES</div>
			</div>
			<FactList
				x={1000}
				y={360}
				w={820}
				items={[
					{at: at('biggest'), text: 'Biggest object in the asteroid belt', icon: '🏆'},
					{at: at('1801'), text: 'Discovered 1801 by Giuseppe Piazzi', icon: '🔭', sub: 'Italian astronomer'},
					{at: at('dwarf'), text: 'A dwarf planet', icon: '🪐', sub: 'Nearly round ✓   Cleared its path ✗'},
				]}
			/>
		</AbsoluteFill>
	);
};

export const DwarfRules: React.FC = () => {
	const {f, at, after} = useScene();
	const pl = at('pluto');
	const rules = [
		{t: 'Orbits the Sun', k: 'orbit', mark: after('orbits', pl), ok: true},
		{t: 'Nearly round (own gravity)', k: 'round', mark: after('round', pl), ok: true},
		{t: 'Cleared its orbital neighborhood', k: 'clear', mark: after('shares', pl), ok: false},
	];
	const dw = [
		{k: 'pluto', n: 1, t: 'Pluto', c: '#d8b48c'},
		{k: 'eris', t: 'Eris', c: '#e6e6ea'},
		{k: 'haumea', t: 'Haumea', c: '#cfd6e0', egg: true},
		{k: 'makemake', t: 'Makemake', c: '#c98a6a'},
		{k: 'ceres', t: 'Ceres', c: '#9a948c'},
	];
	const dwStart = after('dwarf', pl);
	return (
		<AbsoluteFill>
			<Heading sub="IAU · 2006">What makes a planet?</Heading>
			<div style={{position: 'absolute', left: 110, top: 330, width: 1100}}>
				{rules.map((r, i) => (
					<div key={i} style={{display: 'flex', alignItems: 'center', gap: 26, height: 100, borderBottom: '2px solid rgba(255,255,255,0.12)', ...appear(f, at(r.k), 20)}}>
						<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 52, color: '#ff9f68', width: 60}}>{i + 1}</div>
						<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 44, color: '#fff', flex: 1}}>{r.t}</div>
						<div style={{fontSize: 70, fontFamily: FONT, fontWeight: 900, color: r.ok ? '#6ee7a1' : '#ff6b6b', transform: `scale(${pop(f, r.mark, 9)})`}}>{r.ok ? '✓' : '✗'}</div>
					</div>
				))}
			</div>
			<div style={{position: 'absolute', left: 1280, top: 300, textAlign: 'center', ...appear(f, pl)}}>
				<svg width={300} height={300}>
					<circle cx={150} cy={150} r={130} fill="#d8b48c" />
					<path d="M110 160 q40 -50 80 0 q-40 60 -80 0z" fill="#f4e2c8" />
				</svg>
				<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 60, color: '#fff'}}>Pluto</div>
				<div style={{fontFamily: FONT, fontWeight: 700, fontSize: 28, color: '#ff9f68', ...appear(f, at('kuiper'))}}>Shares its zone with the Kuiper Belt (beyond Neptune)</div>
			</div>
			<div style={{position: 'absolute', left: 110, top: 700, display: 'flex', gap: 40, alignItems: 'flex-end', ...appear(f, dwStart)}}>
				<div style={{fontFamily: FONT, fontWeight: 900, fontSize: 34, color: '#ff9f68', width: 220}}>Dwarf planets:</div>
				{dw.map((d, i) => {
					const a = i === 0 ? dwStart : at(d.k, d.k === 'ceres' ? 0 : 0);
					return (
						<div key={i} style={{textAlign: 'center', ...appear(f, a, 30)}}>
							<svg width={100} height={100}>
								{d.egg ? <ellipse cx={50} cy={50} rx={46} ry={26} fill={d.c} /> : <circle cx={50} cy={50} r={40} fill={d.c} />}
							</svg>
							<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 30, color: '#fff'}}>{d.t}</div>
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};
