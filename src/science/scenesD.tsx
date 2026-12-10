import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Big, Chip, DISPLAY, Emoji, FONT, FactList, Heading, Panel, TipCard, W, appear, ease, pop, useScene} from './kit';

export const BioIntro: React.FC = () => {
	const {f, at} = useScene();
	const items = [
		{k: 'plants', e: '🌿', t: 'Plants'},
		{k: 'animals', e: '🐾', t: 'Animals'},
		{k: 'fungi', e: '🍄', t: 'Fungi'},
		{k: 'microorganisms', e: '🦠', t: 'Microorganisms'},
	];
	return (
		<AbsoluteFill>
			<Heading>Biodiversity</Heading>
			<div style={{position: 'absolute', left: 110, top: 250, ...appear(f, at('variety'))}}>
				<Big size={46}>= the <span style={{color: '#6ee7a1'}}>variety</span> of organisms on Earth</Big>
			</div>
			<div style={{position: 'absolute', left: 110, top: 380, display: 'flex', gap: 30}}>
				{items.map((it, i) => (
					<div key={i} style={{width: 400, height: 300, borderRadius: 30, background: 'rgba(255,255,255,0.08)', textAlign: 'center', paddingTop: 40, ...appear(f, at(it.k), 40)}}>
						<Emoji c={it.e} size={150} />
						<Big size={40} style={{marginTop: 16}}>{it.t}</Big>
					</div>
				))}
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 740, textAlign: 'center', ...appear(f, at('measured'))}}>
				<Big size={38} color="#6ee7a1">Measured 2 ways: species RICHNESS & species EVENNESS</Big>
			</div>
		</AbsoluteFill>
	);
};

const TREE_COLORS = ['#2f9e44', '#74c043', '#0f7a5a', '#a3d977', '#4a7a2a'];
const Tree: React.FC<{c: string; s?: number}> = ({c, s = 1}) => (
	<svg width={70 * s} height={90 * s} viewBox="0 0 70 90">
		<rect x={30} y={60} width={10} height={28} fill="#6b4a2a" />
		<circle cx={35} cy={38} r={30} fill={c} />
	</svg>
);

export const Richness: React.FC = () => {
	const {f, at} = useScene();
	const A = {trees: 5, birds: ['🐦', '🦜', '🦉'], bugs: ['🐞', '🦋']};
	const B = {trees: 3, birds: ['🐦', '🦜'], bugs: ['🐞']};
	const fa = at('forest');
	const fb = at('b');
	const Forest: React.FC<{d: typeof A; label: string; a: number; count: number; win?: boolean}> = ({d, label, a, count, win}) => (
		<div style={{width: 800, height: 560, borderRadius: 30, background: 'rgba(255,255,255,0.07)', border: `4px solid ${win && f >= at('richer') ? '#6ee7a1' : 'rgba(255,255,255,0.15)'}`, padding: 30, ...appear(f, a, 40)}}>
			<div style={{display: 'flex', justifyContent: 'space-between'}}>
				<Big size={50}>Forest {label}</Big>
				<Big size={44} color="#6ee7a1">{count} species</Big>
			</div>
			<div style={{display: 'flex', gap: 8, marginTop: 30, alignItems: 'center'}}>
				{Array.from({length: d.trees}, (_, i) => (
					<Tree key={i} c={TREE_COLORS[i]} s={1.3} />
				))}
				<Big size={30} color="rgba(255,255,255,0.7)" style={{marginLeft: 12}}>{d.trees} tree</Big>
			</div>
			<div style={{display: 'flex', gap: 14, marginTop: 24, alignItems: 'center'}}>
				{d.birds.map((b, i) => (
					<Emoji key={i} c={b} size={76} />
				))}
				<Big size={30} color="rgba(255,255,255,0.7)" style={{marginLeft: 12}}>{d.birds.length} bird</Big>
			</div>
			<div style={{display: 'flex', gap: 14, marginTop: 24, alignItems: 'center'}}>
				{d.bugs.map((b, i) => (
					<Emoji key={i} c={b} size={76} />
				))}
				<Big size={30} color="rgba(255,255,255,0.7)" style={{marginLeft: 12}}>{d.bugs.length} insect</Big>
			</div>
		</div>
	);
	return (
		<AbsoluteFill>
			<Heading sub="How many KINDS, not how many individuals">Species richness</Heading>
			<div style={{position: 'absolute', left: 110, top: 330, display: 'flex', gap: 80}}>
				<Forest d={A} label="A" a={fa} count={10} win />
				<Forest d={B} label="B" a={fb} count={6} />
			</div>
			<div style={{position: 'absolute', left: 110, top: 240, ...appear(f, at('richer'))}} />
			<div style={{position: 'absolute', right: 120, top: 140, ...appear(f, at('richer'))}}>
				<Chip at={at('richer')} icon="🏆" text="Forest A is RICHER" size={40} active />
			</div>
		</AbsoluteFill>
	);
};

export const Evenness: React.FC = () => {
	const {f, at, after} = useScene();
	const fa = at('forest');
	const fb = after('forest', fa + 1);
	const Bars: React.FC<{v: number[]; a: number; label: string; win?: boolean}> = ({v, a, label, win}) => (
		<div style={{width: 800, height: 560, borderRadius: 30, background: 'rgba(255,255,255,0.07)', border: `4px solid ${win && f >= at('even') ? '#6ee7a1' : 'rgba(255,255,255,0.15)'}`, padding: 30, ...appear(f, a, 40)}}>
			<Big size={50}>Forest {label}</Big>
			<div style={{display: 'flex', alignItems: 'flex-end', gap: 40, height: 380, marginTop: 20, paddingLeft: 30}}>
				{v.map((x, i) => {
					const h = (x / 70) * 330 * ease(f, a + i * 4, a + i * 4 + 20);
					return (
						<div key={i} style={{textAlign: 'center'}}>
							<Big size={34}>{x}</Big>
							<div style={{width: 120, height: h, background: TREE_COLORS[i], borderRadius: '12px 12px 0 0'}} />
						</div>
					);
				})}
			</div>
			<Big size={26} color="rgba(255,255,255,0.7)">trees per species (4 species)</Big>
		</div>
	);
	return (
		<AbsoluteFill>
			<Heading sub="How EQUALLY individuals are spread among species">Species evenness</Heading>
			<div style={{position: 'absolute', left: 110, top: 330, display: 'flex', gap: 80}}>
				<Bars v={[25, 25, 25, 25]} a={fa} label="A" win />
				<Bars v={[70, 10, 10, 10]} a={fb} label="B" />
			</div>
			<div style={{position: 'absolute', right: 120, top: 140}}>
				<Chip at={at('same')} icon="⚖️" text="Same richness · A is MORE EVEN" size={36} active />
			</div>
		</AbsoluteFill>
	);
};

export const TipBio: React.FC = () => {
	const {f, at} = useScene();
	return (
		<>
			<TipCard
				rows={[
					{at: at('richness'), a: 'Richness', b: 'counts KINDS'},
					{at: at('evenness'), a: 'Evenness', b: 'checks BALANCE'},
					{at: at('high'), a: 'High biodiversity', b: '→ survives bad conditions'},
				]}
			/>
		</>
	);
};

export const Extinction: React.FC = () => {
	const {f, at} = useScene();
	const last = at('last');
	const fade = ease(f, last + 10, last + 40);
	return (
		<AbsoluteFill>
			<Heading>Extinction</Heading>
			<div style={{position: 'absolute', left: 140, top: 300, display: 'flex', gap: 30, alignItems: 'flex-end'}}>
				{[0, 1, 2, 3, 4].map((i) => (
					<Emoji key={i} c="🦤" size={i === 4 ? 200 : 120} style={{opacity: i === 4 ? 1 - fade : 0.15}} />
				))}
			</div>
			<div style={{position: 'absolute', left: 140, top: 560, width: 900, ...appear(f, last)}}>
				<Big size={44}>Extinct = the <span style={{color: '#ff6b6b'}}>last individual</span> dies</Big>
			</div>
			<FactList
				x={1120}
				y={260}
				w={720}
				size={32}
				items={[
					{at: at('natural'), text: 'Extinction is a natural process', icon: '🌿'},
					{at: at('2'), text: 'Living things today ≈ 2–4% of all that ever lived', icon: '📊'},
					{at: at('10'), text: 'Most species last up to ~10 million years', icon: '⏳'},
				]}
			/>
		</AbsoluteFill>
	);
};

const TYPES = [
	{k: 'global', t: 'GLOBAL EXTINCTION', e: '🌍', d: 'Gone from Earth. No individuals anywhere.', ex: 'Example: the dodo 🦤', c: '#ff6b6b'},
	{k: 'wild', t: 'EXTINCT IN THE WILD', e: '🏛️', d: 'Gone from its natural habitat; survives in zoos or breeding centers.', ex: 'Also called “functionally extinct” (your lesson)', c: '#c78bff'},
	{k: 'local', t: 'LOCAL EXTINCTION', e: '📍', d: 'Gone from one area, still wild elsewhere.', ex: 'a.k.a. extirpation · Visayan warty pig 🐗', c: '#ffd23f'},
	{k: 'ecological', t: 'ECOLOGICAL EXTINCTION', e: '📉', d: 'Some alive, but too few to do their role in the ecosystem.', ex: '', c: '#4fe0cf'},
];

// Lines: 49 (intro), 50 global, 51 wild, 52 local, 53 ecological
export const ExtinctionTypes: React.FC = () => {
	const {f, lineStart} = useScene();
	const starts = [lineStart(1), lineStart(2), lineStart(3), lineStart(4)];
	let act = -1;
	starts.forEach((s, i) => f >= s - 3 && (act = i));
	return (
		<AbsoluteFill>
			<Heading>4 types of extinction</Heading>
			<div style={{position: 'absolute', left: 90, top: 270, display: 'flex', gap: 24}}>
				{TYPES.map((t, i) => {
					const on = act === i;
					const done = act > i;
					return (
						<div
							key={i}
							style={{
								width: 420,
								height: 600,
								borderRadius: 30,
								background: on ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.06)',
								border: `4px solid ${on ? t.c : 'rgba(255,255,255,0.12)'}`,
								padding: 28,
								transform: `translateY(${on ? -16 : 0}px)`,
								boxShadow: on ? `0 20px 60px ${t.c}44` : 'none',
								...appear(f, 6 + i * 5, 40),
							}}
						>
							<Emoji c={t.e} size={96} />
							<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 40, color: t.c, marginTop: 16, lineHeight: 1.05}}>{t.t}</div>
							<div style={{opacity: on || done ? 1 : 0.0}}>
								<Big size={30} style={{marginTop: 18}}>{t.d}</Big>
								{t.ex ? <Big size={26} color="rgba(255,255,255,0.8)" style={{marginTop: 16}}>{t.ex}</Big> : null}
							</div>
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};

export const LocalDetail: React.FC = () => null;

export const TellApart: React.FC = () => {
	const {f, at} = useScene();
	const q = [
		{k: 'none', q: 'None alive anywhere?', a: 'global', t: 'GLOBAL', c: '#ff6b6b'},
		{k: 'captivity', q: 'Only in captivity?', a: 'extinct', t: 'EXTINCT IN THE WILD', c: '#c78bff'},
		{k: 'gone', q: 'Gone from one place, wild elsewhere?', a: 'local', t: 'LOCAL', c: '#ffd23f'},
		{k: 'around', q: 'Still around, but too few to matter?', a: 'ecological', t: 'ECOLOGICAL', c: '#4fe0cf'},
	];
	return (
		<AbsoluteFill>
			<Heading>How to tell them apart</Heading>
			<div style={{position: 'absolute', left: 110, top: 270, display: 'flex', flexDirection: 'column', gap: 22}}>
				{q.map((r, i) => {
					const qa = at(r.k);
					const aa = at(r.a, r.a === 'extinct' ? 0 : 0);
					return (
						<div key={i} style={{display: 'flex', alignItems: 'center', gap: 30, ...appear(f, qa, 20)}}>
							<div style={{width: 820, padding: '22px 30px', borderRadius: 20, background: 'rgba(255,255,255,0.09)'}}>
								<Big size={38}>❓ {r.q}</Big>
							</div>
							<div style={{fontSize: 50, color: '#fff', ...appear(f, aa)}}>➜</div>
							<div style={{padding: '20px 30px', borderRadius: 20, background: r.c, ...appear(f, aa, 10)}}>
								<Big size={38} color="#111">{r.t}</Big>
							</div>
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};

export const Causes: React.FC = () => {
	const {f, at} = useScene();
	const c = [
		{k: 'habitat', e: '🪓', t: 'Habitat destruction', d: 'e.g. deforestation: no homes, food, breeding places'},
		{k: 'overhunting', e: '🎣', t: 'Overhunting & overfishing', d: 'Taken faster than they reproduce'},
		{k: 'pollution', e: '🏭', t: 'Pollution', d: 'e.g. water pollution threatens fish'},
		{k: 'climate', e: '🌡️', t: 'Climate change', d: 'e.g. warmer oceans threaten coral reefs'},
		{k: 'disease', e: '🦠', t: 'Disease', d: 'Spreads through a population'},
	];
	return (
		<AbsoluteFill>
			<Heading>5 causes of extinction</Heading>
			<div style={{position: 'absolute', left: 90, top: 290, display: 'flex', gap: 22}}>
				{c.map((x, i) => (
					<div key={i} style={{width: 330, height: 540, borderRadius: 28, background: 'rgba(255,255,255,0.08)', padding: 26, textAlign: 'center', ...appear(f, at(x.k), 40)}}>
						<Emoji c={x.e} size={120} />
						<Big size={36} style={{marginTop: 20}}>{x.t}</Big>
						<Big size={26} color="rgba(255,255,255,0.78)" style={{marginTop: 16}}>{x.d}</Big>
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};

export const Famous: React.FC = () => {
	const {f, at} = useScene();
	const a = [
		{k: 'dodo', e: '🦤', t: 'Dodo', d: 'Flightless bird · hunting & introduced animals'},
		{k: 'mammoth', e: '🦣', t: 'Woolly mammoth', d: 'Climate change & human hunting'},
		{k: 'thylacine', e: '🐺', t: 'Thylacine', d: '“Tasmanian tiger” · human persecution'},
		{k: 'passenger', e: '🕊️', t: 'Passenger pigeon', d: 'Commercial hunting & habitat loss'},
	];
	return (
		<AbsoluteFill>
			<Heading>Famous extinct animals</Heading>
			<div style={{position: 'absolute', left: 90, top: 280, display: 'flex', gap: 26}}>
				{a.map((x, i) => (
					<div key={i} style={{width: 420, height: 560, borderRadius: 30, background: 'rgba(255,255,255,0.08)', padding: 30, textAlign: 'center', ...appear(f, at(x.k), 40)}}>
						<div style={{filter: 'grayscale(0.6)'}}>
							<Emoji c={x.e} size={170} />
						</div>
						<Big size={44} style={{marginTop: 20}}>{x.t}</Big>
						<Big size={28} color="rgba(255,255,255,0.8)" style={{marginTop: 14}}>{x.d}</Big>
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};

export const Vulnerable: React.FC = () => {
	const {at} = useScene();
	return (
		<AbsoluteFill>
			<Heading sub="Depends on its traits & environment">What makes an animal vulnerable?</Heading>
			<FactList
				x={110}
				y={330}
				w={1200}
				size={44}
				gap={30}
				items={[
					{at: at('size'), text: 'Its size', icon: '📏'},
					{at: at('offspring'), text: 'How likely it is to produce offspring', icon: '🥚'},
					{at: at('commercial'), text: 'Commercial value → targeted by humans', icon: '💰'},
				]}
			/>
		</AbsoluteFill>
	);
};

const IUCN = [
	{code: 'VU', t: 'Vulnerable', c: '#f2d21b', d: 'High risk · at least 10%'},
	{code: 'EN', t: 'Endangered', c: '#fc7f3f', d: 'Very high risk · lesson: ≥20% in 10 yrs / 3 gens'},
	{code: 'CR', t: 'Critically endangered', c: '#d81e05', d: 'Extremely high risk · ≥50% in 10 yrs / 3 gens'},
	{code: 'EW', t: 'Extinct in the wild', c: '#542344', d: 'Only in captivity/cultivation'},
	{code: 'EX', t: 'Extinct', c: '#111', d: 'Last individual has died'},
];
// Lines 58 (intro) .. 64 (order)
export const IucnScale: React.FC = () => {
	const {f, at, lineStart} = useScene();
	// line order: 58 intro, 59 EX, 60 EW, 61 CR, 62 EN, 63 VU, 64 order
	const show: Record<string, number> = {EX: lineStart(1), EW: lineStart(2), CR: lineStart(3), EN: lineStart(4), VU: lineStart(5)};
	const order = lineStart(6);
	let act = '';
	(['EX', 'EW', 'CR', 'EN', 'VU'] as const).forEach((k) => f >= show[k] - 3 && (act = k));
	if (f >= order) act = '';
	return (
		<AbsoluteFill>
			<Heading sub="International Union for Conservation of Nature and Natural Resources">The IUCN categories</Heading>
			<div style={{position: 'absolute', left: 1200, top: 120, width: 640, ...appear(f, at('five'))}}>
				<Big size={28} color="rgba(255,255,255,0.8)">Tracks biodiversity · your lesson: checks species every 5 years</Big>
			</div>
			<div style={{position: 'absolute', left: 90, top: 330, display: 'flex', gap: 16}}>
				{IUCN.map((x, i) => {
					const on = act === x.code;
					return (
						<div
							key={i}
							style={{
								width: 336,
								height: 440,
								borderRadius: 26,
								background: x.c,
								padding: 24,
								border: on ? '6px solid #fff' : '6px solid transparent',
								transform: `translateY(${on ? -20 : 0}px) scale(${on ? 1.04 : 1})`,
								boxShadow: on ? '0 20px 60px rgba(0,0,0,0.6)' : 'none',
								...appear(f, show[x.code] - 3, 40),
							}}
						>
							<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 96, color: x.code === 'VU' ? '#2a2200' : '#fff'}}>{x.code}</div>
							<Big size={34} color={x.code === 'VU' ? '#2a2200' : '#fff'}>{x.t}</Big>
							<Big size={26} color={x.code === 'VU' ? '#2a2200' : 'rgba(255,255,255,0.88)'} style={{marginTop: 16}}>{x.d}</Big>
						</div>
					);
				})}
			</div>
			<div style={{position: 'absolute', left: 90, top: 800, width: 1740, ...appear(f, order)}}>
				<svg width={1740} height={60}>
					<defs>
						<linearGradient id="riskG" x1="0" x2="1">
							<stop offset="0%" stopColor="#f2d21b" />
							<stop offset="50%" stopColor="#d81e05" />
							<stop offset="100%" stopColor="#111" />
						</linearGradient>
					</defs>
					<rect x={0} y={20} width={1700} height={18} rx={9} fill="url(#riskG)" />
					<polygon points="1700,6 1740,29 1700,52" fill="#fff" />
				</svg>
				<div style={{display: 'flex', justifyContent: 'space-between'}}>
					<Big size={30}>Least at risk</Big>
					<Big size={30}>Most at risk</Big>
				</div>
			</div>
		</AbsoluteFill>
	);
};

export const DeExtinction: React.FC = () => {
	const {f, at} = useScene();
	return (
		<AbsoluteFill>
			<Heading>De-extinction</Heading>
			<div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 60}}>
				<div style={{...appear(f, at('genetic'))}}>
					<Emoji c="🧬" size={200} />
					<Big size={36} style={{textAlign: 'center'}}>Genetic engineering</Big>
				</div>
				<div style={{...appear(f, at('cloning'))}}>
					<Emoji c="🧪" size={200} />
					<Big size={36} style={{textAlign: 'center'}}>Cloning</Big>
				</div>
				<div style={{fontSize: 100, color: '#6ee7a1', ...appear(f, at('bring'))}}>➜</div>
				<div style={{...appear(f, at('bring'))}}>
					<Emoji c="🦣" size={220} />
				</div>
			</div>
			<div style={{position: 'absolute', left: 0, right: 0, top: 740, textAlign: 'center', ...appear(f, at('create'))}}>
				<Big size={36}>Bring back an extinct species, or create one with many of its traits</Big>
			</div>
		</AbsoluteFill>
	);
};

export const HumanThreats: React.FC = () => {
	const {f, at} = useScene();
	const fr = at('fragmentation');
	const sp = ease(f, fr, fr + 30);
	return (
		<AbsoluteFill>
			<Heading sub="Human-caused = ANTHROPOGENIC">Threats: human causes</Heading>
			<div style={{position: 'absolute', left: 110, top: 290, display: 'flex', gap: 16, flexWrap: 'wrap', width: 1000}}>
				<Chip at={at('growing')} icon="👨‍👩‍👧‍👦" text="Growing population: food, shelter, clothes, transport" size={28} />
				<Chip at={at('hunting')} icon="🏹" text="Animals hunted or sold" size={28} />
			</div>
			<Panel x={110} y={470} w={1000} h={400} at={at('major')}>
				<div style={{padding: 30}}>
					<Big size={42} color="#6ee7a1">#1 threat: habitat destruction</Big>
					<div style={{display: 'flex', gap: 30, marginTop: 30}}>
						{[
							['🚜', 'Farms'],
							['🏗️', 'Buildings'],
							['🛣️', 'Roads'],
							['⛏️', 'Mining'],
							['🎣', 'Overfishing'],
						].map(([e, t], i) => (
							<div key={i} style={{textAlign: 'center', ...appear(f, at('major') + 10 + i * 6)}}>
								<Emoji c={e} size={100} />
								<Big size={28}>{t}</Big>
							</div>
						))}
					</div>
				</div>
			</Panel>
			<Panel x={1170} y={290} w={660} h={580} at={fr}>
				<div style={{padding: 30}}>
					<Big size={40} color="#6ee7a1">Habitat fragmentation</Big>
					<Big size={28} color="rgba(255,255,255,0.8)">One big habitat → small pieces</Big>
				</div>
				<svg width={660} height={400}>
					{[0, 1, 2, 3].map((i) => {
						const x = (i % 2) * 280 + 50 + (i % 2 ? 1 : -1) * 30 * sp;
						const y = Math.floor(i / 2) * 160 + 20 + (i > 1 ? 1 : -1) * 20 * sp;
						return <rect key={i} x={x} y={y} width={280 - 40 * sp} height={160 - 30 * sp} rx={20} fill="#2f9e44" />;
					})}
					<rect x={40} y={180 - 10} width={580 * sp} height={20} fill="#555" opacity={sp} />
				</svg>
			</Panel>
		</AbsoluteFill>
	);
};

export const MoreThreats: React.FC = () => {
	const {f, at} = useScene();
	const p = [
		{k: 'pollution', e: '🏭', t: 'Pollution', d: 'Pollutants contaminate water & air, seep into soil. Pesticides & fertilizers → phosphates & nitrates in water'},
		{k: 'acid', e: '🌧️', t: 'Acid rain', d: 'Gases from factories, vehicles & power plants + water in the air → damages trees, lakes too acidic for fish'},
		{k: 'illegal', e: '💥', t: 'Illegal fishing', d: 'Blast fishing (explosives) & cyanide fishing (poison) destroy coral reefs'},
		{k: 'invasive', e: '🐸', t: 'Invasive species', d: 'Brought where they don’t belong: compete for food & shelter, prey on natives, spread disease'},
	];
	return (
		<AbsoluteFill>
			<Heading>More human threats</Heading>
			<div style={{position: 'absolute', left: 90, top: 270, display: 'grid', gridTemplateColumns: '860px 860px', gap: 24}}>
				{p.map((x, i) => (
					<div key={i} style={{height: 300, borderRadius: 28, background: 'rgba(255,255,255,0.08)', padding: 26, display: 'flex', gap: 24, ...appear(f, at(x.k), 40)}}>
						<Emoji c={x.e} size={110} />
						<div>
							<Big size={40} color="#6ee7a1">{x.t}</Big>
							<Big size={28} style={{marginTop: 10}}>{x.d}</Big>
						</div>
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};

export const NaturalThreats: React.FC = () => {
	const {f, at} = useScene();
	const p = [
		{k: 'asteroid', e: '☄️', t: 'Asteroid impact', d: 'Heat, explosions, earthquakes, tsunamis; dust blocks sunlight → climate changes. ~66 million years ago: non-avian dinosaurs 🦖'},
		{k: 'climate', e: '🌋', t: 'Natural climate change', d: 'From volcanic eruptions & changes in solar energy: affects food, water & habitats'},
		{k: 'diseases', e: '🦇', t: 'Diseases', d: 'Viruses, bacteria, fungi, parasites. White-nose syndrome (fungal) killed millions of bats in North America'},
	];
	return (
		<AbsoluteFill>
			<Heading>Threats: natural causes</Heading>
			<div style={{position: 'absolute', left: 90, top: 280, display: 'flex', gap: 26}}>
				{p.map((x, i) => (
					<div key={i} style={{width: 565, height: 580, borderRadius: 30, background: 'rgba(255,255,255,0.08)', padding: 30, ...appear(f, at(x.k), 40)}}>
						<Emoji c={x.e} size={130} />
						<Big size={42} color="#6ee7a1" style={{marginTop: 20}}>{x.t}</Big>
						<Big size={30} style={{marginTop: 14}}>{x.d}</Big>
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};

export const Protect: React.FC = () => {
	const {f, at} = useScene();
	const hb = at('8.7*');
	const bar = ease(f, hb, hb + 30);
	return (
		<AbsoluteFill>
			<Heading>Protecting biodiversity</Heading>
			<Panel x={90} y={260} w={560} h={640} at={at('monitoring')}>
				<div style={{padding: 28}}>
					<Big size={40} color="#6ee7a1">1. Species monitoring</Big>
					<Big size={26} color="rgba(255,255,255,0.8)" style={{marginTop: 8}}>Record population size, health, behavior & location</Big>
					<div style={{display: 'flex', flexDirection: 'column', gap: 14, marginTop: 20}}>
						<Chip at={at('camera')} icon="📷" text="Camera traps" size={30} />
						<Chip at={at('gps')} icon="📡" text="GPS animal tracking" size={30} />
						<Chip at={at('counts')} icon="🔢" text="Population counts" size={30} />
						<Chip at={at('bird')} icon="🐦" text="Bird watching & recording" size={30} />
					</div>
				</div>
			</Panel>
			<Panel x={680} y={260} w={560} h={640} at={at('laws')}>
				<div style={{padding: 28}}>
					<Big size={40} color="#6ee7a1">2. Laws & treaties</Big>
					<div style={{marginTop: 20, ...appear(f, at('republic'))}}>
						<Emoji c="📜" size={80} />
						<Big size={32}>Republic Act 9147</Big>
						<Big size={26} color="rgba(255,255,255,0.8)">Wildlife Resources Conservation and Protection Act: no illegal trade, abuse, destruction</Big>
					</div>
					<div style={{marginTop: 24, ...appear(f, at('cites'))}}>
						<Emoji c="🌐" size={80} />
						<Big size={32}>CITES</Big>
						<Big size={26} color="rgba(255,255,255,0.8)">150+ countries incl. the Philippines: regulates trade in endangered species</Big>
					</div>
				</div>
			</Panel>
			<Panel x={1270} y={260} w={560} h={640} at={at('habitat')}>
				<div style={{padding: 28}}>
					<Big size={40} color="#6ee7a1">3. Habitat protection</Big>
					<div style={{marginTop: 40}}>
						<Big size={30}>Estimated species</Big>
						<div style={{height: 50, width: 500 * bar, background: '#6ee7a1', borderRadius: 10, marginTop: 8}} />
						<Big size={36} color="#6ee7a1">8.7 million</Big>
						<Big size={30} style={{marginTop: 20}}>Identified</Big>
						<div style={{height: 50, width: 69 * ease(f, at('1.2*'), at('1.2*') + 20), background: '#ffd23f', borderRadius: 10, marginTop: 8}} />
						<Big size={36} color="#ffd23f">1.2 million <span style={{fontSize: 26}}>(mostly insects 🐜)</span></Big>
					</div>
					<Big size={28} style={{marginTop: 30, ...appear(f, at('ecosystem'))}}>Protect the whole ecosystem → save the endangered species & all that depend on them</Big>
				</div>
			</Panel>
		</AbsoluteFill>
	);
};
