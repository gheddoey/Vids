// B-roll inserts (macro close-ups of objects) for the Antwerp remake. Each is a full 1080×1920 illustration
// with layered depth (blurred background plate, sharp hero object, foreground bits) and a slow camera drift.
import React from 'react';
import {ease, onTwos} from '../toon/Toon';
import {rnd} from '../toon/Actors';
import {Head, mix, OUTL, REST} from '../real/Person';
import {LEO} from '../real/cast';
import {Diamond, Sandwich, Flies} from '../antwerp/props';

const SC = '"Alegreya SC", serif';
const SANS = '"Alegreya Sans", sans-serif';
const COND = '"Oswald", sans-serif';
const SLAB = '"Ultra", serif';
const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** Layered insert frame: bg (blurred), mid (sharp), fg; camera pushes from z0 to z1 over n frames. */
const Frame: React.FC<{f: number; n: number; z0?: number; z1?: number; dx?: number; dy?: number; rot?: number; bg: React.ReactNode; fg?: React.ReactNode; blur?: number; children: React.ReactNode}> = ({f, n, z0 = 1, z1 = 1.08, dx = 0, dy = 0, rot = 0, bg, fg, blur = 10, children}) => {
	const k = ease(f / n, 'io');
	const z = z0 + (z1 - z0) * k;
	const tr = (d: number) => `translate(540 960) scale(${1 + (z - 1) * d}) rotate(${rot * k * d}) translate(${-540 + dx * k * d} ${-960 + dy * k * d})`;
	return (
		<div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: `blur(${blur}px)`}}>
				<g transform={tr(0.5)}>{bg}</g>
			</svg>
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<g transform={tr(1)}>{children}</g>
			</svg>
			{fg && (
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, filter: 'blur(6px)'}}>
					<g transform={tr(1.4)}>{fg}</g>
				</svg>
			)}
		</div>
	);
};
const Glove: React.FC<{c?: string}> = ({c = '#1c1c20'}) => (
	<g>
		<path d="M-70,0 Q-90,-120 -40,-170 L60,-170 Q100,-120 80,0Z" fill={c} stroke={OUTL} strokeWidth={8} />
		{[-50, -15, 20, 55].map((x, i) => <rect key={x} x={x - 18} y={-250 - (i === 1 || i === 2 ? 20 : 0)} width={36} height={100} rx={18} fill={c} stroke={OUTL} strokeWidth={7} />)}
		<path d="M-60,-130 Q-120,-150 -130,-90" stroke={OUTL} strokeWidth={46} strokeLinecap="round" fill="none" />
		<path d="M-60,-130 Q-120,-150 -130,-90" stroke={c} strokeWidth={30} strokeLinecap="round" fill="none" />
		<path d="M-40,-60 Q0,-80 50,-60" stroke="rgba(255,255,255,0.15)" strokeWidth={8} fill="none" />
	</g>
);
const Finger: React.FC<{c?: string}> = ({c = '#e2b48e'}) => (
	<g>
		<path d="M-60,600 L-50,40 Q-50,0 0,0 Q50,0 50,40 L60,600Z" fill={c} stroke={OUTL} strokeWidth={9} />
		<path d="M-30,30 Q0,10 30,30 L26,80 Q0,90 -26,80Z" fill={mix(c, '#fff', 0.35)} stroke={mix(c, '#000', 0.3)} strokeWidth={3} />
		{[160, 200].map((y) => <path key={y} d={`M-36,${y} q36,10 72,0`} stroke={mix(c, '#000', 0.3)} strokeWidth={4} fill="none" />)}
		<path d="M-60,300 L-80,620 L80,620 L60,300Z" fill="#6e737c" stroke={OUTL} strokeWidth={9} />
		<path d="M-62,330 L62,330" stroke="#a8c4e0" strokeWidth={22} />
	</g>
);

// ---------------------------------------------------------------- forest: bite marks + tweezers
export const IBite: React.FC<{f: number}> = ({f}) => {
	const tw = clamp((f - 30) / 30);
	return (
		<Frame f={f} n={77} z0={1.05} z1={1.2} dy={-80} bg={
			<g>
				<rect width={1080} height={1920} fill="#1a1612" />
				{Array.from({length: 120}, (_, i) => <ellipse key={i} cx={rnd(i) * 1080} cy={rnd(i + 5) * 1920} rx={30 + rnd(i + 2) * 40} ry={14 + rnd(i) * 12} fill={['#3a2a1c', '#5a3a1c', '#2a2016', '#6a4420'][i % 4]} transform={`rotate(${rnd(i + 7) * 180} ${rnd(i) * 1080} ${rnd(i + 5) * 1920})`} />)}
				<circle cx={540} cy={1000} r={700} fill="url(#glowW)" opacity={0.45} />
			</g>
		}>
			<g transform="translate(560 1180) scale(3.2)">
				<Sandwich />
				<Flies f={f} n={4} r={150} cy={-170} />
			</g>
			{/* gloved tweezers come in */}
			<g transform={`translate(${900 - tw * 220} ${520 + tw * 160}) rotate(-35)`}>
				<path d="M0,0 L-30,420 M18,0 L-6,420" stroke="#c9c9d0" strokeWidth={14} strokeLinecap="round" />
				<path d="M0,0 L-30,420 M18,0 L-6,420" stroke={OUTL} strokeWidth={3} fill="none" opacity={0.6} />
				<g transform="translate(10 -200) rotate(180)">
					<Glove c="#3a6aa8" />
				</g>
			</g>
		</Frame>
	);
};

// ---------------------------------------------------------------- street name plate on a brick wall (in-world location naming)
export const IStreetSign: React.FC<{f: number}> = ({f}) => (
	<Frame f={f} n={20} z0={1.12} z1={1.0} dx={30} bg={<rect width={1080} height={1920} fill="#9a5a40" />} blur={0}>
		<rect width={1080} height={1920} fill="#9a5a40" />
		{Array.from({length: 40}, (_, r) =>
			Array.from({length: 7}, (_, c) => <rect key={`${r}${c}`} x={-80 + c * 180 + (r % 2) * 90} y={r * 50} width={172} height={44} rx={4} fill={['#a8603f', '#94523a', '#b06a48', '#8a4c36'][(r * 7 + c) % 4]} />),
		)}
		<g transform="translate(540 900) rotate(-2)">
			<rect x={-470} y={-160} width={940} height={320} rx={30} fill="#1e3a78" stroke="#eef" strokeWidth={14} />
			<rect x={-446} y={-136} width={892} height={272} rx={20} fill="none" stroke="#eef" strokeWidth={5} />
			<text x={0} y={-30} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={110} fill="#f4f6fa" letterSpacing={4}>
				DIAMANTKWARTIER
			</text>
			<text x={0} y={80} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={62} fill="#f4f6fa" letterSpacing={8}>
				ANTWERPEN
			</text>
			{[-430, 430].map((x) => [-120, 120].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={10} fill="#c9ccd6" stroke={OUTL} strokeWidth={3} />))}
			<path d="M-400,-120 L-300,-140" stroke="#fff" strokeWidth={8} opacity={0.35} />
		</g>
		{/* rust streaks + snow on top edge */}
		<path d="M140,1060 q10,60 0,120 M900,1060 q-6,40 4,90" stroke="#5a3a2a" strokeWidth={8} opacity={0.5} />
		<path d="M80,740 Q540,700 1000,740 L1000,760 Q540,730 80,760Z" fill="#f2f4f8" />
		{/* a security camera peeking in */}
		<g transform="translate(900 380) rotate(20)">
			<rect x={-160} y={-50} width={240} height={100} rx={14} fill="#e8e8ea" stroke={OUTL} strokeWidth={8} />
			<circle cx={-160} cy={0} r={40} fill="#2a2d33" stroke={OUTL} strokeWidth={8} />
			<circle cx={60} cy={-20} r={10} fill="#ff3a3a" opacity={onTwos(f) % 20 < 10 ? 1 : 0.3} />
		</g>
		{Array.from({length: 30}, (_, i) => <circle key={i} cx={(rnd(i) * 1100 + Math.sin(f / 10 + i) * 20) % 1080} cy={(rnd(i + 3) * 1920 + f * 9) % 1920} r={6 + (i % 3) * 3} fill="#fff" opacity={0.8} />)}
	</Frame>
);

/** Newspaper stand with the dated front page (in-world "2003"). */
export const INewspaper: React.FC<{f: number}> = ({f}) => (
	<Frame f={f} n={36} z0={1.0} z1={1.1} dy={-40} bg={
		<g>
			<rect width={1080} height={1920} fill="#9fb0c0" />
			<rect x={0} y={900} width={1080} height={1020} fill="#6a6058" />
			{[0, 1, 2].map((i) => <rect key={i} x={i * 380} y={200} width={330} height={700} fill={['#a8563e', '#8e4a36', '#b5683e'][i]} />)}
		</g>
	}>
		<g transform="translate(540 1050)">
			<rect x={-360} y={-520} width={720} height={1100} rx={16} fill="#2f6e4a" stroke={OUTL} strokeWidth={10} />
			<rect x={-320} y={-480} width={640} height={540} fill="#cfe3ea" stroke={OUTL} strokeWidth={8} opacity={0.9} />
			<g transform="rotate(-3)">
				<rect x={-280} y={-450} width={560} height={480} fill="#f4f0e4" stroke={OUTL} strokeWidth={6} />
				<text x={0} y={-370} textAnchor="middle" fontFamily={SLAB} fontSize={66} fill="#1a1a1a">
					DE GAZET
				</text>
				<line x1={-250} y1={-345} x2={250} y2={-345} stroke="#1a1a1a" strokeWidth={4} />
				<text x={0} y={-312} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={30} fill="#333">
					ZATERDAG 15 FEBRUARI 2003
				</text>
				<text x={0} y={-240} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={54} fill="#1a1a1a">
					WINTER GRIPS ANTWERP
				</text>
				<rect x={-250} y={-210} width={240} height={180} fill="#b8b4aa" />
				{Array.from({length: 7}, (_, i) => <line key={i} x1={10} y1={-200 + i * 26} x2={250} y2={-200 + i * 26} stroke="#888" strokeWidth={8} />)}
				{Array.from({length: 4}, (_, i) => <line key={i} x1={-250} y1={0 + i * 0} x2={-250} y2={0} />)}
			</g>
			<rect x={-300} y={110} width={600} height={60} fill="#1f4a32" stroke={OUTL} strokeWidth={5} />
			<text x={0} y={155} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={40} fill="#e8d9a8" letterSpacing={6}>
				KRANTEN · 1 €
			</text>
			<rect x={-60} y={240} width={120} height={30} rx={8} fill="#c9a24a" stroke={OUTL} strokeWidth={5} />
		</g>
		{Array.from({length: 40}, (_, i) => <circle key={i} cx={(rnd(i) * 1100 + Math.sin(f / 10 + i) * 20) % 1080} cy={(rnd(i + 3) * 1920 + f * 8) % 1920} r={5 + (i % 3) * 3} fill="#fff" opacity={0.8} />)}
	</Frame>
);

// ---------------------------------------------------------------- elevator panel, finger presses −2
export const IElevator: React.FC<{f: number}> = ({f}) => {
	const press = clamp((f - 14) / 8);
	const lit = f > 20;
	return (
		<Frame f={f} n={48} z0={1.0} z1={1.12} bg={<rect width={1080} height={1920} fill="#5a4030" />}>
			<rect width={1080} height={1920} fill="#7a5638" />
			<rect x={240} y={260} width={600} height={1400} rx={30} fill="#c9a24a" stroke={OUTL} strokeWidth={12} />
			<rect x={270} y={290} width={540} height={1340} rx={22} fill="#d9b45a" />
			<rect x={340} y={340} width={400} height={150} rx={14} fill="#140c08" stroke={OUTL} strokeWidth={8} />
			<text x={540} y={450} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={110} fill="#ff8a3a">
				{lit ? '−2' : '0'}
			</text>
			{['4', '3', '2', '1', '0', '−1', '−2'].map((t, i) => {
				const y = 600 + i * 150;
				const on = t === '−2' && lit;
				return (
					<g key={t}>
						<circle cx={540} cy={y} r={58} fill={on ? '#ffd36a' : '#efe6cc'} stroke={OUTL} strokeWidth={8} />
						{on && <circle cx={540} cy={y} r={110} fill="url(#glowW)" />}
						<text x={540} y={y + 22} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={60} fill={OUTL}>
							{t}
						</text>
						<text x={680} y={y + 18} fontFamily={SANS} fontWeight={700} fontSize={34} fill="#5a3a12">
							{t === '−2' ? 'KLUIS' : t === '0' ? 'HAL' : ''}
						</text>
					</g>
				);
			})}
			<path d="M300,320 L360,1600" stroke="#fff3c8" strokeWidth={14} opacity={0.4} />
			<g transform={`translate(${560 + (1 - press) * 160} ${1500 + (1 - press) * 260 - press * 10}) rotate(-8)`}>
				<Finger />
			</g>
		</Frame>
	);
};

// ---------------------------------------------------------------- combination dial ECU
export const IDial: React.FC<{f: number}> = ({f}) => (
	<Frame f={f} n={40} z0={1.25} z1={1.05} rot={-4} bg={<rect width={1080} height={1920} fill="#3a3d44" />} blur={0}>
		<rect width={1080} height={1920} fill="#8a8e96" />
		<circle cx={540} cy={960} r={760} fill="#a4a9b2" stroke={OUTL} strokeWidth={12} />
		<circle cx={540} cy={960} r={420} fill="#2a2d33" stroke={OUTL} strokeWidth={14} />
		<g transform={`rotate(${f * 9} 540 960)`}>
			{Array.from({length: 100}, (_, i) => (
				<line key={i} x1={540} y1={560} x2={540} y2={i % 10 ? 600 : 630} stroke="#eee" strokeWidth={i % 10 ? 4 : 8} transform={`rotate(${i * 3.6} 540 960)`} />
			))}
			{Array.from({length: 10}, (_, i) => (
				<text key={i} x={540} y={680} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={48} fill="#eee" transform={`rotate(${i * 36} 540 960)`}>
					{i * 10}
				</text>
			))}
			<circle cx={540} cy={960} r={200} fill="#c9a24a" stroke={OUTL} strokeWidth={12} />
			<rect x={520} y={780} width={40} height={140} rx={16} fill="#a8822a" stroke={OUTL} strokeWidth={8} />
		</g>
		<path d="M540,500 l-30,-60 l60,0Z" fill="#ff3a3a" stroke={OUTL} strokeWidth={6} />
		<path d="M260,700 Q400,520 640,500" stroke="#fff" strokeWidth={22} opacity={0.3} fill="none" strokeLinecap="round" />
	</Frame>
);

// ---------------------------------------------------------------- tenant ID badge clipped to a lapel (names Leo in-world)
export const IBadge: React.FC<{f: number}> = ({f}) => {
	const clip = clamp((f - 4) / 12);
	return (
		<Frame f={f} n={64} z0={1.0} z1={1.1} dy={-30} bg={<rect width={1080} height={1920} fill="#6e737c" />} blur={0}>
			<rect width={1080} height={1920} fill="#6e737c" />
			{Array.from({length: 24}, (_, i) => <line key={i} x1={i * 48} y1={0} x2={i * 48} y2={1920} stroke="#7f848e" strokeWidth={4} />)}
			<path d="M-60,0 L250,0 L150,1920 L-60,1920Z" fill="#a8c4e0" stroke={OUTL} strokeWidth={10} />
			<path d="M40,0 L180,0 L150,900 L90,1000 L30,900Z" fill="#7a2030" stroke={OUTL} strokeWidth={8} strokeLinejoin="round" />
			<path d="M80,40 L70,860" stroke="#9a3a4a" strokeWidth={8} />
			<path d="M250,0 L420,0 L250,1920 L150,1920Z" fill="#5a5e66" stroke={OUTL} strokeWidth={10} strokeLinejoin="round" />
			<g transform={`translate(${720 - (1 - clip) * 300} ${1050 + (1 - clip) * 500}) rotate(${4 - (1 - clip) * 12})`}>
				<rect x={-60} y={-470} width={120} height={70} rx={10} fill="#c4c9d0" stroke={OUTL} strokeWidth={7} />
				<rect x={-300} y={-420} width={600} height={820} rx={34} fill="#f6f6f2" stroke={OUTL} strokeWidth={10} />
				<rect x={-300} y={-420} width={600} height={150} rx={34} fill="#1d2630" />
				<rect x={-300} y={-300} width={600} height={30} fill="#1d2630" />
				<text x={0} y={-320} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={58} fill="#e6e8ec" letterSpacing={6}>
					DIAMOND CENTRE
				</text>
				<rect x={-250} y={-230} width={240} height={300} fill="#c9d6e0" stroke={OUTL} strokeWidth={6} />
				<g transform="translate(-130 -60) scale(1.15)">
					<Head look={LEO} p={{...REST, turn: 0.15, mouth: 'smirk'}} />
				</g>
				<text x={30} y={-170} fontFamily={COND} fontWeight={700} fontSize={40} fill="#b8343c">
					TENANT
				</text>
				<text x={30} y={-110} fontFamily={SANS} fontWeight={700} fontSize={36} fill="#1a1a1a">
					NOTARBARTOLO
				</text>
				<text x={30} y={-66} fontFamily={SANS} fontWeight={700} fontSize={34} fill="#1a1a1a">
					Leonardo
				</text>
				<text x={30} y={-10} fontFamily={SANS} fontSize={28} fill="#444">
					Office 4.12
				</text>
				<text x={30} y={30} fontFamily={SANS} fontSize={28} fill="#444">
					Access: VAULT −2
				</text>
				{Array.from({length: 40}, (_, i) => <rect key={i} x={-250 + i * 12.5} y={140} width={i % 3 ? 5 : 9} height={150} fill="#1a1a1a" />)}
				<path d="M-280,-400 L-160,-400 L-260,380 L-290,380Z" fill="#fff" opacity={0.25} />
			</g>
		</Frame>
	);
};

// ---------------------------------------------------------------- lease contract being signed
export const ILease: React.FC<{f: number}> = ({f}) => {
	const sig = clamp((f - 4) / 26);
	const stamp = f > 32 ? clamp((f - 32) / 4) : 0;
	return (
		<Frame f={f} n={42} z0={1.0} z1={1.1} rot={2} bg={<rect width={1080} height={1920} fill="#6b3f27" />} blur={0}>
			<rect width={1080} height={1920} fill="#6b3f27" />
			{Array.from({length: 14}, (_, i) => <path key={i} d={`M0,${i * 140 + 40} q540,${(i % 2 ? 30 : -30)} 1080,0`} stroke="#5b3421" strokeWidth={8} fill="none" />)}
			<g transform="translate(540 980) rotate(-5)">
				<rect x={-420} y={-700} width={840} height={1200} fill="rgba(0,0,0,0.35)" transform="translate(16 16)" />
				<rect x={-420} y={-700} width={840} height={1200} fill="#faf6ea" stroke={OUTL} strokeWidth={6} />
				<text x={0} y={-590} textAnchor="middle" fontFamily={SC} fontWeight={700} fontSize={58} fill="#1a1a1a">
					Huurovereenkomst
				</text>
				<text x={0} y={-530} textAnchor="middle" fontFamily={SC} fontSize={34} fill="#444">
					Lease · Office 4.12 · Diamond Centre
				</text>
				{Array.from({length: 13}, (_, i) => <line key={i} x1={-350} y1={-450 + i * 50} x2={i % 4 === 3 ? 100 : 350} y2={-450 + i * 50} stroke="#9a9488" strokeWidth={9} />)}
				<line x1={-350} y1={330} x2={150} y2={330} stroke="#333" strokeWidth={4} />
				<text x={-350} y={380} fontFamily={SANS} fontSize={30} fill="#555">
					Tenant / Huurder
				</text>
				<path d="M-330,310 q30,-90 50,-10 q10,40 40,-50 q20,-50 30,30 q20,-40 50,-20 q30,20 60,-30 q20,20 50,-10 q30,10 70,-30 q40,40 90,-10" stroke="#1a2a6a" strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray={1200} strokeDashoffset={1200 * (1 - sig)} />
				<text x={-200} y={440} fontFamily={SANS} fontWeight={700} fontSize={34} fill="#333" opacity={sig}>
					L. NOTARBARTOLO
				</text>
				{stamp > 0 && (
					<g transform={`translate(240 220) rotate(-14) scale(${1.6 - stamp * 0.6})`} opacity={stamp}>
						<circle r={110} fill="none" stroke="#b8343c" strokeWidth={10} />
						<circle r={88} fill="none" stroke="#b8343c" strokeWidth={4} />
						<text y={14} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={46} fill="#b8343c">
							APPROVED
						</text>
					</g>
				)}
			</g>
			{/* pen */}
			<g transform={`translate(${210 + sig * 520} ${1290 - Math.sin(sig * 30) * 30}) rotate(-35)`}>
				<rect x={-18} y={-520} width={36} height={500} rx={14} fill="#1a1a1a" stroke={OUTL} strokeWidth={6} />
				<rect x={-18} y={-520} width={36} height={60} fill="#c9a24a" />
				<path d="M-18,-20 L0,40 L18,-20Z" fill="#c9a24a" stroke={OUTL} strokeWidth={5} />
			</g>
		</Frame>
	);
};

// ---------------------------------------------------------------- tear-off calendar 2001 → 2003
export const ICalendar: React.FC<{f: number}> = ({f}) => {
	const yrs = ['2001', '2002', '2003'];
	const idx = Math.min(2, Math.floor(f / 11));
	const tear = f >= 22 ? 0 : clamp((f % 11) / 7);
	return (
		<Frame f={f} n={34} z0={1.0} z1={1.08} bg={<rect width={1080} height={1920} fill="#e3dccb" />} blur={0}>
			<rect width={1080} height={1920} fill="#e3dccb" />
			{Array.from({length: 30}, (_, i) => <rect key={i} x={0} y={i * 70} width={1080} height={2} fill="#d3cbb8" />)}
			<g transform="translate(540 960)">
				<circle cx={0} cy={-560} r={20} fill="#555" />
				<rect x={-360} y={-520} width={720} height={160} rx={12} fill="#b8343c" stroke={OUTL} strokeWidth={8} />
				<text x={0} y={-410} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={90} fill="#fff" letterSpacing={8}>
					FEBRUARI
				</text>
				{idx < 2 && (
					<g>
						<rect x={-360} y={-370} width={720} height={820} fill="#f8f6f0" stroke={OUTL} strokeWidth={8} />
						<text x={0} y={140} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={300} fill="#1a1a1a">
							{yrs[idx + 1]}
						</text>
					</g>
				)}
				<g transform={`translate(${tear * 300} ${tear * 600}) rotate(${tear * 40})`} opacity={1 - tear * 0.6}>
					<rect x={-360} y={-370} width={720} height={820} fill="#fbfaf6" stroke={OUTL} strokeWidth={8} />
					<text x={0} y={140} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={300} fill={idx === 2 ? '#b8343c' : '#1a1a1a'}>
						{yrs[idx]}
					</text>
					<path d="M-360,-370 q40,20 80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0" stroke={OUTL} strokeWidth={4} fill="none" />
				</g>
			</g>
		</Frame>
	);
};

// ---------------------------------------------------------------- pen camera on the lapel
export const IPen: React.FC<{f: number}> = ({f}) => (
	<Frame f={f} n={18} z0={1.0} z1={1.15} bg={<rect width={1080} height={1920} fill="#5a5e66" />} blur={0}>
		<rect width={1080} height={1920} fill="#6e737c" />
		{Array.from({length: 24}, (_, i) => <line key={i} x1={i * 48} y1={0} x2={i * 48 - 200} y2={1920} stroke="#7f848e" strokeWidth={4} />)}
		<path d="M0,700 Q540,760 1080,700 L1080,1100 Q540,1160 0,1100Z" fill="#5f646c" stroke={OUTL} strokeWidth={10} />
		<path d="M0,700 Q540,760 1080,700" stroke="#80858e" strokeWidth={10} fill="none" />
		<g transform="translate(560 960) rotate(-6)">
			<rect x={-50} y={-640} width={100} height={700} rx={40} fill="#1a1a1c" stroke={OUTL} strokeWidth={10} />
			<rect x={-50} y={-560} width={100} height={60} fill="#c9a24a" />
			<rect x={40} y={-600} width={36} height={340} rx={10} fill="#c9a24a" stroke={OUTL} strokeWidth={6} />
			<circle cx={0} cy={-380} r={26} fill="#0a0a10" stroke="#555" strokeWidth={6} />
			<circle cx={-8} cy={-388} r={8} fill="#6af" />
			<circle cx={0} cy={-300} r={12} fill="#ff2a2a" opacity={Math.floor(f / 6) % 2 ? 1 : 0.2} />
			<circle cx={0} cy={-300} r={40} fill="#ff2a2a" opacity={Math.floor(f / 6) % 2 ? 0.25 : 0} />
		</g>
	</Frame>
);

// ---------------------------------------------------------------- Saturday night: clock + day plate
export const IClock: React.FC<{f: number}> = ({f}) => (
	<Frame f={f} n={32} z0={1.0} z1={1.1} bg={<rect width={1080} height={1920} fill="#1a1e28" />} blur={0}>
		<rect width={1080} height={1920} fill="#20242e" />
		<rect x={0} y={1300} width={1080} height={620} fill="#161a22" />
		<g transform="translate(540 820)">
			<circle r={380} fill="#f2efe6" stroke="#2a2d33" strokeWidth={30} />
			<circle r={380} fill="none" stroke={OUTL} strokeWidth={8} />
			{Array.from({length: 60}, (_, i) => <line key={i} x1={0} y1={-340} x2={0} y2={i % 5 ? -320 : -290} stroke="#222" strokeWidth={i % 5 ? 4 : 10} transform={`rotate(${i * 6})`} />)}
			<line x1={0} y1={0} x2={0} y2={-190} stroke="#111" strokeWidth={20} strokeLinecap="round" transform={`rotate(${359})`} />
			<line x1={0} y1={0} x2={0} y2={-280} stroke="#111" strokeWidth={12} strokeLinecap="round" transform={`rotate(${348 + Math.floor(f / 30) * 6})`} />
			<line x1={0} y1={30} x2={0} y2={-300} stroke="#c0242f" strokeWidth={5} transform={`rotate(${f * 6})`} />
			<circle r={22} fill="#111" />
			<circle cx={0} cy={0} r={520} fill="url(#glowW)" opacity={0.15} />
		</g>
		<g transform="translate(540 1480)">
			<rect x={-300} y={-80} width={600} height={160} rx={16} fill="#3a2a1a" stroke={OUTL} strokeWidth={8} />
			<text x={0} y={30} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={84} fill="#ffcf7a" letterSpacing={8}>
				ZATERDAG
			</text>
		</g>
	</Frame>
);

// ---------------------------------------------------------------- diamonds pour into a duffel
export const IDuffel: React.FC<{f: number}> = ({f}) => (
	<Frame f={f} n={34} z0={1.0} z1={1.12} dy={40} bg={<rect width={1080} height={1920} fill="#2a2016" />} blur={0}>
		<rect width={1080} height={1920} fill="#3a2e20" />
		{Array.from({length: 8}, (_, r) => Array.from({length: 6}, (_, c) => <rect key={`${r}${c}`} x={c * 190 - 40} y={r * 150} width={180} height={140} fill="#b8903a" stroke="#5a4a2a" strokeWidth={6} />))}
		<g transform="translate(540 1400)">
			<path d="M-420,-200 Q-460,300 -380,420 L380,420 Q460,300 420,-200 Q0,-120 -420,-200Z" fill="#1c1c22" stroke={OUTL} strokeWidth={12} />
			<path d="M-420,-200 Q0,-280 420,-200 Q0,-120 -420,-200Z" fill="#0a0a0e" stroke={OUTL} strokeWidth={8} />
			<path d="M-380,-150 Q-300,-480 -160,-470" stroke="#2a2a30" strokeWidth={40} fill="none" strokeLinecap="round" />
			<path d="M-300,100 L300,100" stroke="#3a3a44" strokeWidth={14} />
			{Array.from({length: 14}, (_, i) => <g key={i} transform={`translate(${-200 + rnd(i) * 400} ${-220 + rnd(i + 3) * 60}) scale(0.9)`}><Diamond tw={i % 4 === 0 ? 1 : 0} /></g>)}
		</g>
		{Array.from({length: 22}, (_, i) => {
			const t = ((f * 1.3 + i * 7) % 40) / 40;
			return (
				<g key={i} transform={`translate(${520 + (rnd(i) - 0.5) * 160} ${300 + t * 1000}) rotate(${t * 400 + i * 30}) scale(${0.9 + rnd(i) * 0.6})`}>
					<Diamond c={['#bfeaff', '#e6f6ff', '#d0f0ff'][i % 3]} tw={i % 5 === 0 ? 1 : 0} />
				</g>
			);
		})}
		<g transform="translate(470 240) rotate(170)">
			<Glove />
		</g>
	</Frame>
);

// ---------------------------------------------------------------- insurance claim stamped
export const IClaim: React.FC<{f: number}> = ({f}) => {
	const st = clamp((f - 26) / 5);
	return (
		<Frame f={f} n={50} z0={1.0} z1={1.08} rot={-2} bg={<rect width={1080} height={1920} fill="#3a4a5a" />} blur={0}>
			<rect width={1080} height={1920} fill="#46566a" />
			<g transform="translate(540 820) rotate(4)">
				<rect x={-440} y={-760} width={880} height={1400} fill="#fdfbf4" stroke={OUTL} strokeWidth={6} />
				<rect x={-440} y={-760} width={880} height={140} fill="#2f4a7a" />
				<text x={0} y={-670} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={64} fill="#fff" letterSpacing={6}>
					INSURANCE CLAIM
				</text>
				<text x={-380} y={-540} fontFamily={SANS} fontWeight={700} fontSize={34} fill="#555">
					Location: Diamond Centre, vault −2
				</text>
				<text x={-380} y={-480} fontFamily={SANS} fontWeight={700} fontSize={34} fill="#555">
					Date: 17-02-2003
				</text>
				<text x={-380} y={-420} fontFamily={SANS} fontWeight={700} fontSize={34} fill="#555">
					Boxes opened: 123 of 160
				</text>
				{Array.from({length: 7}, (_, i) => <line key={i} x1={-380} y1={-340 + i * 50} x2={380} y2={-340 + i * 50} stroke="#c8c2b4" strokeWidth={8} />)}
				<rect x={-380} y={-20} width={760} height={240} fill="#f3eedc" stroke={OUTL} strokeWidth={5} />
				<text x={0} y={40} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={38} fill="#555">
					ESTIMATED LOSS
				</text>
				<text x={0} y={170} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={120} fill="#1a1a1a">
					$100,000,000
				</text>
				{st > 0 && (
					<g transform={`translate(180 -250) rotate(-16) scale(${1.8 - st * 0.8})`} opacity={st}>
						<rect x={-260} y={-80} width={520} height={160} rx={16} fill="none" stroke="#b8343c" strokeWidth={14} />
						<text y={34} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={96} fill="#b8343c" letterSpacing={6}>
							STOLEN
						</text>
					</g>
				)}
			</g>
		</Frame>
	);
};

// ---------------------------------------------------------------- DNA printout match
export const IDNA: React.FC<{f: number}> = ({f}) => {
	const slide = clamp(f / 20);
	const m = clamp((f - 22) / 6);
	const bands = Array.from({length: 18}, (_, i) => ({y: -560 + i * 64 + rnd(i) * 30, w: 60 + rnd(i + 9) * 80}));
	return (
		<Frame f={f} n={35} z0={1.0} z1={1.1} bg={<rect width={1080} height={1920} fill="#1e2a2a" />} blur={0}>
			<rect width={1080} height={1920} fill="#d8e2e2" />
			<rect x={0} y={1500} width={1080} height={420} fill="#b8c8c8" />
			{[-1, 1].map((sd) => (
				<g key={sd} transform={`translate(${540 + sd * (220 + (1 - slide) * 200)} 900)`}>
					<rect x={-170} y={-680} width={340} height={1300} rx={10} fill="#1a1e22" stroke={OUTL} strokeWidth={8} />
					<text x={0} y={-610} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={44} fill="#e8e8e8" letterSpacing={4}>
						{sd < 0 ? 'SANDWICH' : 'SUSPECT'}
					</text>
					{bands.map((b, i) => <rect key={i} x={-b.w} y={b.y} width={b.w * 2} height={20} rx={8} fill={['#5ad0ff', '#ff6a8a', '#7aff9a', '#ffd06a'][i % 4]} opacity={0.9} />)}
				</g>
			))}
			{m > 0 &&
				bands.map((b, i) => <line key={i} x1={540 - 220 + b.w} y1={900 + b.y + 10} x2={540 + 220 - b.w} y2={900 + b.y + 10} stroke="#ffffff" strokeWidth={4} opacity={m * 0.8} strokeDasharray="10 8" />)}
			{m > 0 && (
				<g transform={`translate(540 1700) scale(${0.6 + 0.4 * m})`} opacity={m}>
					<rect x={-260} y={-90} width={520} height={180} rx={20} fill="#b8343c" stroke={OUTL} strokeWidth={10} />
					<text y={34} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={110} fill="#fff" letterSpacing={10}>
						MATCH
					</text>
				</g>
			)}
		</Frame>
	);
};

// ---------------------------------------------------------------- mugshot with placard (names him in-world)
export const IMugshot: React.FC<{f: number}> = ({f}) => {
	const flash = f >= 4 && f < 8 ? 1 - (f - 4) / 4 : 0;
	return (
		<Frame f={f} n={38} z0={1.06} z1={1.0} bg={<rect width={1080} height={1920} fill="#c9cfd6" />} blur={0}>
			<rect width={1080} height={1920} fill="#cfd5dc" />
			{Array.from({length: 14}, (_, i) => (
				<g key={i}>
					<line x1={0} y1={200 + i * 100} x2={1080} y2={200 + i * 100} stroke="#7a8088" strokeWidth={i % 2 ? 3 : 7} />
					{i % 2 === 0 && (
						<text x={40} y={190 + i * 100} fontFamily={COND} fontWeight={700} fontSize={40} fill="#5a6068">
							{`${200 - i * 5}`}
						</text>
					)}
				</g>
			))}
			<g transform="translate(540 1000) scale(4.2)">
				<path d="M-170,260 Q-160,120 -40,98 L40,98 Q160,120 170,260Z" fill="#6e737c" stroke={OUTL} strokeWidth={3} />
				<path d="M-24,96 L0,130 L24,96Z" fill="#a8c4e0" stroke={OUTL} strokeWidth={2} />
				<rect x={-30} y={70} width={60} height={34} fill="#d6a882" stroke={OUTL} strokeWidth={2.4} />
				<Head look={LEO} p={{...REST, turn: 0, mouth: 'frown', eyes: 'half', brow: 0.4}} f={f} />
			</g>
			<g transform="translate(540 1600)">
				<rect x={-360} y={-140} width={720} height={280} fill="#111" stroke="#444" strokeWidth={8} />
				<text x={0} y={-50} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={80} fill="#f2f2f2" letterSpacing={4}>
					NOTARBARTOLO L.
				</text>
				<text x={0} y={50} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={58} fill="#f2f2f2" letterSpacing={6}>
					POLITIE ANTWERPEN
				</text>
				<text x={0} y={120} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={44} fill="#ffcf5a" letterSpacing={8}>
					21 · 02 · 2003
				</text>
			</g>
			{flash > 0 && <rect width={1080} height={1920} fill="#fff" opacity={flash} />}
		</Frame>
	);
};
