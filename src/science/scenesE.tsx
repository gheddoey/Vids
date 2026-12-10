import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Big, Callout, Chip, DISPLAY, Emoji, FONT, FactList, H, Heading, Panel, T, W, appear, ease, pop, useScene} from './kit';

export const House: React.FC = () => {
	const {f, at} = useScene();
	const eco = at('ecosystems');
	const m = ease(f, eco, eco + 20);
	const rooms = [
		{a: ['🛋️', 'Living room'], b: ['🌴', 'Rainforest']},
		{a: ['🍳', 'Kitchen'], b: ['🌊', 'Estuary']},
		{a: ['🛏️', 'Bedroom'], b: ['🪸', 'Coral reef']},
		{a: ['🛁', 'Bathroom'], b: ['🌿', 'Mangrove']},
	];
	return (
		<AbsoluteFill>
			<Heading>Earth is like a house</Heading>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<polygon points="300,330 760,160 1220,330" fill={m > 0.5 ? '#2f9e44' : '#c0583a'} />
			</svg>
			<div style={{position: 'absolute', left: 300, top: 330, width: 920, display: 'grid', gridTemplateColumns: '460px 460px', ...appear(f, 0, 20)}}>
				{rooms.map((r, i) => {
					const show = m > 0.5 ? r.b : r.a;
					return (
						<div key={i} style={{height: 250, background: m > 0.5 ? 'rgba(79,224,207,0.15)' : 'rgba(255,255,255,0.1)', border: '4px solid rgba(255,255,255,0.3)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scaleX(${Math.abs(1 - 2 * m) * 0.9 + 0.1})`}}>
							<Emoji c={show[0]} size={100} />
							<Big size={36}>{show[1]}</Big>
						</div>
					);
				})}
			</div>
			<FactList
				x={1290}
				y={330}
				w={560}
				size={30}
				items={[
					{at: at('purpose'), text: 'Every room has its own purpose', icon: '🏠'},
					{at: eco, text: 'Earth’s rooms = ecosystems', icon: '🌏'},
					{at: at('climate'), text: 'Climate, land, water & topography decide what lives there', icon: '⛰️'},
					{at: at('different'), text: 'Different places support different kinds of life', icon: '🐾'},
				]}
			/>
		</AbsoluteFill>
	);
};

export const Biomes: React.FC = () => {
	const {f, at} = useScene();
	const b = [
		{k: 'rainforests', e: '🌴', t: 'Tropical rainforests'},
		{k: 'swamps', e: '🐊', t: 'Swamps'},
		{k: 'estuaries', e: '🏞️', t: 'Estuaries'},
		{k: 'mangrove', e: '🌿', t: 'Mangrove forests'},
		{k: 'coral', e: '🪸', t: 'Coral reefs'},
	];
	return (
		<AbsoluteFill>
			<Heading>Biome</Heading>
			<div style={{position: 'absolute', left: 110, top: 250, width: 1700, ...appear(f, at('large'))}}>
				<Big size={42}>A large area with specific environmental conditions & organisms</Big>
			</div>
			<div style={{position: 'absolute', left: 90, top: 400, display: 'flex', gap: 22}}>
				{b.map((x, i) => (
					<div key={i} style={{width: 330, height: 360, borderRadius: 30, background: 'rgba(255,255,255,0.08)', textAlign: 'center', paddingTop: 40, ...appear(f, at(x.k), 40)}}>
						<Emoji c={x.e} size={140} />
						<Big size={36} style={{marginTop: 20, padding: '0 10px'}}>{x.t}</Big>
					</div>
				))}
			</div>
		</AbsoluteFill>
	);
};

const Jungle: React.FC<{o?: number}> = ({o = 1}) => {
	const {f} = useScene();
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: o}}>
			<rect x={0} y={760} width={W} height={320} fill="#2a1d10" />
			{Array.from({length: 16}, (_, i) => {
				const x = 40 + i * 125;
				const h = 380 + ((i * 53) % 200);
				const sw = Math.sin(f / 40 + i) * 4;
				return (
					<g key={i}>
						<rect x={x - 12} y={760 - h * 0.6} width={24} height={h * 0.6} fill="#4a3018" />
						<ellipse cx={x + sw} cy={760 - h * 0.6} rx={110} ry={80} fill={i % 2 ? '#1f7a3a' : '#2f9e44'} />
						<ellipse cx={x + 40 + sw} cy={760 - h * 0.6 - 50} rx={80} ry={60} fill="#3fb456" opacity={0.85} />
					</g>
				);
			})}
		</svg>
	);
};

export const Rainforest: React.FC = () => {
	const {f, at} = useScene();
	const pl = at('vines');
	const an = at('monkeys');
	return (
		<AbsoluteFill>
			<Jungle o={0.35} />
			<Heading>Tropical rainforest</Heading>
			<div style={{position: 'absolute', left: 110, top: 270, display: 'flex', flexWrap: 'wrap', gap: 14, width: 1000}}>
				<Chip at={at('warm')} icon="🌡️" text="Warm & wet · abundant life" size={28} />
				<Chip at={at('rain')} icon="🌧️" text="Lots of rain" size={28} />
				<Chip at={at('high')} icon="🔥" text="High temperatures" size={28} />
				<Chip at={at('poor')} icon="🟫" text="POOR soil" size={28} active color="#ff9f68" />
				<Chip at={at('rich')} icon="🦋" text="Rich biodiversity" size={28} />
				<Chip at={at('sun')} icon="☀️" text="Plenty of sun near the equator" size={28} />
			</div>
			<Panel x={1160} y={250} w={660} h={190} at={at('25')}>
				<div style={{display: 'flex', justifyContent: 'space-around', padding: 26}}>
					<div style={{textAlign: 'center'}}>
						<Big size={30} color="rgba(255,255,255,0.75)">January</Big>
						<Big size={64} color="#4fe0cf">~25 °C</Big>
					</div>
					<div style={{textAlign: 'center', ...appear(f, at('28'))}}>
						<Big size={30} color="rgba(255,255,255,0.75)">May</Big>
						<Big size={64} color="#ffd23f">~28 °C</Big>
					</div>
				</div>
			</Panel>
			<Panel x={110} y={520} w={760} h={350} at={pl}>
				<div style={{padding: 26}}>
					<Big size={36} color="#4fe0cf">🌱 Plants</Big>
					<Big size={30} style={{marginTop: 12}}>Vines · ferns · orchids · gingers · palms · dipterocarps</Big>
				</div>
			</Panel>
			<Panel x={910} y={520} w={910} h={350} at={an}>
				<div style={{padding: 26}}>
					<Big size={36} color="#4fe0cf">🐾 Animals</Big>
					<div style={{display: 'flex', gap: 16, marginTop: 8}}>
						{['🐒', '🦅', '🦜', '🐊', '🐜'].map((e, i) => (
							<Emoji key={i} c={e} size={64} />
						))}
					</div>
					<div style={{display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14}}>
						<Chip at={at('tarsier')} text="Tarsier" size={24} />
						<Chip at={at('philippine eagle')} text="Philippine eagle" size={24} />
						<Chip at={at('palawan')} text="Palawan peacock-pheasant" size={24} />
						<Chip at={at('warty')} text="Philippine warty pig" size={24} />
						<Chip at={at('visayan')} text="Visayan spotted deer" size={24} />
					</div>
				</div>
			</Panel>
		</AbsoluteFill>
	);
};

export const PoorSoil: React.FC = () => {
	const {f, at} = useScene();
	const dec = at('decompose');
	const rec = at('recycled');
	const rain = at('rain');
	const r = ease(f, rain, rain + 20);
	return (
		<AbsoluteFill>
			<Heading>Why is rainforest soil poor?</Heading>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<rect x={110} y={560} width={1100} height={320} fill="#5a3a1c" />
				<rect x={110} y={540} width={1100} height={30} fill="#3a7a2a" />
				{Array.from({length: 10}, (_, i) => {
					const t = ((f + i * 17) % 90) / 90;
					return <ellipse key={i} cx={180 + i * 105 + Math.sin(t * 6) * 20} cy={260 + t * 270} rx={18} ry={9} fill="#6ab04c" opacity={ease(f, 0, 10) * (1 - t * 0.3)} />;
				})}
				{Array.from({length: 18}, (_, i) => (
					<circle key={i} cx={150 + i * 58} cy={600 + ((i * 29) % 60) + (r * ((i * 37) % 200))} r={8} fill="#ffd23f" opacity={ease(f, dec, dec + 15) * (1 - r * 0.8)} />
				))}
				{Array.from({length: 30}, (_, i) => {
					const t = ((f * 2 + i * 13) % 60) / 60;
					return <line key={i} x1={130 + i * 37} y1={200 + t * 330} x2={124 + i * 37} y2={230 + t * 330} stroke="#7cc4ff" strokeWidth={3} opacity={r * 0.8} />;
				})}
			</svg>
			<FactList
				x={1260}
				y={260}
				w={580}
				size={30}
				items={[
					{at: dec, text: 'Leaves, waste & dead organisms decompose', icon: '🍂'},
					{at: rec, text: 'Nutrients get recycled right away', icon: '♻️'},
					{at: rain, text: 'Heavy rain washes organic material out', icon: '🌧️'},
				]}
			/>
			<div style={{position: 'absolute', left: 380, top: 650, transform: `rotate(-8deg) scale(${pop(f, rain + 20, 8)})`}}>
				<div style={{border: '8px solid #ff6b6b', color: '#ff6b6b', fontFamily: DISPLAY, fontWeight: 900, fontSize: 90, padding: '6px 30px', borderRadius: 16, background: 'rgba(0,0,0,0.4)'}}>POOR SOIL</div>
			</div>
		</AbsoluteFill>
	);
};

export const SierraMadre: React.FC = () => {
	const {f, at, after} = useScene();
	const bar = at('barrier');
	const mine = at('mining');
	const tx = ease(f, bar, bar + 60, 1700, 1250);
	const shrink = ease(f, bar + 40, bar + 70, 1, 0.55);
	const scar = ease(f, mine, mine + 20);
	return (
		<AbsoluteFill>
			<Heading sub="“Backbone of Luzon”">The Sierra Madre</Heading>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<polygon points="500,860 700,420 860,620 1000,360 1160,640 1260,480 1360,860" fill="#2f7a3a" />
				<polygon points="700,420 760,520 640,520" fill="#3fa04a" />
				<polygon points="1000,360 1060,470 940,470" fill="#3fa04a" />
				<path d="M880 640 q60 -40 120 10 q40 60 -20 110 q-80 30 -110 -40z" fill="#a86a3a" opacity={scar} />
				<g transform={`translate(${tx} 520) scale(${shrink}) rotate(${f * 4})`} opacity={ease(f, bar, bar + 10)}>
					{[0, 1, 2].map((i) => (
						<path key={i} d={`M0 0 Q ${60} ${-80} ${140} ${-40}`} transform={`rotate(${i * 120})`} stroke="#bfe3ff" strokeWidth={22} fill="none" strokeLinecap="round" />
					))}
					<circle r={26} fill="#fff" />
				</g>
			</svg>
			<FactList
				x={110}
				y={260}
				w={560}
				size={28}
				items={[
					{at: at('endemic'), text: 'Home to many endemic species', icon: '🦅'},
					{at: bar, text: 'A barrier that weakens storms at landfall', icon: '🌀'},
				]}
			/>
			<Panel x={1420} y={250} w={420} h={640} at={mine} tint="rgba(80,30,20,0.6)">
				<div style={{padding: 24}}>
					<Big size={36} color="#ff9f68">⛏️ Mining it…</Big>
					<div style={{display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16}}>
						<Chip at={at('cuts')} text="🪓 Cuts the forest" size={24} />
						<Chip at={at('destroys')} text="🐾 Destroys homes" size={24} />
						<Chip at={at('muddies')} text="🟤 Muddies rivers" size={24} />
						<Chip at={after('weakens', mine)} text="🛡️ Weakens the shield" size={24} />
						<Chip at={at('floods')} text="⚠️ Floods & landslides" size={24} active color="#ff6b6b" />
					</div>
				</div>
			</Panel>
		</AbsoluteFill>
	);
};

export const Swamp: React.FC = () => {
	const {f, at, after} = useScene();
	const sw = at('swamp');
	const jobs = [
		{k: 'absorbers', e: '🧽', t: 'Absorbers', d: 'soak up heavy rain'},
		{k: 'reservoirs', e: '🪣', t: 'Reservoirs', d: 'store water'},
		{k: 'coastal', e: '🛡️', t: 'Coastal protection', d: 'vs storm surges'},
		{k: 'nurseries', e: '🐣', t: 'Habitats & nurseries', d: 'homes & breeding'},
	];
	const fr = at('freshwater');
	const sl = at('saltwater');
	return (
		<AbsoluteFill>
			<Heading sub="Wetland: where fresh or salt water covers the land">Swamps</Heading>
			<FactList
				x={110}
				y={330}
				w={760}
				size={27}
				gap={12}
				items={[
					{at: sw, text: 'Land filled with water', icon: '💧'},
					{at: at('rivers'), text: 'Near rivers or lakes', icon: '🏞️'},
					{at: at('sizes'), text: 'Different sizes & types', icon: '📐'},
					{at: at('trees'), text: 'Trees & bushes', icon: '🌳'},
					{at: at('slow-draining'), text: 'Soil drains slowly · some parts nutrient-rich', icon: '🟫'},
				]}
			/>
			<div style={{position: 'absolute', left: 920, top: 250, display: 'grid', gridTemplateColumns: '440px 440px', gap: 18}}>
				{jobs.map((j, i) => (
					<div key={i} style={{height: 180, borderRadius: 24, background: 'rgba(255,255,255,0.08)', padding: 20, display: 'flex', gap: 16, alignItems: 'center', ...appear(f, at(j.k), 30)}}>
						<Emoji c={j.e} size={80} />
						<div>
							<Big size={32} color="#4fe0cf">{j.t}</Big>
							<Big size={24}>{j.d}</Big>
						</div>
					</div>
				))}
			</div>
			<div style={{position: 'absolute', left: 920, top: 660, display: 'flex', gap: 18}}>
				<div style={{width: 440, height: 220, borderRadius: 24, background: 'rgba(124,196,255,0.18)', padding: 22, ...appear(f, fr, 30)}}>
					<Big size={34} color="#7cc4ff">Freshwater swamp</Big>
					<Big size={26}>Inland · NOT connected to the ocean</Big>
				</div>
				<div style={{width: 440, height: 220, borderRadius: 24, background: 'rgba(110,231,161,0.18)', padding: 22, ...appear(f, sl, 30)}}>
					<Big size={34} color="#6ee7a1">Saltwater swamp</Big>
					<Big size={26}>Coastal · has MANGROVES 🌿</Big>
				</div>
			</div>
		</AbsoluteFill>
	);
};

export const Estuary: React.FC = () => {
	const {f, at} = useScene();
	const mix = at('brackish');
	const m = ease(f, mix, mix + 30);
	return (
		<AbsoluteFill>
			<Heading>Estuaries</Heading>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<linearGradient id="estG" x1="0" x2="1">
						<stop offset="0%" stopColor="#5fc8ff" />
						<stop offset={`${30 + 20 * m}%`} stopColor={m > 0.1 ? '#4aa89a' : '#5fc8ff'} />
						<stop offset="100%" stopColor="#123f8a" />
					</linearGradient>
				</defs>
				<rect x={0} y={420} width={W} height={460} fill="#3a7a2a" />
				<path d={`M0 600 Q 400 560 700 600 Q 1000 650 1200 520 L ${W} 440 L ${W} 880 L 1200 880 Q 1000 760 700 720 Q 400 690 0 700z`} fill="url(#estG)" />
				{Array.from({length: 20}, (_, i) => (
					<circle key={i} cx={700 + i * 30} cy={640 + ((f * 0.8 + i * 23) % 120)} r={5} fill="#8a6a3a" opacity={ease(f, at('sediment'), at('sediment') + 15)} />
				))}
				<text x={80} y={580} fill="#fff" fontFamily="Inter" fontWeight={900} fontSize={34} opacity={ease(f, at('river'), at('river') + 10)}>RIVER (fresh)</text>
				<text x={1500} y={500} fill="#fff" fontFamily="Inter" fontWeight={900} fontSize={34} opacity={ease(f, at('ocean'), at('ocean') + 10)}>OCEAN (salt)</text>
				<text x={860} y={700} fill="#ffd23f" fontFamily="Inter" fontWeight={900} fontSize={40} opacity={m}>BRACKISH</text>
			</svg>
			<div style={{position: 'absolute', left: 110, top: 260, display: 'flex', gap: 14, flexWrap: 'wrap', width: 1700}}>
				<Chip at={at('shallow')} icon="🌊" text="Shallow · river meets the ocean" size={28} />
				<Chip at={at('mouth')} icon="📍" text="Near a river’s mouth" size={28} />
				<Chip at={mix} icon="🧂" text="Brackish = less salty than seawater" size={28} active />
			</div>
			<div style={{position: 'absolute', left: 110, top: 900, display: 'flex', gap: 14}}>
				<Chip at={at('fishes')} text="🐟 🐚 🦀 🦪 raise their young here" size={28} />
				<Chip at={at('nurseries')} text="= NURSERIES OF THE SEA" size={28} active />
				<Chip at={at('puerto')} icon="📌" text="Lesson example: Puerto Princesa Underground River" size={24} />
			</div>
		</AbsoluteFill>
	);
};

export const Mangrove: React.FC = () => {
	const {f, at} = useScene();
	const sw = Math.sin(f / 30) * 3;
	return (
		<AbsoluteFill>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<rect x={0} y={700} width={1000} height={380} fill="#1d6f8a" opacity={0.8} />
				<rect x={0} y={840} width={1000} height={240} fill="#5a4024" />
				<g transform={`translate(500 0) rotate(${sw * 0.3} 0 700)`}>
					{[-170, -110, -50, 10, 70, 130, 180].map((dx, i) => (
						<path key={i} d={`M0 560 Q ${dx * 0.5} 640 ${dx} 860`} stroke="#6b4a2a" strokeWidth={14} fill="none" />
					))}
					<rect x={-22} y={330} width={44} height={240} fill="#6b4a2a" />
					<ellipse cx={0} cy={310} rx={260} ry={150} fill="#2f8a3a" />
					<ellipse cx={-90} cy={260} rx={150} ry={100} fill="#3fa04a" />
					<ellipse cx={110} cy={270} rx={150} ry={100} fill="#3fa04a" />
				</g>
			</svg>
			<Heading x={1060}>Mangroves</Heading>
			<Callout x={60} y={880} px={400} py={800} at={at('prop')} title="Prop roots" sub="Anchor the tree · take in oxygen from the air" w={560} />
			<Callout x={40} y={150} px={380} py={260} at={at('leaves')} title="Leaves expel salt" w={360} />
			<FactList
				x={1060}
				y={250}
				w={780}
				size={26}
				gap={10}
				items={[
					{at: at('medium-sized'), text: 'Medium-sized, thin tree · roots anchor it to the sand', icon: '🌳'},
					{at: at('tolerates'), text: 'Coastal · tolerates salt · complex filtration system', icon: '🧂'},
					{at: at('shelter'), text: 'Shelter fish, crabs & shrimp · egg-laying & nursing sites', icon: '🦀'},
					{at: at('trap'), text: 'Trap river sediment · prevent erosion', icon: '🪨'},
					{at: at('waves'), text: 'Block waves & storm surges', icon: '🌊'},
					{at: at('construction'), text: 'Used for construction, pulp & charcoal', icon: '🪵'},
					{at: at('46'), text: 'Your lesson: ~46% of mangrove trees are in the Philippines', icon: '🇵🇭'},
				]}
			/>
		</AbsoluteFill>
	);
};

export const Coral: React.FC = () => {
	const {f, at} = useScene();
	const z = at('zooxanthellae');
	const zp = pop(f, z);
	const deep = at('deep-sea');
	return (
		<AbsoluteFill>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.55}}>
				<rect x={0} y={760} width={W} height={320} fill="#c9a86a" />
				{Array.from({length: 14}, (_, i) => (
					<g key={i} transform={`translate(${80 + i * 135} 780)`}>
						<path d="M0 0 q-20 -80 0 -140 M0 -60 q30 -40 20 -90 M0 -80 q-40 -30 -40 -70" stroke={['#ff7b9c', '#ffb36b', '#c78bff', '#4fe0cf'][i % 4]} strokeWidth={16} fill="none" strokeLinecap="round" />
					</g>
				))}
				{Array.from({length: 8}, (_, i) => (
					<text key={i} x={((f * (1 + (i % 3)) + i * 230) % (W + 100)) - 50} y={300 + i * 50} fontSize={50} fontFamily="Noto Color Emoji">
						{['🐠', '🐟', '🐡'][i % 3]}
					</text>
				))}
			</svg>
			<Heading>Coral reefs</Heading>
			<FactList
				x={110}
				y={260}
				w={760}
				size={26}
				gap={10}
				items={[
					{at: at('marine'), text: 'Marine ecosystem · corals of many colors, shapes & sizes', icon: '🪸'},
					{at: at('polyps'), text: 'Formed by coral polyps · single or huge reefs', icon: '🔬'},
					{at: at('rainforests'), text: '“Rainforests of the sea”: high biodiversity', icon: '🌴'},
					{at: at('shelter'), text: 'Shelter, feeding, nesting & nursery areas', icon: '🐠'},
				]}
			/>
			<Panel x={940} y={240} w={880} h={480} at={z} tint="rgba(8,30,40,0.85)">
				<div style={{padding: 26}}>
					<Big size={36} color="#4fe0cf">Symbiosis in shallow water</Big>
					<svg width={820} height={250}>
						<circle cx={160} cy={125} r={100} fill="#ff9aa8" />
						{Array.from({length: 14}, (_, i) => (
							<circle key={i} cx={160 + 70 * Math.cos(i * 0.9 + f / 30) * ((i % 3) / 3 + 0.3)} cy={125 + 70 * Math.sin(i * 0.9 + f / 30) * ((i % 3) / 3 + 0.3)} r={9} fill="#7a8a2a" opacity={zp} />
						))}
						<text x={90} y={245} fill="#fff" fontFamily="Inter" fontWeight={800} fontSize={24}>coral + algae</text>
						<g opacity={ease(f, at('food'), at('food') + 10)}>
							<path d="M300 90 L 560 90" stroke="#ffd23f" strokeWidth={6} />
							<polygon points="560,80 580,90 560,100" fill="#ffd23f" />
							<text x={310} y={75} fill="#ffd23f" fontFamily="Inter" fontWeight={800} fontSize={24}>algae → food & oxygen</text>
						</g>
						<g opacity={ease(f, at('protects'), at('protects') + 10)}>
							<path d="M580 160 L 320 160" stroke="#4fe0cf" strokeWidth={6} />
							<polygon points="320,150 300,160 320,170" fill="#4fe0cf" />
							<text x={330} y={200} fill="#4fe0cf" fontFamily="Inter" fontWeight={800} fontSize={24}>coral → protection</text>
						</g>
					</svg>
					<Big size={26}>Zooxanthellae: algae living in coral tissue, they photosynthesize</Big>
				</div>
			</Panel>
			<Panel x={940} y={750} w={880} h={130} at={deep} tint="rgba(5,10,30,0.9)">
				<div style={{padding: 22}}>
					<Big size={28}>🌑 Deep-sea corals: NO zooxanthellae → eat plankton & organic matter</Big>
				</div>
			</Panel>
		</AbsoluteFill>
	);
};

// ===================== Lightning round =====================
export const QuizTitle: React.FC = () => {
	const {f} = useScene();
	const p = pop(f, 0, 9);
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
			<div style={{textAlign: 'center', transform: `scale(${p}) rotate(${(1 - p) * -10}deg)`}}>
				<Emoji c="⚡" size={180} />
				<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 130, color: '#fff', letterSpacing: -3}}>Lightning round</div>
				<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 50, color: '#ffd23f'}}>True or false?</div>
			</div>
		</AbsoluteFill>
	);
};

export const TF: React.FC<{i: number; total: number}> = ({i, total}) => {
	const {f, at, lineEnd} = useScene();
	const text = T.lines[[81, 82, 83, 84, 85, 86, 87, 88, 89][i]].text;
	const isTrue = /True\.\s*$/.test(text);
	const stmt = text.replace(/\s*(True|False)\..*$/, '');
	const ans = at(isTrue ? 'true' : 'false');
	const extra = text.match(/False\.\s*(.+)$/)?.[1];
	const p = pop(f, ans, 9);
	const c = isTrue ? '#6ee7a1' : '#ff6b6b';
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
			<div style={{position: 'absolute', top: 120, fontFamily: FONT, fontWeight: 900, fontSize: 34, color: '#ffd23f', letterSpacing: 4}}>
				QUESTION {i + 1} / {total}
			</div>
			<div style={{width: 1500, textAlign: 'center', marginTop: -120, ...appear(f, 0, 30)}}>
				<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 72, color: '#fff', lineHeight: 1.15, letterSpacing: -1}}>“{stmt}”</div>
			</div>
			<div style={{position: 'absolute', top: 640, transform: `scale(${p}) rotate(${(1 - p) * 15 - 4}deg)`, opacity: Math.min(1, p * 2)}}>
				<div style={{border: `10px solid ${c}`, color: c, fontFamily: DISPLAY, fontWeight: 900, fontSize: 120, padding: '4px 50px', borderRadius: 24, background: 'rgba(0,0,0,0.35)'}}>
					{isTrue ? '✓ TRUE' : '✗ FALSE'}
				</div>
			</div>
			{extra ? (
				<div style={{position: 'absolute', top: 860, ...appear(f, ans + 15)}}>
					<Big size={40} color="#fff">{extra}</Big>
				</div>
			) : null}
		</AbsoluteFill>
	);
};

export const Pledge: React.FC = () => {
	const {f, at} = useScene();
	const items = [
		{k: 'wild', e: '🚫', t: 'Don’t buy wild animals'},
		{k: 'plastic', e: '🥤', t: 'Cut plastic'},
		{k: 'dynamite', e: '🐟', t: 'Never buy fish caught with dynamite or cyanide'},
		{k: 'tree', e: '🌱', t: 'Join tree planting'},
		{k: 'coastal', e: '🏖️', t: 'Join coastal clean-ups'},
	];
	return (
		<AbsoluteFill>
			<Heading>Your mini pledge card</Heading>
			<Panel x={110} y={260} w={1700} h={620} at={0} tint="rgba(255,255,255,0.95)">
				<div style={{padding: 40, display: 'flex', flexDirection: 'column', gap: 22}}>
					{items.map((x, i) => (
						<div key={i} style={{display: 'flex', alignItems: 'center', gap: 26, ...appear(f, at(x.k), 20)}}>
							<div style={{width: 60, height: 60, borderRadius: 12, border: '5px solid #1b8a5a', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1b8a5a', fontSize: 50, fontWeight: 900, fontFamily: FONT}}>
								{f >= at(x.k) + 8 ? '✓' : ''}
							</div>
							<Emoji c={x.e} size={64} />
							<Big size={42} color="#10202a">{x.t}</Big>
						</div>
					))}
				</div>
			</Panel>
		</AbsoluteFill>
	);
};

export const Outro: React.FC = () => {
	const {f, at} = useScene();
	const chain = ['☄️', '🌠', '🌍', '📈', '🔭', '🦋', '🌴', '🪸'];
	const c0 = at('comets');
	return (
		<AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
			<div style={{display: 'flex', gap: 30, position: 'absolute', top: 260}}>
				{chain.map((e, i) => (
					<div key={i} style={{...appear(f, c0 + i * 5, 30)}}>
						<Emoji c={e} size={130} />
					</div>
				))}
			</div>
			<div style={{position: 'absolute', top: 470, textAlign: 'center', ...appear(f, at('connected'))}}>
				<Big size={54}>From comets to coral reefs, it’s all connected</Big>
			</div>
			<div style={{position: 'absolute', top: 600, textAlign: 'center', ...appear(f, at('luck'))}}>
				<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 130, color: '#ffd23f', letterSpacing: -3}}>Good luck! 🍀</div>
				<Big size={50} style={{...appear(f, at('got'))}}>You’ve got this.</Big>
			</div>
		</AbsoluteFill>
	);
};
