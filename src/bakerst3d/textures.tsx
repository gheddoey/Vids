// SVG-painted textures for the toon-3D Baker Street sets (same drawing language as our 2D work).
import React from 'react';
import * as THREE from 'three';
import {svgTexture} from '../toon3d/kit';
import {rnd} from '../toon/Actors';
import {Radio} from '../bakerst/BakerSt';

const COND = '"Inter", "DejaVu Sans", sans-serif';
const SERIF = '"DejaVu Serif", serif';
const INK = '#17110f';

const Shop: React.FC<{w: number; h: number; wall: string; front: string; sign: string; name: string; nameC?: string; win?: React.ReactNode; storeys?: number}> = ({w, h, wall, front, sign, name, nameC = '#f0c45a', win, storeys = 3}) => (
	<g>
		<rect width={w} height={h} fill={wall} />
		{Array.from({length: Math.floor(h / 22)}, (_, i) => <line key={i} x1={0} y1={i * 22} x2={w} y2={i * 22} stroke="rgba(0,0,0,0.12)" strokeWidth={2} />)}
		{/* upper floors: sash windows */}
		{Array.from({length: storeys - 1}, (_, r) =>
			Array.from({length: Math.max(2, Math.floor(w / 140))}, (_, c) => {
				const n = Math.max(2, Math.floor(w / 140));
				const x = (w / n) * (c + 0.5) - 40, y = 60 + r * 230;
				const lit = rnd(w + r * 7 + c * 3) > 0.55;
				return (
					<g key={`${r}${c}`}>
						<rect x={x - 6} y={y - 6} width={92} height={152} fill="#efe9dc" />
						<rect x={x} y={y} width={80} height={140} fill={lit ? '#ffcf85' : '#1e2a48'} />
						<rect x={x + 37} y={y} width={6} height={140} fill="#efe9dc" />
						<rect x={x} y={y + 66} width={80} height={6} fill="#efe9dc" />
						<rect x={x - 10} y={y + 146} width={100} height={10} fill="#d8d0bc" />
					</g>
				);
			}),
		)}
		{/* shopfront */}
		<rect x={10} y={h - 300} width={w - 20} height={290} fill={front} stroke={INK} strokeWidth={6} />
		<rect x={20} y={h - 290} width={w - 40} height={70} fill={sign} stroke="#c9a24a" strokeWidth={4} />
		<text x={w / 2} y={h - 238} textAnchor="middle" fontFamily={SERIF} fontSize={Math.min(56, ((w - 60) / name.length) * 1.6)} fill={nameC}>
			{name}
		</text>
		<rect x={30} y={h - 205} width={w * 0.62} height={180} fill="#ffcf85" stroke={INK} strokeWidth={5} />
		<g>{win}</g>
		<rect x={w * 0.7} y={h - 205} width={w * 0.24} height={195} fill={front} stroke={INK} strokeWidth={5} />
		<rect x={w * 0.73} y={h - 190} width={w * 0.18} height={90} fill="#ffcf85" opacity={0.7} />
		<circle cx={w * 0.9} cy={h - 100} r={5} fill="#c9a24a" />
	</g>
);

export const TEXDEFS = {
	wall: () =>
		svgTexture('wall', (
			<g>
				<rect width={256} height={256} fill="#6a7a5a" />
				<rect x={0} width={128} height={256} fill="#73845f" />
				{[64, 192].map((x) => [64, 192].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={14} fill="#c9a24a" opacity={0.45} />))}
				<line x1={128} y1={0} x2={128} y2={256} stroke="#5e6e50" strokeWidth={3} />
			</g>
		), 256, 256, undefined, [1, 1]),
	floor: () =>
		svgTexture('floor', (
			<g>
				{[0, 1, 2, 3].map((i) => <rect key={i} x={0} y={i * 64} width={256} height={64} fill={['#6a4a30', '#5e4229', '#71502f', '#644529'][i]} stroke="#3a2614" strokeWidth={4} />)}
				{[0, 1, 2, 3].map((i) => <line key={i} x1={(i * 97) % 256} y1={i * 64} x2={(i * 97) % 256} y2={i * 64 + 64} stroke="#3a2614" strokeWidth={4} />)}
			</g>
		), 256, 256, undefined, [1, 1]),
	brick: () =>
		svgTexture('brick', (
			<g>
				<rect width={256} height={256} fill="#5e2a20" />
				{Array.from({length: 8}, (_, r) => Array.from({length: 3}, (_, c) => <rect key={`${r}${c}`} x={-40 + c * 120 + (r % 2) * 60} y={r * 32 + 2} width={114} height={28} rx={3} fill={['#7a3a2a', '#86402e', '#6e3426'][(r + c) % 3]} />))}
			</g>
		), 256, 256, undefined, [1, 1]),
	radio: () => svgTexture('radio', <Radio f={40} />, 600, 330, '-300 -330 600 330'),
	city: () =>
		svgTexture('city', (
			<g>
				<rect width={1000} height={600} fill="#16224a" />
				<circle cx={760} cy={120} r={40} fill="#f2ecd6" />
				<circle cx={760} cy={120} r={110} fill="#f2ecd6" opacity={0.12} />
				{Array.from({length: 40}, (_, i) => <circle key={i} cx={rnd(i) * 1000} cy={rnd(i + 3) * 280} r={2 + rnd(i) * 2} fill="#fff" opacity={0.7} />)}
				<g transform="translate(300 600)">
					<rect x={-22} y={-470} width={44} height={470} fill="#1a2440" />
					{[0, 1, 2].map((k) => <rect key={k} x={-40} y={-440 + k * 40} width={80} height={22} fill="#24305a" />)}
					<rect x={-4} y={-540} width={8} height={70} fill="#1a2440" />
					<circle cx={0} cy={-544} r={6} fill="#ff4a3a" />
				</g>
				{Array.from({length: 14}, (_, i) => (
					<g key={i}>
						<rect x={i * 75 - 10} y={600 - 150 - rnd(i) * 160} width={78} height={320} fill={i % 2 ? '#1a2238' : '#1e2840'} />
						{Array.from({length: 6}, (_, k) => <rect key={k} x={i * 75 + 4 + (k % 2) * 30} y={600 - 130 - rnd(i) * 160 + Math.floor(k / 2) * 40} width={16} height={22} fill={rnd(i * 9 + k) > 0.5 ? '#ffcf7a' : '#2a3452'} />)}
					</g>
				))}
			</g>
		), 1000, 600),
	cityDay: () =>
		svgTexture('cityDay', (
			<g>
				<rect width={1000} height={600} fill="#a8c0d8" />
				<rect y={300} width={1000} height={300} fill="#c8d4dc" />
				<g transform="translate(300 600)">
					<rect x={-22} y={-470} width={44} height={470} fill="#8a96a8" />
					{[0, 1, 2].map((k) => <rect key={k} x={-40} y={-440 + k * 40} width={80} height={22} fill="#9aa6b8" />)}
				</g>
				{Array.from({length: 14}, (_, i) => <rect key={i} x={i * 75 - 10} y={600 - 150 - rnd(i) * 160} width={78} height={320} fill={i % 2 ? '#9aa2ae' : '#8e96a2'} />)}
			</g>
		), 1000, 600),
	qsl: () =>
		svgTexture('qsl', (
			<g>
				<rect width={300} height={200} fill="#f2ead6" />
				<rect x={10} y={10} width={280} height={180} fill="none" stroke="#b8343c" strokeWidth={6} />
				<text x={150} y={110} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={70} fill="#b8343c">
					G3ABC
				</text>
			</g>
		), 300, 200),
	clock: () =>
		svgTexture('clock', (
			<g>
				<circle cx={128} cy={128} r={128} fill="#f2efe6" />
				{Array.from({length: 12}, (_, i) => <rect key={i} x={124} y={10} width={8} height={i % 3 ? 16 : 28} fill={INK} transform={`rotate(${i * 30} 128 128)`} />)}
			</g>
		), 256, 256),
	facadeWin: () =>
		svgTexture('facadeWin', (
			<g>
				<rect width={140} height={160} fill="#1a2440" />
				<rect x={68} width={6} height={160} fill="#efe9dc" />
				<rect y={78} width={140} height={6} fill="#efe9dc" />
				<path d="M0,0 L40,0 Q30,80 0,160Z" fill="#3a2a4a" />
			</g>
		), 140, 160),
	facadeLit: () =>
		svgTexture('facadeLit', (
			<g>
				<rect width={140} height={160} fill="#ffcf85" />
				<rect x={68} width={6} height={160} fill="#efe9dc" />
				<rect y={78} width={140} height={6} fill="#efe9dc" />
				<path d="M0,0 L36,0 Q26,80 0,160Z M140,0 L104,0 Q114,80 140,160Z" fill="#c9562a" />
			</g>
		), 140, 160),
	soil: () =>
		svgTexture('soil', (
			<g>
				<rect width={256} height={256} fill="#6a4e36" />
				{Array.from({length: 40}, (_, i) => <ellipse key={i} cx={rnd(i) * 256} cy={rnd(i + 5) * 256} rx={6 + rnd(i + 2) * 14} ry={4 + rnd(i) * 7} fill={i % 3 ? '#5a402c' : '#7a5c40'} />)}
				{Array.from({length: 10}, (_, i) => <circle key={`p${i}`} cx={rnd(i + 70) * 256} cy={rnd(i + 80) * 256} r={4} fill="#8a8478" />)}
			</g>
		), 256, 256, undefined, [1, 1]),
	stone: () =>
		svgTexture('stone', (
			<g>
				<rect width={256} height={256} fill="#d8d0bc" />
				{Array.from({length: 4}, (_, r) => <line key={r} x1={0} y1={r * 64} x2={256} y2={r * 64} stroke="#b8b09c" strokeWidth={4} />)}
				{Array.from({length: 4}, (_, r) => <line key={`v${r}`} x1={(r % 2) * 64 + 64} y1={r * 64} x2={(r % 2) * 64 + 64} y2={r * 64 + 64} stroke="#b8b09c" strokeWidth={4} />)}
			</g>
		), 256, 256, undefined, [1, 1]),
	tiles: () =>
		svgTexture('tiles', (
			<g>
				<rect width={512} height={300} fill="#e8e4d6" />
				<rect y={180} width={512} height={120} fill="#2f5a4a" />
				{Array.from({length: 16}, (_, i) => <line key={i} x1={i * 32} y1={0} x2={i * 32} y2={300} stroke="#c8c2b0" strokeWidth={2} />)}
				{Array.from({length: 10}, (_, i) => <line key={`h${i}`} x1={0} y1={i * 32} x2={512} y2={i * 32} stroke="#c8c2b0" strokeWidth={2} />)}
				<rect x={330} y={40} width={150} height={90} fill="#f6f2e6" stroke={INK} strokeWidth={4} />
				<text x={405} y={78} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={22} fill="#b8343c">
					STRONG ROOM
				</text>
				<text x={405} y={110} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={18} fill={INK}>
					STAFF ONLY →
				</text>
			</g>
		), 512, 300),
	message: () =>
		svgTexture('message', (
			<g>
				<text x={512} y={84} textAnchor="middle" fontFamily='"Inter", sans-serif' fontWeight={900} fontStyle="italic" fontSize={58} fill="#d8e4f2" stroke="#1a2a4a" strokeWidth={2} transform="rotate(-1.5 512 64)">
					LET SHERLOCK HOLMES TRY TO SOLVE THIS
				</text>
				{[160, 420, 700, 880].map((x, i) => <path key={x} d={`M${x},${92 + i * 2} q4,22 0,${30 + i * 6}`} stroke="#d8e4f2" strokeWidth={5} fill="none" opacity={0.8} />)}
			</g>
		), 1024, 128),
	leSac: () => svgTexture('leSac', <Shop w={400} h={900} wall="#7a3a2a" front="#2a1a24" sign="#140c10" name="LE SAC" win={<g>{[60, 130, 200].map((x, i) => <path key={x} d={`M${x},${800} q20,-50 40,0 l6,40 l-52,0Z`} fill={['#b8343c', '#c9a24a', '#2f5a8a'][i]} stroke={INK} strokeWidth={4} />)}</g>} />, 400, 900),
	chicken: () => svgTexture('chicken', <Shop w={500} h={800} wall="#8a4a36" front="#3a2a1a" sign="#1a3a2a" name="CHICKEN INN" nameC="#f2d58a" win={<g>{[80, 200].map((x) => <g key={x}><rect x={x} y={660} width={80} height={60} fill="#e8d8b0" stroke={INK} strokeWidth={3} /><circle cx={x + 40} cy={690} r={18} fill="#c98a3a" /></g>)}</g>} storeys={3} />, 500, 800),
	lloyds: () =>
		svgTexture('lloyds', (
			<g>
				<rect width={900} height={1000} fill="#ddd5c0" />
				{Array.from({length: 15}, (_, i) => <line key={i} x1={0} y1={i * 66} x2={900} y2={i * 66} stroke="#c4bca8" strokeWidth={3} />)}
				{[0, 1].map((r) => [0, 1, 2, 3].map((c) => (
					<g key={`${r}${c}`}>
						<rect x={90 + c * 200} y={90 + r * 260} width={110} height={180} fill="#2a3452" stroke="#efe9dc" strokeWidth={10} />
						<path d={`M${80 + c * 200},${80 + r * 260} l130,0 l-65,-40Z`} fill="#e8e2d2" stroke="#b8b09c" strokeWidth={3} />
					</g>
				)))}
				<rect x={40} y={640} width={820} height={90} fill="#1a3a2a" stroke="#c9a24a" strokeWidth={5} />
				<text x={450} y={706} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={62} fill="#e8f0e8" letterSpacing={12}>
					LLOYDS BANK
				</text>
				<rect x={360} y={760} width={180} height={240} fill="#3a2a1a" stroke={INK} strokeWidth={6} />
				<line x1={450} y1={760} x2={450} y2={1000} stroke={INK} strokeWidth={5} />
				{[100, 640].map((x) => <rect key={x} x={x} y={770} width={160} height={180} fill="#2a3452" stroke="#efe9dc" strokeWidth={8} />)}
				<text x={450} y={60} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={36} fill="#8a8270" letterSpacing={6}>
					185 BAKER STREET
				</text>
			</g>
		), 900, 1000),
	notice: () =>
		svgTexture('notice', (
			<g>
				<rect width={320} height={220} fill="#2a3a5a" />
				<rect x={10} y={10} width={300} height={200} fill="#f2ead6" />
				<text x={160} y={58} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={30} fill="#1a2a4a">
					METROPOLITAN POLICE
				</text>
				{[0, 1, 2].map((i) => <rect key={i} x={30 + i * 92} y={80} width={80} height={110} fill={['#e8e0c8', '#f6f0e0', '#e6e0d0'][i]} stroke={INK} strokeWidth={2} transform={`rotate(${(i - 1) * 3} ${70 + i * 92} 135)`} />)}
				<text x={70} y={140} textAnchor="middle" fontFamily={COND} fontWeight={700} fontSize={20} fill="#b8343c">
					WANTED
				</text>
			</g>
		), 320, 220),
	policeWall: () =>
		svgTexture('policeWall', (
			<g>
				<rect width={256} height={256} fill="#c9c4a8" />
				<rect y={160} width={256} height={96} fill="#3a5a6a" />
				<line x1={0} y1={160} x2={256} y2={160} stroke="#2a3a4a" strokeWidth={6} />
			</g>
		), 256, 256, undefined, [1, 1]),
	roofTar: () =>
		svgTexture('roofTar', (
			<g>
				<rect width={256} height={256} fill="#34363e" />
				{Array.from({length: 30}, (_, i) => <circle key={i} cx={rnd(i) * 256} cy={rnd(i + 9) * 256} r={2 + rnd(i) * 3} fill="#2a2c32" />)}
				<line x1={0} y1={128} x2={256} y2={128} stroke="#2a2c32" strokeWidth={4} />
			</g>
		), 256, 256, undefined, [1, 1]),
};
export type AllTex = {[K in keyof typeof TEXDEFS]: THREE.Texture};
