// Antwerp heist props: drawn at base y = 0 (stand on the ground) unless noted. Ink outlines, flat shading + highlight.
import React from 'react';
import {INK, onTwos} from '../toon/Toon';
import {rnd} from '../toon/Actors';

export const SIGNF = '"Lilita One", sans-serif';
const sh = (o = 0.18) => `rgba(10,5,15,${o})`;

/** Half-eaten salami sandwich (hero prop). Centred, base at y=0. */
export const Sandwich: React.FC<{s?: number; glint?: number}> = ({s = 1, glint = 0}) => (
	<g transform={`scale(${s})`}>
		<ellipse cx={0} cy={4} rx={190} ry={26} fill={sh(0.3)} />
		{/* bottom bread */}
		<path d="M-180,0 Q-190,-40 -150,-46 L150,-46 Q190,-40 180,0 Q0,14 -180,0Z" fill="#d9a45a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
		{/* lettuce */}
		<path d="M-170,-44 q20,-24 40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 t40,0 L120,-40 L-170,-40Z" fill="#7cc04a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		{/* salami slices peeking */}
		{[-120, -40, 40].map((x, i) => (
			<g key={x}>
				<ellipse cx={x} cy={-58} rx={56} ry={16} fill="#b8343c" stroke={INK} strokeWidth={5} />
				{[0, 1, 2].map((k) => <circle key={k} cx={x - 22 + k * 20 + i * 3} cy={-60 + (k % 2) * 6} r={5} fill="#f3c1b8" />)}
			</g>
		))}
		{/* cheese corner */}
		<path d="M60,-70 L150,-70 L140,-52 L64,-52Z" fill="#f2c94e" stroke={INK} strokeWidth={5} />
		{/* top bread with a big bite missing on the right */}
		<path d="M-176,-74 Q-186,-150 -60,-160 Q60,-168 110,-140 Q86,-128 96,-110 Q70,-108 76,-88 Q60,-86 64,-72 Z" fill="#e3b06a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
		<path d="M-150,-120 Q-90,-150 -10,-148" stroke="#f6d9a0" strokeWidth={10} fill="none" strokeLinecap="round" />
		{[-130, -80, -30, 20].map((x, i) => <ellipse key={x} cx={x} cy={-128 + (i % 2) * 8} rx={6} ry={3} fill="#f8ebc8" />)}
		{/* bite marks */}
		<path d="M110,-140 Q86,-128 96,-110 Q70,-108 76,-88 Q60,-86 64,-72" stroke="#f8e6bf" strokeWidth={8} fill="none" />
		{glint > 0 && (
			<g opacity={glint}>
				<path d="M-60,-200 l12,-40 l12,40 l40,12 l-40,12 l-12,40 l-12,-40 l-40,-12Z" fill="#fff8cf" stroke={INK} strokeWidth={4} />
			</g>
		)}
	</g>
);

export const Flies: React.FC<{f: number; n?: number; r?: number; cx?: number; cy?: number}> = ({f, n = 5, r = 140, cx = 0, cy = -160}) => (
	<g>
		{Array.from({length: n}, (_, i) => {
			const t = onTwos(f) / 30;
			const x = cx + Math.sin(t * (2.1 + i) + i * 2) * r * (0.5 + rnd(i) * 0.6);
			const y = cy + Math.cos(t * (2.7 + i * 0.6) + i) * r * 0.45;
			return (
				<g key={i} transform={`translate(${x} ${y})`}>
					<ellipse cx={-6} cy={-8} rx={9} ry={5} fill="rgba(220,235,255,0.7)" stroke={INK} strokeWidth={2} transform={`rotate(${onTwos(f) % 4 ? -30 : 10})`} />
					<ellipse cx={6} cy={-8} rx={9} ry={5} fill="rgba(220,235,255,0.7)" stroke={INK} strokeWidth={2} transform={`rotate(${onTwos(f) % 4 ? 30 : -10})`} />
					<circle r={7} fill={INK} />
				</g>
			);
		})}
	</g>
);

export const TrashBag: React.FC<{s?: number; torn?: boolean; c?: string; seed?: number}> = ({s = 1, torn, c = '#26262e', seed = 1}) => (
	<g transform={`scale(${s})`}>
		<ellipse cx={0} cy={4} rx={150} ry={22} fill={sh(0.35)} />
		<path d={`M-130,0 Q-160,-120 -80,-${200 + seed * 10} Q-30,-230 0,-240 Q40,-232 90,-200 Q160,-120 130,0 Q0,16 -130,0Z`} fill={c} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
		<path d="M-20,-240 L-36,-290 L0,-268 L30,-296 L20,-240Z" fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
		<path d="M-90,-170 Q-110,-100 -90,-30" stroke="rgba(255,255,255,0.3)" strokeWidth={10} fill="none" strokeLinecap="round" />
		<path d="M20,-200 Q40,-120 30,-40" stroke="rgba(0,0,0,0.35)" strokeWidth={6} fill="none" />
		{torn && <path d="M60,-60 L110,-90 L100,-40 L130,-30 L90,-10Z" fill="#111" stroke={INK} strokeWidth={5} />}
	</g>
);

export const VHSTape: React.FC<{s?: number; label?: string}> = ({s = 1, label = 'VAULT'}) => (
	<g transform={`scale(${s})`}>
		<rect x={-110} y={-66} width={220} height={66} rx={6} fill="#1f1f24" stroke={INK} strokeWidth={6} />
		<rect x={-80} y={-56} width={160} height={30} fill="#f3efe3" stroke={INK} strokeWidth={3} />
		<text x={0} y={-34} textAnchor="middle" fontFamily='"Inter", sans-serif' fontWeight={800} fontSize={20} fill="#b8343c">
			{label}
		</text>
		<circle cx={-44} cy={-14} r={10} fill="#555" stroke={INK} strokeWidth={3} />
		<circle cx={44} cy={-14} r={10} fill="#555" stroke={INK} strokeWidth={3} />
	</g>
);
export const Envelope: React.FC<{s?: number; r?: number}> = ({s = 1, r = 0}) => (
	<g transform={`rotate(${r}) scale(${s})`}>
		<rect x={-100} y={-120} width={200} height={120} fill="#f1e7cf" stroke={INK} strokeWidth={6} />
		<path d="M-100,-120 L0,-56 L100,-120" fill="none" stroke={INK} strokeWidth={5} />
		<text x={0} y={-18} textAnchor="middle" fontFamily='"Inter", sans-serif' fontWeight={800} fontSize={17} fill="#2f4a7a">
			DIAMOND CENTRE
		</text>
		<rect x={52} y={-110} width={36} height={26} fill="#c0402a" />
	</g>
);
export const Diamond: React.FC<{s?: number; c?: string; tw?: number}> = ({s = 1, c = '#bfeaff', tw = 0}) => (
	<g transform={`scale(${s})`}>
		<path d="M-40,-60 L40,-60 L60,-38 L0,20 L-60,-38Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<path d="M-60,-38 L60,-38 M-40,-60 L-20,-38 L0,-60 L20,-38 L40,-60 M-20,-38 L0,20 L20,-38" fill="none" stroke="rgba(30,60,90,0.6)" strokeWidth={3} />
		<path d="M-34,-54 L-22,-42" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
		{tw > 0 && <path d="M30,-80 l6,-22 l6,22 l22,6 l-22,6 l-6,22 l-6,-22 l-22,-6Z" fill="#fff" opacity={tw} />}
	</g>
);
export const Hairspray: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<rect x={-26} y={-150} width={52} height={150} rx={10} fill="#e86aa0" stroke={INK} strokeWidth={5} />
		<rect x={-20} y={-110} width={40} height={50} fill="#fff" />
		<path d="M-16,-100 q16,-12 32,0" stroke="#e86aa0" strokeWidth={4} fill="none" />
		<rect x={-16} y={-176} width={32} height={28} rx={4} fill="#ddd" stroke={INK} strokeWidth={5} />
		<rect x={-4} y={-186} width={20} height={12} fill="#888" stroke={INK} strokeWidth={3} />
	</g>
);
export const TapeRoll: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<circle r={44} fill="#c8b48a" stroke={INK} strokeWidth={6} />
		<circle r={22} fill="#7a6a4a" stroke={INK} strokeWidth={4} />
	</g>
);
export const Key: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		<circle cx={0} cy={-40} r={34} fill="#d6b04a" stroke={INK} strokeWidth={6} />
		<circle cx={0} cy={-40} r={13} fill="#5a4a2a" stroke={INK} strokeWidth={4} />
		<rect x={-9} y={-8} width={18} height={150} fill="#d6b04a" stroke={INK} strokeWidth={6} />
		<path d="M9,90 L44,90 L44,108 L28,108 L28,124 L9,124Z" fill="#d6b04a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<path d="M-18,-62 Q-2,-74 14,-66" stroke="#fff6c4" strokeWidth={6} fill="none" strokeLinecap="round" />
	</g>
);

/** Wall-mounted sensors (centred on mount point). */
export const HeatSensor: React.FC<{on?: number; s?: number; fog?: number}> = ({on = 1, s = 1, fog = 0}) => (
	<g transform={`scale(${s})`}>
		{on > 0 && <path d="M0,40 L-260,520 L260,520Z" fill="url(#heatCone)" opacity={on * 0.6} />}
		<rect x={-70} y={-56} width={140} height={112} rx={18} fill="#f2f0ea" stroke={INK} strokeWidth={7} />
		<path d="M-50,10 Q0,70 50,10Z" fill="#c9d0d6" stroke={INK} strokeWidth={5} />
		{[-30, -10, 10, 30].map((x) => <line key={x} x1={x} y1={16} x2={x * 0.8} y2={40} stroke="rgba(0,0,0,0.25)" strokeWidth={3} />)}
		<circle cx={44} cy={-30} r={11} fill={on > 0 ? '#ff3a3a' : '#552222'} stroke={INK} strokeWidth={4} />
		{on > 0 && <circle cx={44} cy={-30} r={30} fill="#ff3a3a" opacity={0.25 * on} />}
		{fog > 0 && <path d="M-60,12 Q0,60 60,12 Q0,40 -60,12Z" fill="rgba(255,255,255,0.75)" opacity={fog} />}
	</g>
);
export const LightSensor: React.FC<{on?: number; s?: number; taped?: number}> = ({on = 1, s = 1, taped = 0}) => (
	<g transform={`scale(${s})`}>
		<rect x={-54} y={-54} width={108} height={108} rx={12} fill="#3a3d44" stroke={INK} strokeWidth={7} />
		<circle r={30} fill="#141a22" stroke={INK} strokeWidth={5} />
		<circle r={16} fill={on > 0 ? '#7fe3ff' : '#20323a'} />
		{on > 0 && <circle r={44} fill="#7fe3ff" opacity={0.25 * on} />}
		{taped > 0 && (
			<g opacity={Math.min(1, taped * 2)}>
				<rect x={-70} y={-24 * taped} width={140} height={48 * taped} fill="#c8b48a" stroke={INK} strokeWidth={4} transform="rotate(-8)" />
			</g>
		)}
	</g>
);
export const MagnetSensor: React.FC<{s?: number; field?: number; plate?: number}> = ({s = 1, field = 0, plate = 0}) => (
	<g transform={`scale(${s})`}>
		{field > 0 &&
			[40, 70, 100].map((r, i) => (
				<ellipse key={r} cx={0} cy={0} rx={r * 1.6} ry={r} fill="none" stroke="#6fd3ff" strokeWidth={5} strokeDasharray="14 10" opacity={field * (1 - i * 0.25)} />
			))}
		<rect x={-80} y={-34} width={74} height={68} rx={8} fill="#b8bcc4" stroke={INK} strokeWidth={6} />
		<rect x={6} y={-34} width={74} height={68} rx={8} fill="#b8bcc4" stroke={INK} strokeWidth={6} />
		<text x={-43} y={10} textAnchor="middle" fontFamily='"Inter", sans-serif' fontWeight={900} fontSize={30} fill="#c0242f">
			N
		</text>
		<text x={43} y={10} textAnchor="middle" fontFamily='"Inter", sans-serif' fontWeight={900} fontSize={30} fill="#2f5a8a">
			S
		</text>
		{plate > 0 && <rect x={-100} y={-50} width={200} height={100} rx={6} fill="#dfe3ea" stroke={INK} strokeWidth={6} opacity={Math.min(1, plate * 1.5)} transform={`translate(${(1 - plate) * 260} 0)`} />}
		{plate > 0 && <line x1={-80 + (1 - plate) * 260} y1={-36} x2={60 + (1 - plate) * 260} y2={-36} stroke="#fff" strokeWidth={8} opacity={0.8} />}
	</g>
);

/** The 3-ton vault door, front view, centred on its hub; r = door radius. */
export const VaultDoor: React.FC<{r?: number; dial?: number; open?: number; sliced?: number}> = ({r = 420, dial = 0, open = 0, sliced = 0}) => (
	<g>
		{/* frame */}
		<rect x={-r - 120} y={-r - 120} width={(r + 120) * 2} height={(r + 120) * 2} rx={30} fill="#5d6168" stroke={INK} strokeWidth={9} />
		<rect x={-r - 90} y={-r - 90} width={(r + 90) * 2} height={(r + 90) * 2} rx={24} fill="#4a4e55" stroke="#2a2d33" strokeWidth={6} />
		{Array.from({length: 16}, (_, i) => {
			const a = (i / 16) * Math.PI * 2;
			return <circle key={i} cx={Math.cos(a) * (r + 60)} cy={Math.sin(a) * (r + 60)} r={11} fill="#8a8e96" stroke={INK} strokeWidth={4} />;
		})}
		<circle r={r + 14} fill="#202226" />
		<g transform={`translate(${open * r * 1.2} 0) scale(${1 - open * 0.25} 1)`}>
			<circle r={r} fill="#9aa0a8" stroke={INK} strokeWidth={10} />
			<circle r={r * 0.92} fill="none" stroke="#c4c9d0" strokeWidth={10} />
			{Array.from({length: 24}, (_, i) => {
				const a = (i / 24) * Math.PI * 2;
				return <line key={i} x1={Math.cos(a) * r * 0.6} y1={Math.sin(a) * r * 0.6} x2={Math.cos(a) * r * 0.86} y2={Math.sin(a) * r * 0.86} stroke="rgba(0,0,0,0.12)" strokeWidth={6} />;
			})}
			{/* spoked handle */}
			<g transform={`rotate(${dial * 0.4})`}>
				{[0, 60, 120].map((a) => <rect key={a} x={-r * 0.5} y={-12} width={r} height={24} rx={12} fill="#c9a24a" stroke={INK} strokeWidth={6} transform={`rotate(${a})`} />)}
				{[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * r * 0.5} cy={Math.sin((a * Math.PI) / 180) * r * 0.5} r={22} fill="#e2bd62" stroke={INK} strokeWidth={6} />)}
			</g>
			{/* combination dial */}
			<g transform={`translate(0 ${-r * 0.02})`}>
				<circle r={r * 0.24} fill="#2a2d33" stroke={INK} strokeWidth={8} />
				<g transform={`rotate(${dial})`}>
					{Array.from({length: 50}, (_, i) => <line key={i} x1={0} y1={-r * 0.22} x2={0} y2={-r * (i % 5 ? 0.19 : 0.16)} stroke="#e8e8e8" strokeWidth={i % 5 ? 3 : 5} transform={`rotate(${i * 7.2})`} />)}
					<circle r={r * 0.11} fill="#c9a24a" stroke={INK} strokeWidth={6} />
				</g>
				<path d={`M0,${-r * 0.27} l-12,-22 l24,0Z`} fill="#ff4a3a" stroke={INK} strokeWidth={4} />
			</g>
			{/* keyhole */}
			<g transform={`translate(${r * 0.62} 0)`}>
				<circle r={30} fill="#c9a24a" stroke={INK} strokeWidth={6} />
				<path d="M-8,-12 a10,10 0 1 1 16,0 l6,26 l-28,0Z" fill={INK} />
			</g>
			<path d={`M${-r * 0.7},${-r * 0.55} Q${-r * 0.3},${-r * 0.92} ${r * 0.2},${-r * 0.9}`} stroke="rgba(255,255,255,0.55)" strokeWidth={16} fill="none" strokeLinecap="round" />
		</g>
		{/* slice-open: a cutaway wedge showing the bolts inside */}
		{sliced > 0 && (
			<g opacity={Math.min(1, sliced * 1.5)}>
				<path d={`M0,0 L${r},0 A${r},${r} 0 0 1 0,${r}Z`} fill="#30333a" stroke="#ff5a4a" strokeWidth={8} strokeDasharray="20 12" transform={`translate(${sliced * 40} ${sliced * 40})`} />
				<g transform={`translate(${sliced * 40} ${sliced * 40})`}>
					{[20, 45, 70].map((a) => (
						<g key={a} transform={`rotate(${a})`}>
							<rect x={r * 0.35} y={-18} width={r * 0.75 * sliced} height={36} rx={10} fill="#c4c9d0" stroke={INK} strokeWidth={5} />
						</g>
					))}
					{[0, 1, 2].map((k) => <circle key={k} cx={r * 0.25 + k * 50} cy={r * 0.2 + k * 26} r={30 - k * 4} fill="#8a8e96" stroke={INK} strokeWidth={5} />)}
					{[0, 1, 2].map((k) => Array.from({length: 10}, (_, i) => <line key={`${k}${i}`} x1={r * 0.25 + k * 50} y1={r * 0.2 + k * 26} x2={r * 0.25 + k * 50 + Math.cos(i * 0.63) * (30 - k * 4)} y2={r * 0.2 + k * 26 + Math.sin(i * 0.63) * (30 - k * 4)} stroke={INK} strokeWidth={2} />))}
				</g>
			</g>
		)}
	</g>
);

/** A wall of safe-deposit boxes (top-left origin). open: set of indices that hang open. */
export const BoxWall: React.FC<{cols: number; rows: number; w?: number; h?: number; open?: (i: number) => number; seed?: number}> = ({cols, rows, w = 120, h = 90, open = () => 0}) => (
	<g>
		<rect x={-12} y={-12} width={cols * w + 24} height={rows * h + 24} fill="#6a5a3a" stroke={INK} strokeWidth={8} />
		{Array.from({length: rows}, (_, r) =>
			Array.from({length: cols}, (_, c) => {
				const i = r * cols + c;
				const o = open(i);
				const x = c * w, y = r * h;
				return (
					<g key={i}>
						<rect x={x + 3} y={y + 3} width={w - 6} height={h - 6} fill={o ? '#1a140c' : '#c9a24a'} stroke={INK} strokeWidth={4} />
						{!o && (
							<>
								<rect x={x + 10} y={y + 10} width={w - 20} height={h - 20} fill="none" stroke="#e8c870" strokeWidth={3} />
								<circle cx={x + w * 0.35} cy={y + h * 0.55} r={7} fill="#5a4a2a" />
								<circle cx={x + w * 0.65} cy={y + h * 0.55} r={7} fill="#5a4a2a" />
								<text x={x + w / 2} y={y + h * 0.36} textAnchor="middle" fontFamily='"Inter", sans-serif' fontWeight={700} fontSize={14} fill="#5a4a2a">
									{100 + i}
								</text>
							</>
						)}
						{o > 0 && (
							<g>
								<path d={`M${x + 3},${y + 3} L${x - w * 0.5 * o},${y + 14} L${x - w * 0.5 * o},${y + h - 14} L${x + 3},${y + h - 3}Z`} fill="#b8903a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
								<rect x={x + 14} y={y + h * 0.45} width={w - 28} height={h * 0.4} fill="#2a2016" />
							</g>
						)}
					</g>
				);
			}),
		)}
	</g>
);

export const Turnstile: React.FC<{s?: number; light?: string}> = ({s = 1, light = '#4ae08a'}) => (
	<g transform={`scale(${s})`}>
		<rect x={-60} y={-300} width={120} height={300} rx={14} fill="#c4c9d0" stroke={INK} strokeWidth={7} />
		<rect x={-50} y={-290} width={100} height={30} rx={6} fill="#2a2d33" />
		<circle cx={0} cy={-275} r={9} fill={light} />
		<rect x={-30} y={-220} width={60} height={46} rx={6} fill="#2a2d33" stroke={INK} strokeWidth={4} />
		<path d="M60,-180 L230,-180" stroke={INK} strokeWidth={22} strokeLinecap="round" />
		<path d="M60,-180 L230,-180" stroke="#dfe3ea" strokeWidth={10} strokeLinecap="round" />
	</g>
);

export const Plant: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}>
		{[-60, -30, 0, 30, 60, -80, 80].map((a, i) => (
			<path key={i} d="M0,-160 Q40,-300 0,-420 Q-40,-300 0,-160Z" fill={i % 2 ? '#3f8a4a' : '#2f6e3a'} stroke={INK} strokeWidth={5} transform={`rotate(${a} 0 -160)`} />
		))}
		<path d="M-80,0 L-66,-170 L66,-170 L80,0Z" fill="#e9e4d8" stroke={INK} strokeWidth={7} />
		<rect x={-74} y={-190} width={148} height={30} rx={6} fill="#d8d2c4" stroke={INK} strokeWidth={6} />
	</g>
);

export const Monitor: React.FC<{w?: number; h?: number; f: number; seed?: number}> = ({w = 180, h = 130, f, seed = 0}) => (
	<g>
		<rect x={-w / 2 - 12} y={-h - 24} width={w + 24} height={h + 24} rx={10} fill="#d8d2c4" stroke={INK} strokeWidth={6} />
		<rect x={-w / 2} y={-h - 12} width={w} height={h} fill="#1a2e24" />
		{/* CCTV scene: corridor */}
		<path d={`M${-w / 2},${-12} L${-w * 0.15},${-h * 0.55} L${w * 0.15},${-h * 0.55} L${w / 2},${-12}Z`} fill="#2c4a3a" />
		<rect x={-w * 0.12} y={-h * 0.85} width={w * 0.24} height={h * 0.3} fill="#3c6a50" />
		{Array.from({length: 6}, (_, i) => <line key={i} x1={-w / 2} y1={-h - 12 + ((i * 22 + onTwos(f) * 3 + seed * 11) % h)} x2={w / 2} y2={-h - 12 + ((i * 22 + onTwos(f) * 3 + seed * 11) % h)} stroke="rgba(160,255,190,0.12)" strokeWidth={3} />)}
		<text x={-w / 2 + 8} y={-h + 8} fontFamily='"Inter", sans-serif' fontWeight={700} fontSize={14} fill="#8affb0">
			CAM {seed + 1}
		</text>
		<circle cx={w / 2 - 14} cy={-h + 2} r={5} fill="#ff3a3a" opacity={onTwos(f) % 30 < 15 ? 1 : 0.2} />
	</g>
);

/** Small dog (side view, facing +x). */
export const Dog: React.FC<{f: number; sniff?: number}> = ({f, sniff = 0}) => {
	const wag = Math.sin(onTwos(f) * 0.9) * 20;
	return (
		<g>
			<ellipse cx={0} cy={4} rx={120} ry={16} fill={sh(0.3)} />
			{[-60, -30, 40, 70].map((x, i) => <rect key={x} x={x - 12} y={-80} width={24} height={80} rx={10} fill="#a8703a" stroke={INK} strokeWidth={6} transform={`rotate(${Math.sin(onTwos(f) * 0.6 + i) * 4} ${x} -80)`} />)}
			<path d={`M-80,-150 Q-${110},${-180 - wag} -126,${-200 - wag}`} stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" />
			<path d={`M-80,-150 Q-${110},${-180 - wag} -126,${-200 - wag}`} stroke="#a8703a" strokeWidth={8} fill="none" strokeLinecap="round" />
			<rect x={-90} y={-170} width={180} height={100} rx={46} fill="#a8703a" stroke={INK} strokeWidth={7} />
			<ellipse cx={-10} cy={-100} rx={60} ry={24} fill="#f0e0c0" />
			<g transform={`translate(110 ${-170 + sniff * 40}) rotate(${sniff * 20})`}>
				<ellipse cx={0} cy={0} rx={56} ry={46} fill="#a8703a" stroke={INK} strokeWidth={7} />
				<ellipse cx={44} cy={14} rx={30} ry={22} fill="#f0e0c0" stroke={INK} strokeWidth={6} />
				<circle cx={68} cy={8} r={9} fill={INK} />
				<circle cx={14} cy={-12} r={8} fill={INK} />
				<path d="M-30,-30 Q-60,-10 -44,40" fill="#6a4020" stroke={INK} strokeWidth={6} />
			</g>
			<rect x={70} y={-130} width={40} height={14} rx={6} fill="#c0242f" stroke={INK} strokeWidth={4} />
		</g>
	);
};

/** Price / number card in chunky toon type. */
export const BigText: React.FC<{t: string; size?: number; c?: string; c2?: string}> = ({t, size = 120, c = '#ffd24a', c2 = '#a8641a'}) => (
	<g>
		{[10, 8, 6, 4, 2].map((d) => (
			<text key={d} x={d * 0.6} y={d} textAnchor="middle" fontFamily={SIGNF} fontSize={size} fill={c2} stroke={INK} strokeWidth={d === 10 ? 14 : 0}>
				{t}
			</text>
		))}
		<text x={0} y={0} textAnchor="middle" fontFamily={SIGNF} fontSize={size} fill={c} stroke={INK} strokeWidth={6} paintOrder="stroke">
			{t}
		</text>
	</g>
);

/** 3D-ish label tag (six rules: label one part). */
export const Label: React.FC<{t: string; w?: number; c?: string}> = ({t, w = 520, c = '#ffd24a'}) => (
	<g>
		<rect x={-w / 2 + 8} y={-50 + 10} width={w} height={100} rx={20} fill="#7a5a10" stroke={INK} strokeWidth={7} />
		<rect x={-w / 2} y={-50} width={w} height={100} rx={20} fill={c} stroke={INK} strokeWidth={7} />
		<text x={0} y={18} textAnchor="middle" fontFamily={SIGNF} fontSize={52} fill={INK}>
			{t}
		</text>
	</g>
);
