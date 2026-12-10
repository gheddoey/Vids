import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Arrow, Big, Callout, Chip, DISPLAY, Emoji, FONT, FactList, H, Heading, Panel, TipCard, W, appear, ease, pop, useScene} from './kit';

// ===================== Earth cross-section =====================
type Layer = 'crust' | 'mantle' | 'upper' | 'outer' | 'inner' | 'gutenberg' | 'moho' | null;
export const EarthCut: React.FC<{cx: number; cy: number; R: number; hi?: Layer; convect?: number; swirl?: number; press?: number; field?: number}> = ({cx, cy, R, hi = null, convect = 0, swirl = 0, press = 0, field = 0}) => {
	const {f} = useScene();
	const dim = (l: Layer) => (hi === null || hi === l || (hi === 'upper' && l === 'mantle') ? 1 : 0.3);
	const rings = [
		{l: 'crust' as Layer, r: R, c: '#6b8f3a'},
		{l: 'mantle' as Layer, r: R * 0.95, c: '#d9572b'},
		{l: 'outer' as Layer, r: R * 0.55, c: '#ffb020'},
		{l: 'inner' as Layer, r: R * 0.2, c: '#fff1a8'},
	];
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
			<defs>
				<radialGradient id="mantleG">
					<stop offset="55%" stopColor="#f07a2a" />
					<stop offset="100%" stopColor="#a8361a" />
				</radialGradient>
				<radialGradient id="coreG">
					<stop offset="0%" stopColor="#ffe066" />
					<stop offset="100%" stopColor="#ff9a1a" />
				</radialGradient>
			</defs>
			{field > 0
				? [1, 1.35, 1.75].map((k, i) => (
						<g key={i} opacity={field * 0.7}>
							<ellipse cx={cx - R * 0.95 * k} cy={cy} rx={R * 0.95 * k} ry={R * 0.75 * k} fill="none" stroke="#7cc4ff" strokeWidth={4} strokeDasharray="16 12" strokeDashoffset={-f * 2} />
							<ellipse cx={cx + R * 0.95 * k} cy={cy} rx={R * 0.95 * k} ry={R * 0.75 * k} fill="none" stroke="#7cc4ff" strokeWidth={4} strokeDasharray="16 12" strokeDashoffset={f * 2} />
						</g>
					))
				: null}
			<circle cx={cx} cy={cy} r={R + 8} fill="#7cc4ff" opacity={0.25} />
			<circle cx={cx} cy={cy} r={R} fill="#4f7d2f" opacity={dim('crust')} />
			<circle cx={cx} cy={cy} r={R * 0.95} fill="url(#mantleG)" opacity={dim('mantle')} />
			{hi === 'upper' ? <circle cx={cx} cy={cy} r={R * 0.95} fill="none" stroke="#ffd2a8" strokeWidth={R * 0.12} opacity={0.5} /> : null}
			<circle cx={cx} cy={cy} r={R * 0.55} fill="url(#coreG)" opacity={dim('outer')} />
			{swirl > 0
				? Array.from({length: 6}, (_, i) => {
						const a = (f / 20 + i) % (Math.PI * 2);
						return <path key={i} d={`M${cx + R * 0.3 * Math.cos(a)} ${cy + R * 0.3 * Math.sin(a)} A ${R * 0.38} ${R * 0.38} 0 0 1 ${cx + R * 0.45 * Math.cos(a + 1)} ${cy + R * 0.45 * Math.sin(a + 1)}`} stroke="#fff4c0" strokeWidth={5} fill="none" opacity={swirl * 0.8} />;
					})
				: null}
			<circle cx={cx} cy={cy} r={R * 0.2} fill="#fff6c8" opacity={dim('inner')} stroke="#ffffff" strokeWidth={hi === 'inner' ? 6 : 0} />
			{hi === 'crust' ? <circle cx={cx} cy={cy} r={R - 3} fill="none" stroke="#c6ff7a" strokeWidth={10} /> : null}
			{hi === 'moho' ? <circle cx={cx} cy={cy} r={R * 0.95} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="14 10" /> : null}
			{hi === 'gutenberg' ? <circle cx={cx} cy={cy} r={R * 0.55} fill="none" stroke="#fff" strokeWidth={8} strokeDasharray="16 10" strokeDashoffset={-f} /> : null}
			{convect > 0
				? [0, 1, 2, 3, 4, 5].map((i) => {
						const a = (i / 6) * Math.PI * 2 + 0.3;
						const r = R * 0.76;
						const x = cx + r * Math.cos(a);
						const y = cy + r * Math.sin(a);
						return (
							<g key={i} opacity={convect} transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`}>
								<ellipse cx={x} cy={y} rx={R * 0.14} ry={R * 0.08} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="12 10" strokeDashoffset={(i % 2 ? 1 : -1) * f * 1.5} />
							</g>
						);
					})
				: null}
			{press > 0
				? Array.from({length: 8}, (_, i) => {
						const a = (i / 8) * Math.PI * 2;
						const k = 0.5 + 0.06 * Math.sin(f / 5);
						return <Arrow key={i} x1={cx + R * k * 1.0 * Math.cos(a)} y1={cy + R * k * 1.0 * Math.sin(a)} x2={cx + R * 0.24 * Math.cos(a)} y2={cy + R * 0.24 * Math.sin(a)} color="#fff" w={6} p={press} />;
					})
				: null}
		</svg>
	);
};

export const WhyLayers: React.FC = () => {
	const {at} = useScene();
	return (
		<AbsoluteFill>
			<Heading>Why the layers matter</Heading>
			<EarthCut cx={520} cy={620} R={330} />
			<FactList
				x={1020}
				y={190}
				w={820}
				size={32}
				items={[
					{at: at('convection'), text: 'Mantle convection spreads heat around', icon: '🔥'},
					{at: at('shields'), text: 'Outer core’s magnetic field shields us from the Sun', icon: '🧲'},
					{at: at('oil'), text: 'Mantle: oil & gas', icon: '🛢️'},
					{at: at('building'), text: 'Crust: building materials', icon: '🧱'},
					{at: at('hydrothermal'), text: 'Unique life at hydrothermal vents', icon: '🦐'},
				]}
			/>
		</AbsoluteFill>
	);
};

// Block diagram: ocean crust (thin) + continental crust (thick), mantle below, Moho line.
const CrustBlock: React.FC<{moho?: number; wave?: number; labels?: {oc: number; co: number}}> = ({moho = 0, wave = 0, labels}) => {
	const {f} = useScene();
	const x0 = 110;
	const w = 1000;
	const top = 360;
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
			{/* sea */}
			<rect x={x0} y={top} width={460} height={60} fill="#2f7fd6" />
			{/* land surface */}
			<path d={`M${x0 + 460} ${top + 60} L ${x0 + 520} ${top - 10} L ${x0 + 620} ${top - 60} L ${x0 + 700} ${top - 10} L ${x0 + 800} ${top - 40} L ${x0 + w} ${top - 10} L ${x0 + w} ${top + 20} L ${x0 + 460} ${top + 60}z`} fill="#5a9a3a" />
			{/* oceanic crust (thin) */}
			<rect x={x0} y={top + 60} width={460} height={60} fill="#3d3d48" />
			{/* continental crust (thick) */}
			<path d={`M${x0 + 460} ${top + 60} L ${x0 + w} ${top + 20} L ${x0 + w} ${top + 300} L ${x0 + 460} ${top + 120}z`} fill="#8c6a4a" />
			{/* mantle */}
			<path d={`M${x0} ${top + 120} L ${x0 + 460} ${top + 120} L ${x0 + w} ${top + 300} L ${x0 + w} ${top + 520} L ${x0} ${top + 520}z`} fill="#c9502a" />
			{/* Moho */}
			<path d={`M${x0} ${top + 120} L ${x0 + 460} ${top + 120} L ${x0 + w} ${top + 300}`} stroke="#fff" strokeWidth={7} strokeDasharray="18 12" fill="none" opacity={moho} strokeDashoffset={-f} />
			{wave > 0
				? Array.from({length: 12}, (_, i) => {
						const y = top + 150 + i * 30;
						const sp = y > top + 300 ? 1.7 : 1;
						return <circle key={i} cx={x0 + 760 + Math.sin(f / 4 + i) * 6} cy={top + 30 + ((i * 34 * sp + f * 3 * sp) % 480)} r={8} fill="#ffe27a" opacity={wave} />;
					})
				: null}
			{labels ? (
				<>
					<g opacity={ease(f, labels.oc, labels.oc + 10)}>
						<text x={x0 + 20} y={top + 100} fill="#fff" fontFamily="Inter" fontWeight={900} fontSize={30}>Oceanic crust · 5–7 km</text>
					</g>
					<g opacity={ease(f, labels.co, labels.co + 10)}>
						<text x={x0 + 560} y={top + 160} fill="#fff" fontFamily="Inter" fontWeight={900} fontSize={30}>Continental crust</text>
						<text x={x0 + 560} y={top + 198} fill="#fff" fontFamily="Inter" fontWeight={700} fontSize={28}>10–75 km · thicker, less dense</text>
					</g>
				</>
			) : null}
			<text x={x0 + 30} y={top + 470} fill="#ffd2b8" fontFamily="Inter" fontWeight={900} fontSize={34}>MANTLE</text>
		</svg>
	);
};

export const Crust: React.FC = () => {
	const {at} = useScene();
	return (
		<AbsoluteFill>
			<Heading>Layer 1: the crust</Heading>
			<CrustBlock labels={{oc: at('oceanic'), co: at('continental')}} />
			<FactList
				x={1200}
				y={200}
				w={640}
				size={32}
				items={[
					{at: at('outermost'), text: 'Outermost & thinnest layer', icon: '🥇'},
					{at: at('75'), text: '5 to 75 km deep', icon: '📏'},
					{at: at('silicate'), text: 'Mostly solid silicate rock', icon: '🪨'},
					{at: at('volcanic'), text: 'Continental: volcanic, metamorphic & sedimentary rocks', icon: '🌋'},
				]}
			/>
		</AbsoluteFill>
	);
};

export const Moho: React.FC = () => {
	const {f, at} = useScene();
	const m = at('moho');
	const sp = at('speed');
	const nm = at('named');
	const card = pop(f, nm);
	return (
		<AbsoluteFill>
			<Heading sub="Mohorovičić discontinuity">The Moho</Heading>
			<div style={{opacity: 1 - 0.75 * card}}>
				<CrustBlock moho={ease(f, m, m + 15)} wave={ease(f, sp, sp + 10)} />
				<Callout x={140} y={560} px={300} py={480} at={at('ocean')} title="~7 km under the ocean" w={420} />
				<Callout x={700} y={720} px={900} py={630} at={at('continents')} title="~35 km under continents" w={440} />
				<div style={{position: 'absolute', left: 1180, top: 300, width: 660, ...appear(f, sp)}}>
					<Big size={38}>⚡ At the Moho, seismic waves suddenly <span style={{color: '#ffe27a'}}>speed up</span></Big>
				</div>
			</div>
			<Panel x={560} y={250} w={1100} h={560} at={nm} tint="rgba(30,18,10,0.92)">
				<div style={{display: 'flex', gap: 40, padding: 46}}>
					<div style={{width: 260, height: 320, borderRadius: 24, background: 'linear-gradient(#5a3a28,#2c1c12)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<Emoji c="👨‍🔬" size={170} />
					</div>
					<div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 14}}>
						<div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 56, color: '#fff', lineHeight: 1}}>Andrija Mohorovičić</div>
						<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 32, color: '#ffa64d', ...appear(f, at('croatian'))}}>Croatian geophysicist & meteorologist</div>
						<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 32, color: '#fff', ...appear(f, at('1857'))}}>1857 – 1936</div>
						<div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, color: '#fff', ...appear(f, at('1909'))}}>📅 1909: studied earthquake records from the Kupa Valley</div>
						<div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, color: '#fff', ...appear(f, at('changed'))}}>🌊 Waves changed speed between layers → found the boundary</div>
						<div style={{fontFamily: FONT, fontWeight: 800, fontSize: 30, color: '#ffe27a', ...appear(f, at('seismology'))}}>A big deal for seismology</div>
					</div>
				</div>
			</Panel>
		</AbsoluteFill>
	);
};

export const Mantle: React.FC = () => {
	const {f, at} = useScene();
	const cv = at('convection');
	return (
		<AbsoluteFill>
			<Heading>Layer 2: the mantle</Heading>
			<EarthCut cx={520} cy={610} R={330} hi={f >= at('upper') ? 'upper' : 'mantle'} convect={ease(f, cv, cv + 20)} />
			<FactList
				x={1000}
				y={190}
				w={840}
				size={32}
				items={[
					{at: at('thickest'), text: 'The THICKEST layer', icon: '🏆'},
					{at: at('2900'), text: 'About 2,900 km thick', icon: '📏'},
					{at: at('84'), text: '~84% of Earth’s volume', icon: '🥧'},
					{at: at('upper'), text: 'Mostly solid rock · upper & lower mantle', icon: '🪨'},
					{at: cv, text: 'Convection currents in the upper mantle', icon: '🔄', sub: 'Your lesson: upper mantle is more viscous than the lower'},
				]}
			/>
		</AbsoluteFill>
	);
};

export const Asthenosphere: React.FC = () => {
	const {f, at} = useScene();
	const slide = Math.sin(f / 25) * 30;
	const pl = at('plates');
	return (
		<AbsoluteFill>
			<Heading sub="Soft, weak layer in the upper mantle">The asthenosphere</Heading>
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<rect x={110} y={560} width={1000} height={220} fill="#e3732f" />
				{Array.from({length: 14}, (_, i) => (
					<circle key={i} cx={130 + ((i * 83 + f * 0.6) % 980)} cy={600 + ((i * 47) % 160)} r={10 + (i % 3) * 5} fill="#ffb069" opacity={0.6} />
				))}
				<rect x={110} y={780} width={1000} height={80} fill="#b8441f" />
				<g transform={`translate(${-slide * ease(f, pl, pl + 10)} 0)`}>
					<rect x={90} y={440} width={500} height={120} rx={8} fill="#6b5a48" stroke="#2a2018" strokeWidth={4} />
				</g>
				<g transform={`translate(${slide * ease(f, pl, pl + 10)} 0)`}>
					<rect x={610} y={440} width={520} height={120} rx={8} fill="#7a6650" stroke="#2a2018" strokeWidth={4} />
				</g>
				<text x={140} y={510} fill="#fff" fontFamily="Inter" fontWeight={900} fontSize={30} opacity={ease(f, pl, pl + 10)}>LITHOSPHERIC PLATES</text>
				<text x={140} y={690} fill="#fff" fontFamily="Inter" fontWeight={900} fontSize={34}>ASTHENOSPHERE · 100–410 km down</text>
			</svg>
			<div style={{position: 'absolute', left: 140, top: 300, ...appear(f, at('partly'))}}>
				<Big size={34}>🔥 Heat + pressure → rock goes soft & partly melted</Big>
			</div>
			<div style={{position: 'absolute', left: 1180, top: 300, display: 'flex', flexDirection: 'column', gap: 16}}>
				<Chip at={at('earthquakes')} icon="🫨" text="Earthquakes" size={34} />
				<Chip at={at('volcanoes')} icon="🌋" text="Volcanoes" size={34} />
				<Chip at={at('mountains')} icon="⛰️" text="Mountains" size={34} />
				<Chip at={at('continental')} icon="🗺️" text="Continental drift" size={34} />
			</div>
			<Panel x={1180} y={700} w={660} h={150} at={at('magma')}>
				<div style={{padding: 22}}>
					<Big size={28}>Magma can come from partly melted mantle, but magma ≠ the asthenosphere itself</Big>
				</div>
			</Panel>
		</AbsoluteFill>
	);
};

export const Gutenberg: React.FC = () => {
	const {at} = useScene();
	return (
		<AbsoluteFill>
			<Heading sub="(Wiechert–Gutenberg discontinuity)">Gutenberg discontinuity</Heading>
			<EarthCut cx={560} cy={620} R={340} hi="gutenberg" />
			<Callout x={1060} y={420} px={760} py={560} at={at('2900')} title="~2,900 km down" sub="Boundary between the mantle and the outer core" w={720} />
		</AbsoluteFill>
	);
};

export const OuterCore: React.FC = () => {
	const {f, at} = useScene();
	const mg = at('magnetic');
	return (
		<AbsoluteFill>
			<Heading>Layer 3: the outer core</Heading>
			<EarthCut cx={520} cy={620} R={300} hi="outer" swirl={1} field={ease(f, mg, mg + 20)} />
			<FactList
				x={1080}
				y={200}
				w={760}
				size={32}
				items={[
					{at: at('liquid'), text: 'LIQUID iron & nickel', icon: '🫗'},
					{at: at('hydrogen'), text: '+ a little hydrogen, carbon, oxygen, sulfur', icon: '⚗️'},
					{at: at('5500'), text: 'Up to 5,500 °C', icon: '🌡️'},
					{at: mg, text: 'Moving liquid iron → Earth’s magnetic field', icon: '🧲'},
				]}
			/>
		</AbsoluteFill>
	);
};

export const InnerCore: React.FC = () => {
	const {f, at} = useScene();
	const pr = at('pressure');
	return (
		<AbsoluteFill>
			<Heading>Layer 4: the inner core</Heading>
			<EarthCut cx={520} cy={620} R={330} hi="inner" press={ease(f, pr, pr + 15)} />
			<FactList
				x={1060}
				y={200}
				w={780}
				size={32}
				items={[
					{at: at('solid'), text: 'SOLID center · iron & nickel', icon: '⚪'},
					{at: at('hottest'), text: 'Hottest place on Earth', icon: '🔥'},
					{at: at('6000'), text: 'Up to 6,000 °C (10,800 °F)', icon: '🌡️'},
					{at: pr, text: 'Intense pressure keeps it solid', icon: '🗜️'},
				]}
			/>
		</AbsoluteFill>
	);
};

export const TipLayers: React.FC = () => {
	const {at} = useScene();
	return (
		<TipCard
			rows={[
				{at: at('crust'), a: 'Crust', b: 'thinnest'},
				{at: at('mantle'), a: 'Mantle', b: 'thickest'},
				{at: at('outer'), a: 'Outer core', b: 'liquid'},
				{at: at('inner'), a: 'Inner core', b: 'solid & hottest'},
			]}
		/>
	);
};

// ===================== Chapter 4: seismic waves =====================
export const SeismicIntro: React.FC = () => {
	const {f, at} = useScene();
	const body = at('body');
	const surf = at('surface');
	const cx = 560;
	const cy = 640;
	const R = 300;
	const bp = ease(f, body, body + 30);
	const sp = ease(f, surf, surf + 30);
	return (
		<AbsoluteFill>
			<Heading>Seismic waves</Heading>
			<EarthCut cx={cx} cy={cy} R={R} />
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				<circle cx={cx} cy={cy - R} r={16} fill="#ff6b6b" />
				{[0.35, 0.8, 1.25].map((a, i) => (
					<path key={i} d={`M${cx} ${cy - R} Q ${cx + Math.sin(a) * 200} ${cy - R + 300} ${cx + R * Math.sin(a * 1.5)} ${cy - R * Math.cos(a * 1.5)}`} stroke="#ffe27a" strokeWidth={6} fill="none" strokeDasharray="1000" strokeDashoffset={1000 * (1 - bp)} />
				))}
				<path d={`M${cx} ${cy - R - 6} A ${R + 6} ${R + 6} 0 0 0 ${cx - (R + 6) * Math.sin(1.2 * sp)} ${cy - (R + 6) * Math.cos(1.2 * sp)}`} stroke="#ff6b6b" strokeWidth={10} fill="none" />
			</svg>
			<Callout x={60} y={250} px={420} py={380} at={surf} title="Surface waves" sub="along the surface" color="#ff6b6b" w={340} />
			<Callout x={700} y={760} px={640} py={560} at={body} title="Body waves" sub="through the layers" color="#ffe27a" w={340} />
			<div style={{position: 'absolute', left: 1080, top: 210, display: 'flex', flexDirection: 'column', gap: 16}}>
				<Big size={34} style={{...appear(f, at('made'))}}>Made by:</Big>
				<Chip at={at('earthquakes')} icon="🫨" text="Earthquakes" size={32} />
				<Chip at={at('volcanic')} icon="🌋" text="Volcanic eruptions" size={32} />
				<Chip at={at('explosions')} icon="💥" text="Explosions" size={32} />
				<div style={{...appear(f, at('density')), marginTop: 20, width: 720}}>
					<Big size={32}>Speed depends on the <span style={{color: '#ffd23f'}}>density</span> & type of material</Big>
				</div>
			</div>
		</AbsoluteFill>
	);
};

const Spring: React.FC<{x: number; y: number; w: number; mode: 'p' | 's'; label: string; color: string}> = ({x, y, w, mode, label, color}) => {
	const {f} = useScene();
	const n = 34;
	return (
		<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
			<text x={x} y={y - 110} fill={color} fontFamily="Inter" fontWeight={900} fontSize={34}>{label}</text>
			{mode === 'p'
				? Array.from({length: n}, (_, i) => {
						const base = (i / n) * w;
						const dx = 18 * Math.sin((base / w) * Math.PI * 4 - f / 4);
						return <line key={i} x1={x + base + dx} y1={y - 70} x2={x + base + dx} y2={y + 70} stroke={color} strokeWidth={6} strokeLinecap="round" />;
					})
				: (() => {
						const pts = Array.from({length: 120}, (_, i) => {
							const px = x + (i / 119) * w;
							return `${px},${y + 60 * Math.sin((i / 119) * Math.PI * 4 - f / 5)}`;
						}).join(' ');
						return <polyline points={pts} fill="none" stroke={color} strokeWidth={8} strokeLinejoin="round" />;
					})()}
			<Arrow x1={x} y1={y + 120} x2={x + w} y2={y + 120} color="rgba(255,255,255,0.7)" w={4} />
			<text x={x + w - 230} y={y + 160} fill="rgba(255,255,255,0.7)" fontFamily="Inter" fontWeight={700} fontSize={24}>wave direction</text>
		</svg>
	);
};

export const PWaves: React.FC = () => {
	const {at} = useScene();
	return (
		<AbsoluteFill>
			<Heading sub="Primary waves">P waves</Heading>
			<Spring x={110} y={600} w={880} mode="p" label="Compress & stretch, like a spring" color="#ffd23f" />
			<FactList
				x={1080}
				y={200}
				w={760}
				size={32}
				items={[
					{at: at('fastest'), text: 'FASTEST: reach seismograph stations first', icon: '🥇'},
					{at: at('longitudinal'), text: 'Longitudinal waves', icon: '↔️'},
					{at: at('solids'), text: 'Pass through solids AND liquids', icon: '✅'},
					{at: at('buckle'), text: 'Make the ground buckle & fracture', icon: '💢'},
				]}
			/>
		</AbsoluteFill>
	);
};

export const SWaves: React.FC = () => {
	const {f, at} = useScene();
	const cr = at('cross');
	const shadow = pop(f, cr);
	const cx = 1440;
	const cy = 640;
	const R = 260;
	return (
		<AbsoluteFill>
			<Heading sub="Secondary waves">S waves</Heading>
			<div style={{opacity: 1}}>
				<Spring x={110} y={560} w={820} mode="s" label="Rise & fall, perpendicular to direction" color="#ff6b6b" />
			</div>
			<div style={{position: 'absolute', left: 110, top: 760, display: 'flex', gap: 14, flexWrap: 'wrap', width: 900}}>
				<Chip at={at('transverse')} icon="↕️" text="Transverse" size={30} />
				<Chip at={at('slower')} icon="🐢" text="Slower than P" size={30} />
				<Chip at={at('only')} icon="🧱" text="SOLIDS ONLY" size={30} active color="#ff6b6b" />
				<Chip at={at('shaking')} icon="🫨" text="Shake up-down & sideways" size={30} />
			</div>
			<div style={{opacity: shadow}}>
				<EarthCut cx={cx} cy={cy} R={R} />
				<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
					<circle cx={cx} cy={cy - R} r={14} fill="#ff6b6b" />
					{[-0.9, -0.5, 0.5, 0.9].map((a, i) => (
						<line key={i} x1={cx} y1={cy - R} x2={cx + R * Math.sin(a * 1.6)} y2={cy - R * Math.cos(a * 1.6)} stroke="#ff6b6b" strokeWidth={6} />
					))}
					<line x1={cx} y1={cy - R} x2={cx} y2={cy - R * 0.58} stroke="#ff6b6b" strokeWidth={6} />
					<text x={cx - 34} y={cy - R * 0.5} fill="#fff" fontFamily="Inter" fontWeight={900} fontSize={60}>✗</text>
				</svg>
				<div style={{position: 'absolute', left: 1180, top: 920 - 30, width: 560, textAlign: 'center', ...appear(f, at('liquid'))}}>
					<Big size={32} color="#ffd23f">S waves stop at the outer core → it’s LIQUID</Big>
				</div>
			</div>
		</AbsoluteFill>
	);
};

export const SurfaceWaves: React.FC = () => {
	const {f, at} = useScene();
	const love = at('love');
	const ray = at('rayleigh');
	return (
		<AbsoluteFill>
			<Heading>Surface waves</Heading>
			<Panel x={110} y={260} w={820} h={600} at={love}>
				<svg width={820} height={420}>
					{Array.from({length: 9}, (_, r) => {
						const pts = Array.from({length: 60}, (_, i) => {
							const x = 40 + i * 12.5;
							return `${x + 0},${60 + r * 38 + 22 * Math.sin(i / 5 - f / 5)}`;
						}).join(' ');
						return <polyline key={r} points={pts} stroke="#ffd23f" strokeWidth={4} fill="none" opacity={0.85} />;
					})}
				</svg>
				<div style={{padding: '0 30px'}}>
					<Big size={50} color="#ffd23f">LOVE waves</Big>
					<Big size={30}>Side to side (like S waves) · damage foundations</Big>
					<Big size={28} color="rgba(255,255,255,0.75)" style={{...appear(f, at('only'))}}>Only form when S waves reach the surface</Big>
				</div>
			</Panel>
			<Panel x={990} y={260} w={820} h={600} at={ray}>
				<svg width={820} height={420}>
					{(() => {
						const pts = Array.from({length: 80}, (_, i) => `${20 + i * 10},${220 + 50 * Math.sin(i / 6 - f / 6)}`).join(' ');
						return <polyline points={pts + ' 820,420 20,420'} fill="#6b4a2a" stroke="#a87a4a" strokeWidth={5} />;
					})()}
					<ellipse cx={410} cy={220} rx={40} ry={50} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="8 6" />
					<circle cx={410 + 40 * Math.cos(f / 6)} cy={220 - 50 * Math.sin(f / 6)} r={14} fill="#ff6b6b" />
				</svg>
				<div style={{padding: '0 30px'}}>
					<Big size={50} color="#ff6b6b">RAYLEIGH waves</Big>
					<Big size={30}>Rolling, elliptical, like ocean waves</Big>
					<Big size={28} color="rgba(255,255,255,0.75)" style={{...appear(f, at('destructive'))}}>Lifting & dropping: very destructive</Big>
				</div>
			</Panel>
		</AbsoluteFill>
	);
};

export const TipWaves: React.FC = () => {
	const {at} = useScene();
	return (
		<TipCard
			rows={[
				{at: at('p'), a: 'P waves', b: 'fastest · solids & liquids'},
				{at: at('s'), a: 'S waves', b: 'slower · solids only'},
				{at: at('love'), a: 'Love', b: 'side to side'},
				{at: at('rayleigh'), a: 'Rayleigh', b: 'rolling'},
			]}
		/>
	);
};

export const Tomography: React.FC = () => {
	const {f, at} = useScene();
	const ct = at('ct');
	const cx = 1350;
	const cy = 560;
	const R = 250;
	const st = [-1.2, -0.6, 0, 0.7, 1.3, 2.2, 2.8, -2.4];
	const rp = ease(f, at('record'), at('record') + 40);
	return (
		<AbsoluteFill>
			<Heading>Seismic tomography</Heading>
			<Panel x={110} y={260} w={560} h={560} at={ct}>
				<div style={{textAlign: 'center', paddingTop: 30}}>
					<Emoji c="🩻" size={220} />
					<Big size={40} style={{marginTop: 20}}>CT scan</Big>
					<Big size={30} color="rgba(255,255,255,0.8)">X-rays → inside the body</Big>
				</div>
			</Panel>
			<div style={{position: 'absolute', left: 700, top: 500, fontSize: 80, ...appear(f, ct)}}>≈</div>
			<EarthCut cx={cx} cy={cy} R={R} />
			<svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
				{st.map((a, i) => (
					<g key={i}>
						<rect x={cx + (R + 10) * Math.sin(a) - 12} y={cy - (R + 10) * Math.cos(a) - 12} width={24} height={24} fill="#7cc4ff" transform={`rotate(${(a * 180) / Math.PI} ${cx + (R + 10) * Math.sin(a)} ${cy - (R + 10) * Math.cos(a)})`} />
						{i < st.length - 1 ? (
							<line x1={cx + R * Math.sin(a)} y1={cy - R * Math.cos(a)} x2={cx + R * Math.sin(a) + (R * Math.sin(st[i + 1]) - R * Math.sin(a)) * rp} y2={cy - R * Math.cos(a) + (-R * Math.cos(st[i + 1]) + R * Math.cos(a)) * rp} stroke="#ffe27a" strokeWidth={3} opacity={0.8} />
						) : null}
					</g>
				))}
			</svg>
			<div style={{position: 'absolute', left: 920, top: 860, width: 880, ...appear(f, at('record'))}}>
				<Big size={30}>📡 Record wave arrival times & strength → adjust a computer model until it fits</Big>
			</div>
			<div style={{position: 'absolute', left: 1120, top: 220, ...appear(f, at('model'))}}>
				<Big size={34} color="#ffd23f">Seismic waves → inside the Earth</Big>
			</div>
		</AbsoluteFill>
	);
};
