// AP 9 explainer: one chalkboard scene per voiceover paragraph.
// Elements are cued on spoken phrases with c('phrase'); see cues.ts.
import React from 'react';
import {Arrow, Box, C, Check, Chip, Count, Cross, Frac, Graph, Line, Pop, Ring, Table, Under, W} from './chalk';
import {Icon, Stick} from './icons';
import type {Cue} from './cues';

export type SceneDef = {para: number; render: (c: Cue) => React.ReactNode};

// ---------- small composites (no hooks, so the SFX collector can expand them) ----------
const H: React.FC<{at: number; children: React.ReactNode; y?: number; x?: number; size?: number; color?: string; out?: number}> = ({at, children, y = 205, x = 960, size = 76, color = C.yellow, out}) => (
	<W at={at} x={x} y={y} size={size} font="sketch" align="center" color={color} out={out}>
		{children}
	</W>
);

const L: React.FC<{at: number; x: number; y: number; children: React.ReactNode; size?: number; color?: string; align?: 'left' | 'center' | 'right'; out?: number; bold?: boolean; w?: number}> = ({
	at,
	x,
	y,
	children,
	size = 44,
	color = C.white,
	align = 'center',
	out,
	bold,
	w,
}) => (
	<W at={at} x={x} y={y} size={size} color={color} align={align} out={out} weight={bold ? 700 : 400} w={w}>
		{children}
	</W>
);

// Tile: box with icon on the left and up to three text lines.
const Tile: React.FC<{
	at: number;
	x: number;
	y: number;
	w?: number;
	h?: number;
	icon?: string;
	icon2?: string;
	ic?: string;
	title: React.ReactNode;
	tc?: string;
	sub?: React.ReactNode;
	subAt?: number;
	sc?: string;
	sub2?: React.ReactNode;
	sub2At?: number;
	s2c?: string;
	out?: number;
	size?: number;
}> = ({at, x, y, w = 540, h = 330, icon, icon2, ic = C.white, title, tc = C.yellow, sub, subAt, sc = C.white, sub2, sub2At, s2c = C.white, out, size = 40}) => {
	const tx = icon ? x - w / 2 + 190 : x - w / 2 + 34;
	return (
		<>
			<Box at={at} x={x - w / 2} y={y - h / 2} w={w} h={h} out={out} color={C.dim} width={3} />
			{icon ? <Icon name={icon} at={at + 0.1} x={x - w / 2 + 95} y={y - (icon2 ? 50 : 0)} s={icon2 ? 110 : 140} color={ic} out={out} /> : null}
			{icon2 ? <Icon name={icon2} at={at + 0.3} x={x - w / 2 + 95} y={y + 70} s={100} color={ic} out={out} /> : null}
			<L at={at + 0.15} x={tx} y={y - h / 2 + 62} size={size + 4} color={tc} align="left" bold out={out}>
				{title}
			</L>
			{sub ? (
				<L at={subAt ?? at + 0.5} x={tx} y={y + 5} size={size} color={sc} align="left" out={out}>
					{sub}
				</L>
			) : null}
			{sub2 ? (
				<L at={sub2At ?? at + 0.8} x={tx} y={y + 75} size={size} color={s2c} align="left" out={out}>
					{sub2}
				</L>
			) : null}
		</>
	);
};

const Y = (s: string) => <span style={{color: C.yellow}}>{s}</span>;
const G = (s: string) => <span style={{color: C.green}}>{s}</span>;
const R = (s: string) => <span style={{color: C.red}}>{s}</span>;
const B = (s: string) => <span style={{color: C.blue}}>{s}</span>;
const P = (s: string) => <span style={{color: C.pink}}>{s}</span>;

// Structure-of-markets strip used in P15–P18.
const Structs: React.FC<{at: number; active: number}> = ({at, active}) => {
	const names = ['Ganap', 'Monopolistiko', 'Oligopolyo', 'Monopolyo'];
	const xs = [330, 760, 1190, 1600];
	return (
		<>
			{names.map((n, i) => (
				<Chip key={n} at={at + i * 0.08} x={xs[i]} y={300} size={36} color={i === active ? C.yellow : C.dim}>
					{`${i + 1} · ${n}`}
				</Chip>
			))}
		</>
	);
};

// Income bars for the poverty scene.
const Bars: React.FC<{at: number; x: number; base: number; hs: number[]; w?: number; gap?: number; line?: number; redAt?: number}> = ({at, x, base, hs, w = 90, gap = 40, line = 0, redAt = 1e9}) => (
	<>
		{hs.map((h, i) => (
			<Box key={i} at={at + i * 0.1} x={x + i * (w + gap)} y={base - h} w={w} h={h} color={h < line ? C.red : C.green} width={4} fill={h < line ? 'rgba(255,127,114,0.18)' : 'rgba(174,232,164,0.12)'} />
		))}
		{hs.map((h, i) => (h < line ? <Cross key={'x' + i} at={redAt + i * 0.05} x={x + i * (w + gap) + w / 2} y={base - h - 40} s={34} /> : null))}
	</>
);

// ---------- scenes ----------
export const SCENES: SceneDef[] = [
	// P0 — hook + overview
	{
		para: 0,
		render: (c) => {
			const o = c('Lahat ng iyan');
			return (
				<>
					<Icon name="rice" at={c('bigas') - 0.3} x={400} y={470} s={260} color={C.yellow} out={o} />
					<Icon name="arrowup" at={c('bigas')} x={580} y={380} s={120} color={C.red} out={o} />
					<Chip at={c('bigas') + 0.2} x={400} y={680} color={C.red} out={o}>
						presyo ↑
					</Chip>
					<Stick at={c('Bakit may mga taong')} x={960} y={520} s={250} pose="sad" hold="wallet" out={o} />
					<Icon name="question" at={c('kapos')} x={1090} y={330} s={110} color={C.pink} out={o} />
					<Icon name="chartup" at={c('umuunlad') - 0.3} x={1520} y={470} s={250} color={C.green} out={o} />
					<Icon name="question" at={c('Pilipinas')} x={1690} y={330} s={110} color={C.pink} out={o} />
					<H at={c('Ito ang buong review')} y={270} size={104}>
						ARALING PANLIPUNAN 9
					</H>
					<L at={c('buong review') + 0.3} x={960} y={380} size={56} color={C.pink}>
						Buong Review
					</L>
					{[
						['demand', 390, 520, C.blue],
						['suplay', 760, 520, C.green],
						['pamilihan', 1150, 520, C.orange],
						['pambansang kita', 1560, 520, C.yellow],
						['implasyon', 560, 640, C.red],
						['unemployment', 960, 640, C.purple],
						['kahirapan', 1360, 640, C.pink],
					].map(([w, x, y, col]) => (
						<Chip key={w as string} at={c(w as string)} x={x as number} y={y as number} color={col as string} size={42}>
							{w}
						</Chip>
					))}
					<Icon name="bulb" at={c('Simple lang')} x={560} y={830} s={110} color={C.yellow} />
					<L at={c('Simple lang')} x={560} y={930} size={40}>
						simple
					</L>
					<Icon name="star" at={c('halimbawa')} x={960} y={830} s={110} color={C.orange} />
					<L at={c('halimbawa')} x={960} y={930} size={40}>
						may halimbawa
					</L>
					<Icon name="ruler" at={c('pormula')} x={1360} y={830} s={110} color={C.blue} />
					<L at={c('pormula')} x={1360} y={930} size={40}>
						tamang pormula
					</L>
					<Pop at={c('Tara')} x={1700} y={880} rot={-8}>
						<div style={{fontFamily: 'CabinSketch', fontWeight: 700, fontSize: 96, color: C.yellow, textShadow: `0 0 6px ${C.yellow}88`}}>Tara!</div>
					</Pop>
				</>
			);
		},
	},
	// ================= 1 DEMAND =================
	{
		para: 1,
		render: (c) => {
			const o = c('Kung gusto mo');
			return (
				<>
					<H at={c('Ang demand ay')} y={250} size={120}>
						DEMAND
					</H>
					<Under at={c('Ang demand ay') + 0.6} x={760} y={320} w={400} />
					<L at={c('dami ng produkto')} x={960} y={400} size={50}>
						dami ng produkto o serbisyo na
					</L>
					<L at={c('gusto at kayang')} x={960} y={475} size={56} bold>
						{Y('GUSTO')} at {Y('KAYANG')} bilhin ng mamimili
					</L>
					<L at={c('ibat ibang presyo')} x={960} y={550} size={44} color={C.dim}>
						sa iba't ibang presyo, sa isang takdang panahon
					</L>
					<Icon name="heart" at={c('gusto at kaya')} x={700} y={760} s={150} color={C.pink} out={o} />
					<L at={c('gusto at kaya')} x={700} y={880} size={56} bold color={C.pink} out={o}>
						GUSTO
					</L>
					<L at={c('gusto at kaya') + 0.25} x={960} y={770} size={90} bold out={o}>
						+
					</L>
					<Icon name="wallet" at={c('kaya') - 0.1} x={1220} y={760} s={150} color={C.green} out={o} />
					<L at={c('kaya')} x={1220} y={880} size={56} bold color={C.green} out={o}>
						KAYA
					</L>
					<Icon name="phone" at={c('bagong cellphone')} x={620} y={790} s={170} color={C.blue} />
					<L at={c('bagong cellphone') + 0.2} x={620} y={930} size={40}>
						gusto ✓
					</L>
					<Icon name="wallet" at={c('wala kang pera') - 0.2} x={960} y={790} s={170} />
					<Cross at={c('wala kang pera') + 0.2} x={960} y={790} s={110} />
					<L at={c('wala kang pera') + 0.2} x={960} y={930} size={40}>
						walang pera
					</L>
					<L at={c('hindi pa iyan demand')} x={1390} y={790} size={64} bold color={C.red}>
						≠ demand
					</L>
				</>
			);
		},
	},
	{
		para: 2,
		render: (c) => (
			<>
				<Stick at={c('Ang bumibili')} x={420} y={610} s={300} pose="happy" hold="cart" hat="cap" glasses />
				<H at={c('konsyumer')} x={420} y={260} size={80}>
					KONSYUMER
				</H>
				<L at={c('kumakatawan sa demand')} x={420} y={340} size={38} color={C.dim}>
					= kumakatawan sa demand
				</L>
				<Arrow at={c('pangunahing tinitingnan') - 0.2} x1={600} y1={520} x2={780} y2={420} bend={-0.2} color={C.dim} />
				<Icon name="tag" at={c('ang presyo')} x={850} y={420} s={110} color={C.yellow} />
				<L at={c('ang presyo')} x={930} y={420} size={46} align="left">
					{Y('Presyo')} — pangunahing tinitingnan
				</L>
				<Arrow at={c('ang kita') - 0.2} x1={600} y1={600} x2={780} y2={600} color={C.dim} />
				<Icon name="wallet" at={c('ang kita')} x={850} y={600} s={110} color={C.green} />
				<L at={c('ang kita')} x={930} y={600} size={46} align="left">
					{G('Kita')} — basehan ng badyet ng pamilya
				</L>
				<Arrow at={c('Inuuna') - 0.2} x1={600} y1={680} x2={780} y2={780} bend={0.2} color={C.dim} />
				<Icon name="house" at={c('pangangailangan')} x={850} y={790} s={110} color={C.pink} />
				<L at={c('pangangailangan')} x={930} y={770} size={46} align="left">
					{P('Pangangailangan')} muna!
				</L>
				<L at={c('para mabuhay')} x={930} y={840} size={36} align="left" color={C.dim}>
					mga bagay na dapat mayroon para mabuhay
				</L>
			</>
		),
	},
	{
		para: 3,
		render: (c) => (
			<>
				<H at={c('Batas ng Demand')} y={200}>
					Batas ng Demand
				</H>
				<Graph
					at={c('Batas ng Demand') + 0.3}
					x={230}
					y={320}
					w={560}
					h={520}
					curves={[{at: c('Kapag mababa'), pts: [[0.08, 0.92], [0.92, 0.1]], color: C.blue, label: 'D'}]}
					dots={[
						{at: c('marami ang bibili'), on: [0, 0.82], label: 'P↓  Q↑', color: C.green, guides: true},
						{at: c('kakaunti ang bibili'), on: [0, 0.18], label: 'P↑  Q↓', color: C.red, guides: true},
					]}
				/>
				<L at={c('Baligtad')} x={1360} y={340} size={70} bold>
					P {R('↑')} → Qd {R('↓')}
				</L>
				<L at={c('Baligtad') + 0.3} x={1360} y={420} size={70} bold>
					P {G('↓')} → Qd {G('↑')}
				</L>
				<Chip at={c('galaw nila')} x={1360} y={520} color={C.pink} rot={-4} size={44}>
					BALIGTAD!
				</Chip>
				<L at={c('independent variable')} x={1000} y={640} size={42} align="left">
					{Y('Presyo')} = independent variable
				</L>
				<L at={c('dependent variable')} x={1000} y={710} size={42} align="left">
					{B('Qd')} = dependent variable
				</L>
				<Box at={c('ceteris paribus')} x={990} y={780} w={760} h={190} color={C.yellow} />
				<L at={c('ceteris paribus')} x={1370} y={830} size={50} bold color={C.yellow}>
					Ceteris paribus
				</L>
				<L at={c('presyo lang ang nagbabago')} x={1370} y={905} size={40}>
					presyo lang ang nagbabago
				</L>
				<Icon name="lock" at={c('pare pareho')} x={1060} y={905} s={70} color={C.dim} />
				<Icon name="lock" at={c('lahat ng iba')} x={1690} y={905} s={70} color={C.dim} />
			</>
		),
	},
	{
		para: 4,
		render: (c) => (
			<>
				<L at={c('Bakit nga ba')} x={960} y={200} size={54} bold>
					Bakit bumababa ang bibilhin kapag {R('presyo ↑')}?
				</L>
				<Box at={c('substitution effect')} x={110} y={290} w={820} h={680} color={C.blue} />
				<L at={c('substitution effect')} x={520} y={350} size={52} bold color={C.blue}>
					1 · Substitution effect
				</L>
				<L at={c('Naghahanap ka ng pamalit')} x={520} y={430} size={42}>
					naghahanap ng {Y('pamalit')}
				</L>
				<Icon name="pill" at={c('branded na gamot')} x={300} y={620} s={170} color={C.pink} />
				<L at={c('branded na gamot')} x={300} y={760} size={40}>
					Branded {R('₱₱₱')}
				</L>
				<Arrow at={c('lumipat ka sa generic') - 0.2} x1={420} y1={620} x2={600} y2={620} />
				<Icon name="pill" at={c('generic')} x={720} y={620} s={170} color={C.green} />
				<L at={c('generic')} x={720} y={760} size={40}>
					Generic {G('₱')}
				</L>
				<Chip at={c('substitute good')} x={520} y={880} color={C.yellow} size={40}>
					generic = substitute good
				</Chip>
				<Box at={c('income effect')} x={990} y={290} w={820} h={680} color={C.orange} />
				<L at={c('income effect')} x={1400} y={350} size={52} bold color={C.orange}>
					2 · Income effect
				</L>
				<Icon name="wallet" at={c('Pareho pa rin ang kita')} x={1190} y={580} s={160} color={C.green} />
				<L at={c('Pareho pa rin ang kita')} x={1190} y={710} size={40}>
					kita = pareho
				</L>
				<Icon name="tag" at={c('mas mahal')} x={1420} y={560} s={110} color={C.red} />
				<Icon name="arrowup" at={c('mas mahal') + 0.2} x={1500} y={520} s={80} color={C.red} />
				<Icon name="cart" at={c('mas kaunti')} x={1640} y={600} s={160} />
				<Icon name="arrowdown" at={c('mas kaunti') + 0.3} x={1740} y={560} s={80} color={C.red} />
				<L at={c('kaya mong bilhin')} x={1400} y={860} size={44}>
					mas {R('kaunti')} ang mabibili
				</L>
			</>
		),
	},
	{
		para: 5,
		render: (c) => (
			<>
				<Icon name="cup" at={c('kape at asukal')} x={640} y={430} s={220} color={C.orange} />
				<L at={c('kape at asukal')} x={640} y={590} size={50} bold>
					Kape
				</L>
				<L at={c('kape at asukal') + 0.3} x={960} y={430} size={110} bold>
					+
				</L>
				<Icon name="sugar" at={c('asukal')} x={1280} y={430} s={220} />
				<L at={c('asukal')} x={1280} y={590} size={50} bold>
					Asukal
				</L>
				<H at={c('Complementary goods')} y={220} size={78}>
					COMPLEMENTARY GOODS
				</H>
				<Chip at={c('bumaba ang presyo ng kape')} x={640} y={700} color={C.green}>
					presyo ↓
				</Chip>
				<Icon name="people" at={c('dumami ang bumibili')} x={640} y={850} s={130} color={C.green} />
				<Arrow at={c('tataas din ang demand') - 0.2} x1={760} y1={760} x2={1150} y2={720} bend={-0.15} color={C.yellow} />
				<Chip at={c('tataas din ang demand')} x={1280} y={700} color={C.green}>
					demand ↑
				</Chip>
				<Chip at={c('promo')} x={380} y={320} color={C.pink} rot={-10} size={46}>
					PROMO!
				</Chip>
				<Stick at={c('matalinong tindero')} x={1640} y={790} s={240} pose="point" flip hat="cap" mood="smile" />
				<L at={c('bumenta rin')} x={1280} y={860} size={42}>
					bebenta rin ang asukal!
				</L>
			</>
		),
	},
	{
		para: 6,
		render: (c) => (
			<>
				<Icon name="wallet" at={c('tumaas ang sahod')} x={820} y={220} s={110} color={C.green} />
				<L at={c('tumaas ang sahod')} x={900} y={220} size={56} bold align="left">
					Kita {G('↑')}
				</L>
				<Line at={c('karamihan')} x1={960} y1={300} x2={960} y2={760} color={C.dim} width={3} />
				<Icon name="shirt" at={c('karamihan ng produkto')} x={420} y={420} s={170} color={C.blue} />
				<Icon name="phone" at={c('karamihan ng produkto') + 0.2} x={620} y={420} s={150} color={C.blue} />
				<L at={c('normal goods')} x={520} y={580} size={58} bold color={C.green}>
					NORMAL GOODS
				</L>
				<L at={c('normal goods') + 0.3} x={520} y={660} size={46}>
					demand {G('↑')}
				</L>
				<Icon name="noodles" at={c('instant noodles')} x={1300} y={420} s={170} color={C.orange} />
				<Icon name="can" at={c('sardinas')} x={1520} y={420} s={160} />
				<L at={c('inferior goods')} x={1400} y={580} size={58} bold color={C.pink}>
					INFERIOR GOODS
				</L>
				<L at={c('inferior goods') + 0.3} x={1400} y={660} size={46}>
					demand {R('↓')}
				</L>
				<Icon name="calendar" at={c('Disyembre')} x={520} y={880} s={130} color={C.yellow} />
				<L at={c('Disyembre')} x={680} y={880} size={44} align="left">
					Disyembre
				</L>
				<Icon name="gift" at={c('bonus')} x={1000} y={880} s={130} color={C.pink} />
				<L at={c('halos lahat')} x={1100} y={880} size={44} align="left">
					demand {G('↑')} sa halos lahat!
				</L>
			</>
		),
	},
	{
		para: 7,
		render: (c) => (
			<>
				{[
					['kita', 'Kita', 420, 215],
					['panlasa', 'Panlasa', 960, 215],
					['kaugnay', 'Kaugnay na produkto', 1500, 215],
					['inaasahan', 'Inaasahan', 420, 300],
					['dami ng mamimili', 'Dami ng mamimili', 960, 300],
					['okasyon', 'Okasyon', 1500, 300],
				].map(([k, label, x, y]) => (
					<Chip key={k as string} at={c(k as string)} x={x as number} y={y as number} size={38} color={C.orange}>
						{label}
					</Chip>
				))}
				<Graph
					at={c('nagpapalipat')}
					x={300}
					y={410}
					w={820}
					h={520}
					curves={[
						{at: c('nagpapalipat'), pts: [[0.12, 0.92], [0.78, 0.1]], color: C.blue, label: 'D'},
						{at: c('pakanan'), pts: [[0.34, 0.92], [1.0, 0.1]], color: C.green, label: 'D₂', dash: true},
						{at: c('pakaliwa'), pts: [[0.0, 0.7], [0.5, 0.06]], color: C.red, label: 'D₀', labelAt: [0.0, 0.76], dash: true},
					]}
					dots={[
						{at: c('gagalaw ka lang'), on: [0, 0.3], color: C.yellow},
						{at: c('loob ng parehong kurba'), on: [0, 0.62], color: C.yellow},
					]}
				/>
				<Arrow at={c('lilipat ang kurba')} x1={620} y1={640} x2={790} y2={640} color={C.green} width={7} />
				<L at={c('pakanan')} x={1260} y={500} size={50} bold align="left" color={C.green}>
					Demand ↑ → PAKANAN
				</L>
				<Arrow at={c('pakaliwa') - 0.1} x1={560} y1={760} x2={420} y2={760} color={C.red} width={7} />
				<L at={c('pakaliwa')} x={1260} y={590} size={50} bold align="left" color={C.red}>
					Demand ↓ → PAKALIWA
				</L>
				<Box at={c('Pero kung presyo lang')} x={1230} y={700} w={600} h={190} color={C.yellow} />
				<L at={c('Pero kung presyo lang')} x={1530} y={755} size={42}>
					presyo lang ang nagbago?
				</L>
				<L at={c('gagalaw ka lang')} x={1530} y={830} size={42} bold color={C.yellow}>
					galaw sa loob ng kurba
				</L>
			</>
		),
	},
	{
		para: 8,
		render: (c) => (
			<>
				<H at={c('May tatlong paraan')} y={195}>
					3 paraan ng pagpapakita ng demand
				</H>
				<Box at={c('demand schedule')} x={110} y={290} w={520} h={640} color={C.blue} />
				<L at={c('demand schedule')} x={370} y={350} size={48} bold color={C.blue}>
					Demand Schedule
				</L>
				<Table
					at={c('talaan ng presyo')}
					x={200}
					y={430}
					cols={[170, 170]}
					rowH={80}
					size={40}
					rows={[{cells: ['P', 'Qd']}, {cells: ['₱5', '10']}, {cells: ['₱4', '20']}, {cells: ['₱3', '30']}, {cells: ['₱2', '40']}]}
				/>
				<Box at={c('demand curve')} x={700} y={290} w={520} h={640} color={C.green} />
				<L at={c('demand curve')} x={960} y={350} size={48} bold color={C.green}>
					Demand Curve
				</L>
				<Graph at={c('ang graph')} x={790} y={460} w={360} h={360} curves={[{at: c('pababa'), pts: [[0.08, 0.92], [0.92, 0.08]], color: C.blue, label: 'D'}]} />
				<Box at={c('demand function')} x={1290} y={290} w={520} h={640} color={C.orange} />
				<L at={c('demand function')} x={1550} y={350} size={48} bold color={C.orange}>
					Demand Function
				</L>
				<L at={c('isang equation')} x={1550} y={500} size={40} color={C.dim}>
					isang equation
				</L>
				<L at={c('Q d equals')} x={1550} y={620} size={76} bold color={C.yellow}>
					Qd = a − bP
				</L>
			</>
		),
	},
	// ================= 2 SUPLAY =================
	{
		para: 9,
		render: (c) => (
			<>
				<H at={c('Ang suplay ay')} y={250} size={120}>
					SUPLAY
				</H>
				<Under at={c('Ang suplay ay') + 0.6} x={780} y={320} w={360} color={C.green} />
				<L at={c('dami ng produkto')} x={960} y={400} size={50}>
					dami ng produkto o serbisyo na
				</L>
				<L at={c('handa at kayang')} x={960} y={475} size={56} bold>
					{G('HANDA')} at {G('KAYANG')} ipagbili ng prodyuser
				</L>
				<L at={c('ibat ibang presyo')} x={960} y={550} size={44} color={C.dim}>
					sa iba't ibang presyo, sa isang takdang panahon
				</L>
				<Icon name="stall" at={c('individual supply') - 0.4} x={480} y={760} s={190} color={C.orange} />
				<L at={c('individual supply')} x={480} y={910} size={46} bold color={C.orange}>
					Individual supply
				</L>
				<Icon name="stall" at={c('pinagsama sama')} x={1150} y={760} s={160} color={C.green} />
				<L at={c('pinagsama sama') + 0.1} x={1265} y={760} size={60} bold>
					+
				</L>
				<Icon name="stall" at={c('pinagsama sama') + 0.2} x={1380} y={760} s={160} color={C.green} />
				<L at={c('pinagsama sama') + 0.3} x={1495} y={760} size={60} bold>
					+
				</L>
				<Icon name="stall" at={c('pinagsama sama') + 0.4} x={1610} y={760} s={160} color={C.green} />
				<L at={c('market supply')} x={1380} y={910} size={46} bold color={C.green}>
					Market supply
				</L>
			</>
		),
	},
	{
		para: 10,
		render: (c) => (
			<>
				<H at={c('Batas ng Suplay')} y={200}>
					Batas ng Suplay
				</H>
				<Graph
					at={c('Batas ng Suplay') + 0.3}
					x={230}
					y={320}
					w={560}
					h={520}
					curves={[{at: c('kapag tumaas ang presyo'), pts: [[0.08, 0.1], [0.92, 0.92]], color: C.green, label: 'S'}]}
					dots={[
						{at: c('tataas din ang dami'), on: [0, 0.2], color: C.dim},
						{at: c('tataas din ang dami') + 0.4, on: [0, 0.8], label: 'P↑  Q↑', color: C.green, guides: true},
					]}
				/>
				<L at={c('tumaas ang presyo')} x={1360} y={340} size={70} bold>
					P {G('↑')} → Qs {G('↑')}
				</L>
				<Chip at={c('Magkapareho')} x={1360} y={440} color={C.green} rot={-4} size={44}>
					MAGKAPAREHO ANG DIREKSYON!
				</Chip>
				<Icon name="moneybag" at={c('gaganahan')} x={1060} y={590} s={130} color={C.yellow} />
				<L at={c('mas malaki ang kikitain')} x={1150} y={590} size={42} align="left">
					mas malaki ang kikitain!
				</L>
				<L at={c('independent variable')} x={1000} y={720} size={40} align="left">
					{Y('Presyo')} = independent · {G('Qs')} = dependent
				</L>
				<Box at={c('supply function')} x={1100} y={800} w={540} h={130} color={C.yellow} />
				<L at={c('Q s equals')} x={1370} y={865} size={68} bold color={C.yellow}>
					Qs = c + dP
				</L>
			</>
		),
	},
	{
		para: 11,
		render: (c) => (
			<>
				<H at={c('hindi lang presyo')} y={180} size={66}>
					Mga salik ng suplay (hindi presyo)
				</H>
				<Tile at={c('Una, teknolohiya')} x={330} y={410} w={590} size={34} icon="gear" ic={C.blue} title="1 · Teknolohiya" sub="bagong makina" subAt={c('bagong makina')} sub2={<>suplay {G('↑')}</>} sub2At={c('tataas ang suplay')} />
				<Tile
					at={c('halaga ng mga salik')}
					x={960}
					y={410}
					w={590}
					size={34}
					icon="crate"
					icon2="ship"
					ic={C.orange}
					title="2 · Halaga ng salik"
					sub="mura → suplay ↑"
					subAt={c('Kapag mura')}
					sub2={<>hal. {Y('China')}</>}
					sub2At={c('China')}
				/>
				<Tile at={c('inaasahan ng prodyuser')} x={1590} y={410} w={590} size={34} icon="warehouse" icon2="lock" ic={C.pink} title="3 · Inaasahan" sub="itago ang paninda" subAt={c('itago muna')} sub2={<>{P('HOARDING')} → presyo {R('↑')}</>} sub2At={c('hoarding')} />
				<Tile at={c('Pang apat')} x={330} y={800} w={590} size={34} icon="stall" ic={C.green} title="4 · Dami ng prodyuser" sub="mas marami → suplay ↑" subAt={c('dami ng prodyuser') + 0.4} />
				<Tile
					at={c('buwis at subsidy')}
					x={960}
					y={800}
					w={590}
					size={34}
					icon="gov"
					ic={C.yellow}
					title="5 · Buwis / Subsidy"
					sub={<>buwis → suplay {R('↓')}</>}
					subAt={c('buwis ay nagpapaliit')}
					sub2={<>subsidy → suplay {G('↑')}</>}
					sub2At={c('subsidy ay nagpapalaki')}
				/>
				<Tile at={c('nagwelga')} x={1590} y={800} w={590} size={34} icon="placard" icon2="sugar" ic={C.red} title="Welga" sub="pabrika ng asukal" subAt={c('pabrika ng asukal')} sub2={<>suplay {R('↓')}</>} sub2At={c('bababa ang suplay')} />
			</>
		),
	},
	// ================= 3 PAMILIHAN =================
	{
		para: 12,
		render: (c) => (
			<>
				<L at={c('nagtagpo')} x={960} y={200} size={56} bold>
					{B('Demand')} ✕ {G('Suplay')}
				</L>
				<H at={c('Dito pumapasok ang pamilihan')} y={290} size={96}>
					PAMILIHAN
				</H>
				<Stick at={c('nagkikita ang mamimili')} x={500} y={610} s={270} pose="wave" hold="coin" hair="long" />
				<L at={c('mamimili')} x={500} y={820} size={42} bold color={C.blue}>
					mamimili
				</L>
				<Icon name="stall" at={c('nagtitinda') - 0.2} x={1480} y={560} s={300} color={C.orange} />
				<Stick at={c('nagtitinda')} x={1260} y={640} s={240} pose="happy" flip hat="cap" />
				<L at={c('nagtitinda') + 0.2} x={1360} y={820} size={42} bold color={C.orange}>
					nagtitinda
				</L>
				<Arrow at={c('magtakda ng presyo')} x1={640} y1={520} x2={1120} y2={520} bend={-0.12} color={C.yellow} />
				<L at={c('magtakda ng presyo')} x={880} y={420} size={40} color={C.yellow}>
					₱ presyo
				</L>
				<Arrow at={c('magpalitan ng produkto')} x1={1120} y1={640} x2={640} y2={640} bend={-0.12} color={C.green} />
				<L at={c('magpalitan ng produkto')} x={880} y={740} size={40} color={C.green}>
					produkto
				</L>
				<Chip at={c('pisikal')} x={560} y={930} color={C.white}>
					pisikal · palengke
				</Chip>
				<Icon name="laptop" at={c('virtual market')} x={1100} y={920} s={110} color={C.blue} />
				<Chip at={c('online shop')} x={1450} y={930} color={C.blue}>
					virtual · online shop
				</Chip>
			</>
		),
	},
	{
		para: 13,
		render: (c) => (
			<>
				<H at={c('may ekilibriyo')} x={530} y={200}>
					EKILIBRIYO
				</H>
				<L at={c('Kapag pantay')} x={530} y={270} size={38} color={C.dim}>
					dami ng demand = dami ng suplay
				</L>
				<Graph
					at={c('Kapag pantay')}
					x={200}
					y={330}
					w={640}
					h={540}
					curves={[
						{at: c('dami ng demand'), pts: [[0.1, 0.9], [0.9, 0.1]], color: C.blue, label: 'D'},
						{at: c('dami ng suplay'), pts: [[0.1, 0.1], [0.9, 0.9]], color: C.green, label: 'S'},
					]}
					dots={[{at: c('may ekilibriyo'), on: [0, 0.5], color: C.yellow, guides: true}]}
				/>
				<L at={c('ekilibriyong presyo')} x={215} y={585} size={32} align="left" color={C.yellow}>
					ekilibriyong presyo
				</L>
				<L at={c('ekilibriyong kantidad')} x={523} y={930} size={34} color={C.yellow}>
					ekilibriyong kantidad
				</L>
				<L at={c('Q d ay 50')} x={1380} y={290} size={52} bold color={C.blue}>
					Qd = 50 − 5P
				</L>
				<L at={c('Q s ay 5 P')} x={1380} y={370} size={52} bold color={C.green}>
					Qs = 5P
				</L>
				<Line at={c('itapat natin')} x1={1100} y1={425} x2={1660} y2={425} color={C.dim} width={3} />
				<L at={c('50 minus 5 P equals')} x={1380} y={490} size={52} bold>
					50 − 5P = 5P
				</L>
				<L at={c('Kaya 50 equals')} x={1380} y={570} size={52} bold>
					50 = 10P
				</L>
				<L at={c('P ay 5')} x={1380} y={660} size={64} bold color={C.yellow}>
					P = 5
				</L>
				<Ring at={c('P ay 5') + 0.4} cx={1380} cy={660} rx={140} ry={55} />
				<L at={c('Ilagay ang 5')} x={1380} y={760} size={46}>
					Q = 50 − 5(5)
				</L>
				<L at={c('dami ay 25')} x={1380} y={850} size={64} bold color={C.yellow}>
					Q = 25
				</L>
				<Ring at={c('dami ay 25') + 0.4} cx={1380} cy={850} rx={150} ry={55} />
			</>
		),
	},
	{
		para: 14,
		render: (c) => (
			<>
				<H at={c('disekilibriyo')} y={195}>
					DISEKILIBRIYO
				</H>
				<Graph
					at={c('Kapag hindi pantay')}
					x={230}
					y={300}
					w={640}
					h={560}
					curves={[
						{at: c('Kapag hindi pantay'), pts: [[0.1, 0.9], [0.9, 0.1]], color: C.blue, label: 'D'},
						{at: c('Kapag hindi pantay') + 0.3, pts: [[0.1, 0.1], [0.9, 0.9]], color: C.green, label: 'S'},
					]}
					hlines={[
						{at: c('shortage'), v: 0.27, color: C.red, label: 'shortage'},
						{at: c('surplus'), v: 0.75, color: C.orange, label: 'surplus'},
					]}
				/>
				<Box at={c('mas malaki ang demand')} x={1080} y={290} w={740} h={300} color={C.red} />
				<L at={c('mas malaki ang demand')} x={1450} y={350} size={48} bold>
					Demand {'>'} Suplay
				</L>
				<L at={c('shortage')} x={1450} y={430} size={52} bold color={C.red}>
					SHORTAGE (kakulangan)
				</L>
				<L at={c('tumataas ang presyo')} x={1450} y={515} size={44}>
					presyo {R('↑')}
				</L>
				<Box at={c('mas malaki ang suplay')} x={1080} y={630} w={740} h={300} color={C.orange} />
				<L at={c('mas malaki ang suplay')} x={1450} y={690} size={48} bold>
					Suplay {'>'} Demand
				</L>
				<L at={c('surplus')} x={1450} y={770} size={52} bold color={C.orange}>
					SURPLUS (kalabisan)
				</L>
				<L at={c('bumababa ang presyo')} x={1450} y={855} size={44}>
					presyo {G('↓')}
				</L>
			</>
		),
	},
	{
		para: 15,
		render: (c) => {
			const o = c('Halimbawa');
			return (
				<>
					<H at={c('apat na estruktura')} y={185} size={66}>
						4 na Estruktura ng Pamilihan
					</H>
					<Structs at={c('apat na estruktura') + 0.3} active={0} />
					<L at={c('ganap')} x={960} y={400} size={56} bold color={C.yellow}>
						Ganap (perpektong) kompetisyon
					</L>
					{[260, 610, 960, 1310, 1660].map((x, i) => (
						<Icon key={x} name="stall" at={c('Maraming nagtitinda') + i * 0.12} x={x} y={580} s={160} color={C.green} out={o} />
					))}
					<L at={c('pare pareho ang produkto')} x={960} y={740} size={46} out={o}>
						maraming nagtitinda · pare-pareho ang produkto
					</L>
					<L at={c('walang sinuman')} x={960} y={820} size={46} out={o}>
						{R('walang')} may kontrol sa presyo
					</L>
					<Icon name="house" at={c('paligid ng paaralan')} x={330} y={600} s={200} color={C.yellow} />
					<L at={c('paligid ng paaralan')} x={330} y={740} size={38}>
						paaralan
					</L>
					<Icon name="stall" at={c('tindahan ng pagkain')} x={560} y={540} s={120} color={C.orange} />
					<Icon name="stall" at={c('tindahan ng pagkain') + 0.15} x={560} y={680} s={120} color={C.orange} />
					<Stick at={c('estudyante')} x={790} y={630} s={200} pose="cheer" hat="grad" />
					<L at={c('marami ang pagpipilian')} x={1000} y={540} size={44} align="left">
						✓ maraming pagpipilian
					</L>
					<L at={c('abot kaya')} x={1000} y={620} size={44} align="left">
						✓ abot-kaya ang presyo
					</L>
					<L at={c('Kapag maraming nagbukas')} x={1000} y={760} size={42} align="left">
						maraming tindahan → kita ng bawat isa {R('↓')}
					</L>
					<L at={c('talipapa')} x={1000} y={850} size={42} align="left" color={C.orange}>
						talipapa {G('↑')} → benta ng bawat tindero {R('↓')}
					</L>
				</>
			);
		},
	},
	{
		para: 16,
		render: (c) => (
			<>
				<Structs at={c.s} active={1} />
				<L at={c('monopolistikong kompetisyon')} x={960} y={410} size={56} bold color={C.yellow}>
					Monopolistikong kompetisyon
				</L>
				<L at={c('Marami pa ring nagbebenta')} x={960} y={480} size={42}>
					maraming nagbebenta ng magkatulad na produkto
				</L>
				{(
					[
						['brand', C.blue, 420],
						['kalidad', C.pink, 800],
						['packaging', C.green, 1180],
						['serbisyo', C.orange, 1560],
					] as [string, string, number][]
				).map(([k, col, x], i) => (
					<React.Fragment key={k}>
						<Icon name={i % 2 ? 'bottle' : 'box'} at={c(k)} x={x} y={650} s={150} color={col} />
						<Chip at={c(k) + 0.1} x={x} y={790} color={col} size={38}>
							{k}
						</Chip>
					</React.Fragment>
				))}
				<L at={c('sabon')} x={960} y={920} size={46} color={C.dim}>
					hal. iba't ibang brand ng sabon at shampoo
				</L>
			</>
		),
	},
	{
		para: 17,
		render: (c) => (
			<>
				<Structs at={c.s} active={2} />
				<L at={c('oligopolyo')} x={960} y={410} size={56} bold color={C.yellow}>
					Oligopolyo
				</L>
				<L at={c('Kaunti lang')} x={540} y={490} size={44}>
					{Y('kaunti')} lang ang nagbebenta
				</L>
				<Icon name="drum" at={c('langis')} x={330} y={680} s={150} color={C.orange} />
				<Icon name="pump" at={c('langis') + 0.2} x={510} y={680} s={150} color={C.orange} />
				<Icon name="tower" at={c('telco')} x={720} y={680} s={160} color={C.blue} />
				<L at={c('langis')} x={420} y={840} size={38}>
					langis
				</L>
				<L at={c('telco')} x={720} y={840} size={38}>
					telco
				</L>
				<Icon name="box" at={c('pinapalawak')} x={1150} y={610} s={130} color={C.green} />
				<L at={c('pinapalawak')} x={1240} y={610} size={42} align="left">
					pinapalawak ang produkto
				</L>
				<Icon name="mega" at={c('pag aanunsiyo')} x={1150} y={800} s={130} color={C.pink} />
				<L at={c('pag aanunsiyo')} x={1240} y={800} size={42} align="left">
					malawak na pag-aanunsiyo
				</L>
			</>
		),
	},
	{
		para: 18,
		render: (c) => (
			<>
				<Structs at={c.s} active={3} />
				<L at={c('monopolyo')} x={960} y={410} size={56} bold color={C.yellow}>
					Monopolyo
				</L>
				<Icon name="crown" at={c('Iisa lang')} x={460} y={620} s={200} color={C.yellow} />
				<Icon name="factory" at={c('Iisa lang') + 0.3} x={460} y={790} s={150} />
				<L at={c('Iisa lang')} x={680} y={600} size={46} align="left">
					{Y('iisa')} lang ang prodyuser
				</L>
				<L at={c('walang malapit')} x={680} y={680} size={46} align="left">
					walang malapit na kapalit
				</L>
				<Icon name="tag" at={c('tataas ang presyo')} x={720} y={830} s={110} color={C.red} />
				<L at={c('tataas ang presyo')} x={800} y={830} size={50} bold align="left" color={C.red}>
					presyo ↑
				</L>
				<Stick at={c('mababawasan')} x={1560} y={720} s={260} pose="sad" />
				<L at={c('benepisyo')} x={1560} y={940} size={40}>
					benepisyo ng konsyumer {R('↓')}
				</L>
			</>
		),
	},
	// ================= 4 INTERBENSYON =================
	{
		para: 19,
		render: (c) => {
			const o = c('mag ingat');
			return (
				<>
					<Icon name="scale" at={c('balanse')} x={960} y={270} s={140} color={C.yellow} out={o} />
					<L at={c('konsyumer')} x={820} y={300} size={40} align="right" color={C.blue} out={o}>
						konsyumer
					</L>
					<L at={c('prodyuser')} x={1100} y={300} size={40} align="left" color={C.green} out={o}>
						prodyuser
					</L>
					<Line at={c('price ceiling ay')} x1={300} y1={420} x2={300} y2={930} color={C.dim} width={4} out={o} />
					<L at={c('price ceiling ay')} x={300} y={385} size={36} color={C.dim} out={o}>
						Presyo
					</L>
					<Line at={c('price ceiling ay')} x1={230} y1={480} x2={760} y2={480} color={C.red} width={8} out={o} />
					<L at={c('pinakamataas')} x={800} y={460} size={46} bold align="left" color={C.red} out={o}>
						PRICE CEILING = pinakamataas na presyo
					</L>
					<Icon name="shield" at={c('Pinoprotektahan nito ang konsyumer')} x={860} y={560} s={90} color={C.blue} out={o} />
					<L at={c('Pinoprotektahan nito ang konsyumer')} x={930} y={560} size={42} align="left" out={o}>
						protektado ang {B('konsyumer')}
					</L>
					<Line at={c('price floor naman')} x1={230} y1={850} x2={760} y2={850} color={C.green} width={8} out={o} />
					<L at={c('pinakamababang presyo')} x={800} y={830} size={46} bold align="left" color={C.green} out={o}>
						PRICE FLOOR = pinakamababang presyo
					</L>
					<Icon name="shield" at={c('kita ng prodyuser')} x={860} y={930} s={90} color={C.green} out={o} />
					<L at={c('kita ng prodyuser')} x={930} y={930} size={42} align="left" out={o}>
						protektado ang {G('prodyuser')}
					</L>
					<Arrow at={c('price ceiling ay') + 0.5} x1={420} y1={490} x2={420} y2={620} color={C.red} out={o} />
					<Arrow at={c('price floor naman') + 0.5} x1={560} y1={840} x2={560} y2={710} color={C.green} out={o} />
					<Chip at={c('minimum na sahod')} x={500} y={680} color={C.yellow} size={36} out={o}>
						minimum wage = price floor
					</Chip>
					<L at={c('mag ingat')} x={960} y={230} size={70} bold color={C.orange}>
						⚠ Mag-ingat!
					</L>
					<Tile at={c('masyadong mababa ang ceiling')} x={520} y={540} w={760} h={300} icon="arrowdown" ic={C.red} title="Ceiling na masyadong mababa" sub={<>→ {R('SHORTAGE')}</>} subAt={c('magka shortage')} size={42} />
					<Tile at={c('masyadong mataas ang floor')} x={1400} y={540} w={760} h={300} icon="arrowup" ic={C.green} title="Floor na masyadong mataas" sub={<>→ {Y('SURPLUS')}</>} subAt={c('magka surplus')} size={42} />
					<Chip at={c('ipatupad')} x={960} y={850} color={C.yellow} size={44}>
						ipatupad ayon sa pangangailangan
					</Chip>
				</>
			);
		},
	},
	{
		para: 20,
		render: (c) => (
			<>
				<Icon name="gov" at={c.s} x={960} y={500} s={280} color={C.yellow} />
				<L at={c.s + 0.3} x={960} y={700} size={46} bold color={C.yellow}>
					Pamahalaan
				</L>
				<Icon name="people" at={c('buwis')} x={330} y={500} s={200} />
				<Arrow at={c('singil')} x1={460} y1={440} x2={790} y2={440} bend={-0.15} color={C.red} />
				<L at={c('buwis')} x={620} y={330} size={50} bold color={C.red}>
					₱ BUWIS
				</L>
				<L at={c('singil')} x={620} y={260} size={34} color={C.dim}>
					singil ng pamahalaan
				</L>
				<Icon name="gift" at={c('subsidy')} x={1600} y={500} s={200} color={C.green} />
				<Arrow at={c('subsidy') + 0.2} x1={1130} y1={560} x2={1470} y2={560} bend={-0.15} color={C.green} />
				<L at={c('subsidy')} x={1300} y={690} size={50} bold color={C.green}>
					SUBSIDY
				</L>
				<L at={c('tulong o benepisyo')} x={1300} y={760} size={34} color={C.dim}>
					tulong o benepisyo
				</L>
			</>
		),
	},
	{
		para: 21,
		render: (c) => (
			<>
				<H at={c('regulasyon')} y={195}>
					REGULASYON
				</H>
				<Icon name="laptop" at={c('online seller')} x={380} y={460} s={200} color={C.blue} />
				<Icon name="box" at={c('pekeng produkto')} x={600} y={470} s={150} color={C.orange} />
				<Chip at={c('pekeng produkto') + 0.3} x={600} y={360} color={C.red} rot={-12} size={44}>
					PEKE!
				</Chip>
				<L at={c('tiwala ng konsyumer')} x={500} y={640} size={42}>
					tiwala ng konsyumer {R('↓')}
				</L>
				<L at={c('hindi pantay ang kompetisyon')} x={500} y={710} size={42}>
					hindi pantay na kompetisyon
				</L>
				<L at={c('asymmetric information')} x={1400} y={320} size={52} bold color={C.yellow}>
					Asymmetric information
				</L>
				<Stick at={c('alam ng nagbebenta')} x={1200} y={570} s={220} pose="happy" hat="cap" />
				<Icon name="bulb" at={c('alam ng nagbebenta') + 0.2} x={1200} y={400} s={90} color={C.yellow} />
				<Stick at={c('bumibili')} x={1600} y={570} s={220} pose="think" hair="bun" flip />
				<Icon name="question" at={c('bumibili') + 0.2} x={1600} y={400} s={90} color={C.pink} />
				<L at={c('mas marami ang alam')} x={1400} y={760} size={40}>
					mas marami ang alam ng nagbebenta
				</L>
				<Icon name="mega" at={c('i report')} x={680} y={900} s={110} color={C.green} />
				<Chip at={c('i report')} x={1060} y={900} color={C.green} size={44}>
					i-report sa awtoridad!
				</Chip>
			</>
		),
	},
	{
		para: 22,
		render: (c) => (
			<>
				<L at={c('Ilan pang konsepto')} x={960} y={200} size={52} bold>
					Ilan pang konsepto
				</L>
				<Icon name="lamp" at={c('ilaw sa kalsada')} x={360} y={430} s={200} color={C.yellow} />
				<Icon name="shield" at={c('pambansang depensa')} x={500} y={470} s={110} color={C.blue} />
				<L at={c('public goods')} x={400} y={620} size={50} bold color={C.yellow}>
					PUBLIC GOODS
				</L>
				<L at={c('para sa lahat')} x={400} y={700} size={42}>
					para sa lahat
				</L>
				<Icon name="phone" at={c('cellphone mo')} x={960} y={430} s={190} color={C.blue} />
				<L at={c('private goods')} x={960} y={620} size={50} bold color={C.blue}>
					PRIVATE GOODS
				</L>
				<L at={c('binabayaran')} x={960} y={700} size={42}>
					binabayaran, ikaw lang
				</L>
				<L at={c('externalities')} x={1540} y={340} size={50} bold color={C.orange}>
					EXTERNALITIES
				</L>
				<L at={c('epekto sa ibang tao')} x={1540} y={410} size={36}>
					epekto sa hindi kasali
				</L>
				<Icon name="syringe" at={c('bakuna')} x={1400} y={560} s={120} color={C.green} />
				<Icon name="book" at={c('edukasyon')} x={1560} y={560} s={120} color={C.green} />
				<L at={c('Positibo')} x={1480} y={670} size={40} bold color={C.green}>
					+ positibo
				</L>
				<Icon name="smoke" at={c('polusyon')} x={1480} y={810} s={140} color={C.red} />
				<L at={c('negatibo')} x={1480} y={930} size={40} bold color={C.red}>
					− negatibo
				</L>
			</>
		),
	},
	{
		para: 23,
		render: (c) => (
			<>
				<L at={c('paano ka makakatulong')} x={960} y={220} size={52} bold>
					Paano ka makakatulong bilang mag-aaral?
				</L>
				<Stick at={c('Mag aral nang mabuti')} x={960} y={560} s={300} pose="cheer" hat="grad" hold="book" />
				<Icon name="star" at={c('responsableng')} x={640} y={500} s={110} color={C.yellow} />
				<Icon name="star" at={c('responsableng') + 0.2} x={1280} y={500} s={110} color={C.yellow} />
				<L at={c('Mag aral nang mabuti')} x={960} y={820} size={54} bold color={C.green}>
					Mag-aral nang mabuti
				</L>
				<L at={c('responsableng')} x={960} y={900} size={54} bold color={C.yellow}>
					+ responsableng mamamayan
				</L>
			</>
		),
	},
	// ================= 5 PAIKOT NA DALOY =================
	{
		para: 24,
		render: (c) => (
			<>
				<L at={c('limang aktor')} x={960} y={175} size={44} bold color={C.dim}>
					5 aktor ng ekonomiya
				</L>
				<Icon name="house" at={c('Ang sambahayan')} x={380} y={560} s={200} color={C.blue} />
				<L at={c('Ang sambahayan')} x={380} y={700} size={44} bold color={C.blue}>
					Sambahayan
				</L>
				<L at={c('lupa')} x={380} y={760} size={32} color={C.dim}>
					lupa · paggawa · kapital · negosyo
				</L>
				<Icon name="factory" at={c('Ang bahay kalakal')} x={1480} y={560} s={200} color={C.orange} />
				<L at={c('Ang bahay kalakal')} x={1480} y={700} size={44} bold color={C.orange}>
					Bahay-kalakal
				</L>
				<L at={c('gumagawa ng produkto')} x={1480} y={760} size={32} color={C.dim}>
					gumagawa ng produkto
				</L>
				<Icon name="gov" at={c('Ang pamahalaan')} x={930} y={300} s={160} color={C.yellow} />
				<L at={c('Ang pamahalaan')} x={1060} y={280} size={40} bold color={C.yellow} align="left">
					Pamahalaan
				</L>
				<L at={c('naniningil ng buwis')} x={1060} y={335} size={32} color={C.dim} align="left">
					buwis ↔ serbisyo
				</L>
				<Icon name="bank" at={c('sektor ng pananalapi')} x={930} y={830} s={160} color={C.green} />
				<L at={c('sektor ng pananalapi')} x={1060} y={810} size={40} bold color={C.green} align="left">
					Sektor ng pananalapi
				</L>
				<L at={c('ipon')} x={1060} y={865} size={32} color={C.dim} align="left">
					ipon → pautang
				</L>
				<Icon name="globe" at={c('panlabas na sektor')} x={1760} y={360} s={140} color={C.purple} />
				<L at={c('panlabas na sektor')} x={1700} y={225} size={38} bold color={C.purple}>
					Panlabas na sektor
				</L>
				<L at={c('nagluluwas')} x={1700} y={270} size={30} color={C.dim}>
					export · import
				</L>
				<Arrow at={c('naniningil ng buwis') + 0.5} x1={460} y1={430} x2={840} y2={330} bend={-0.15} color={C.dim} width={4} dash />
				<Arrow at={c('naniningil ng buwis') + 0.7} x1={1020} y1={360} x2={1400} y2={450} bend={-0.15} color={C.dim} width={4} dash />
				<Arrow at={c('ipon') + 0.2} x1={440} y1={690} x2={840} y2={820} bend={0.15} color={C.dim} width={4} dash />
				<Arrow at={c('pautang')} x1={1020} y1={820} x2={1420} y2={690} bend={0.15} color={C.dim} width={4} dash />
				<Arrow at={c('nag aangkat')} x1={1700} y1={420} x2={1580} y2={480} color={C.dim} width={4} dash />
				<Arrow at={c('ibinibigay ng sambahayan')} x1={500} y1={500} x2={1360} y2={500} bend={-0.08} color={C.blue} width={6} />
				<L at={c('ang paggawa', 1)} x={930} y={455} size={38} bold color={C.blue}>
					paggawa →
				</L>
				<Arrow at={c('binabayaran sila ng sahod')} x1={1360} y1={600} x2={500} y2={600} bend={-0.08} color={C.green} width={6} />
				<L at={c('sahod')} x={930} y={650} size={38} bold color={C.green}>
					← sahod
				</L>
				<Chip at={c('ginagastos')} x={930} y={560} color={C.orange} size={34}>
					sahod → gastos sa produkto
				</Chip>
			</>
		),
	},
	// ================= 6 PAMBANSANG KITA =================
	{
		para: 25,
		render: (c) => (
			<>
				<L at={c('Paano natin malalaman')} x={960} y={230} size={56} bold>
					Paano malalaman kung umuunlad?
				</L>
				<Icon name="chartup" at={c('economic performance')} x={960} y={440} s={200} color={C.green} />
				<L at={c('economic performance')} x={960} y={590} size={50} bold color={C.green}>
					Economic performance
				</L>
				<L at={c('Philippine Statistics Authority')} x={960} y={680} size={40} color={C.dim}>
					ayon sa PSA, 2 panukat:
				</L>
				<Pop at={c('ang GDP')} x={700} y={850}>
					<div style={{fontFamily: 'CabinSketch', fontWeight: 700, fontSize: 130, color: C.yellow}}>GDP</div>
				</Pop>
				<Pop at={c('ang GNI')} x={1220} y={850}>
					<div style={{fontFamily: 'CabinSketch', fontWeight: 700, fontSize: 130, color: C.blue}}>GNI</div>
				</Pop>
			</>
		),
	},
	{
		para: 26,
		render: (c) => (
			<>
				<H at={c('Bakit mahalagang sukatin')} y={190} size={66}>
					Bakit sinusukat ang pambansang kita?
				</H>
				<Icon name="factory" at={c('Una')} x={360} y={330} s={110} color={C.orange} />
				<L at={c('Una')} x={460} y={330} size={46} align="left">
					1 · antas ng produksyon sa isang taon
				</L>
				<Icon name="chartup" at={c('Pangalawa')} x={360} y={490} s={110} color={C.green} />
				<L at={c('Pangalawa')} x={460} y={490} size={46} align="left">
					2 · ihambing sa ibang taon: pataas o pababa?
				</L>
				<Icon name="doc" at={c('Pangatlo')} x={360} y={650} s={110} color={C.blue} />
				<L at={c('Pangatlo')} x={460} y={650} size={46} align="left">
					3 · gabay sa paggawa ng polisiya
				</L>
				<Icon name="question" at={c('pang apat')} x={360} y={810} s={110} color={C.red} />
				<L at={c('pang apat')} x={460} y={810} size={46} align="left">
					4 · kung wala: {R('haka-haka lang!')}
				</L>
			</>
		),
	},
	{
		para: 27,
		render: (c) => (
			<>
				<H at={c('Ang GDP')} x={420} y={250} size={120}>
					GDP
				</H>
				<L at={c('Gross Domestic Product')} x={420} y={350} size={44} color={C.yellow}>
					Gross Domestic Product
				</L>
				<L at={c('kabuuang halaga')} x={420} y={470} size={42} w={620}>
					kabuuang halaga ng {Y('tapos na')} produkto at serbisyo
				</L>
				<Box at={c('loob ng bansa')} x={900} y={220} w={880} h={440} color={C.green} />
				<L at={c('loob ng bansa')} x={1340} y={260} size={40} bold color={C.green}>
					sa LOOB ng bansa
				</L>
				{['crate', 'shirt', 'phone', 'jeep', 'rice'].map((n, i) => (
					<Icon key={n + i} name={n} at={c('loob ng bansa') + 0.2 + i * 0.15} x={1010 + i * 165} y={450} s={130} color={[C.orange, C.blue, C.pink, C.yellow, C.white][i]} />
				))}
				<L at={c('takdang panahon')} x={1340} y={600} size={36} color={C.dim}>
					sa isang takdang panahon
				</L>
				<Icon name="phone" at={c('buong cellphone')} x={560} y={830} s={170} color={C.green} />
				<Check at={c('buong cellphone') + 0.4} x={680} y={760} />
				<Icon name="battery" at={c('baterya')} x={900} y={830} s={150} color={C.red} />
				<Cross at={c('baterya') + 0.3} x={900} y={830} s={110} />
				<Chip at={c('double counting')} x={1420} y={830} color={C.yellow} size={46}>
					iwas double counting!
				</Chip>
			</>
		),
	},
	{
		para: 28,
		render: (c) => (
			<>
				<H at={c('Ang GNI')} x={960} y={230} size={120} color={C.blue}>
					GNI
				</H>
				<L at={c('Gross National Income')} x={960} y={330} size={48} color={C.blue}>
					Gross National Income
				</L>
				<L at={c('dating tinatawag')} x={960} y={400} size={38} color={C.dim}>
					(dating Gross National Product)
				</L>
				<Box at={c('kabuuang kita')} x={300} y={500} w={640} h={420} color={C.green} />
				<L at={c('kabuuang kita')} x={620} y={540} size={36} color={C.green}>
					sa loob ng bansa
				</L>
				<Stick at={c('mamamayan')} x={480} y={760} s={200} pose="happy" hold="coin" />
				<Stick at={c('negosyo')} x={760} y={760} s={200} pose="happy" hat="cap" hold="briefcase" />
				<Icon name="plane" at={c('labas ng bansa')} x={1180} y={600} s={160} color={C.yellow} />
				<Stick at={c('labas ng bansa')} x={1420} y={760} s={200} pose="wave" hair="long" hold="moneybag" />
				<L at={c('labas ng bansa') + 0.3} x={1420} y={930} size={36} color={C.yellow}>
					sa labas ng bansa
				</L>
				<L at={c('nasa loob man')} x={960} y={1000} size={40} bold>
					kita ng {Y('mamamayan')}, nasaan man
				</L>
			</>
		),
	},
	{
		para: 29,
		render: (c) => {
			const o = c('Ang pormula');
			return (
				<>
					<Icon name="pin" at={c('GDP ay batay sa lugar')} x={300} y={270} s={110} color={C.yellow} out={o} />
					<L at={c('GDP ay batay sa lugar')} x={380} y={270} size={52} bold align="left" out={o}>
						{Y('GDP')} = batay sa {Y('LUGAR')}
					</L>
					<Icon name="people" at={c('GNI ay batay sa mamamayan')} x={1060} y={270} s={110} color={C.blue} out={o} />
					<L at={c('GNI ay batay sa mamamayan')} x={1140} y={270} size={52} bold align="left" out={o}>
						{B('GNI')} = batay sa {B('MAMAMAYAN')}
					</L>
					<Box at={c('dayuhang nagtatrabaho')} x={200} y={380} w={660} h={420} color={C.green} out={o} />
					<L at={c('dayuhang nagtatrabaho')} x={530} y={420} size={34} color={C.green} out={o}>
						Pilipinas
					</L>
					<Stick at={c('dayuhang nagtatrabaho')} x={400} y={620} s={210} pose="happy" hair="spike" glasses out={o} />
					<Icon name="factory" at={c('kompanya sa Pilipinas')} x={680} y={600} s={150} color={C.orange} out={o} />
					<Chip at={c('kasama sa GDP')} x={530} y={860} color={C.yellow} out={o}>
						dayuhan dito → GDP ✓
					</Chip>
					<Icon name="plane" at={c('remittance')} x={1150} y={520} s={160} color={C.blue} out={o} />
					<Icon name="moneybag" at={c('mga OFW')} x={1400} y={560} s={150} color={C.green} out={o} />
					<Arrow at={c('kasama sa GNI') - 0.3} x1={1480} y1={560} x2={1680} y2={560} color={C.green} out={o} />
					<L at={c('kasama sa GNI')} x={1730} y={560} size={52} bold color={C.blue} out={o}>
						PH
					</L>
					<Chip at={c('kasama sa GNI')} x={1400} y={860} color={C.blue} out={o}>
						remittance ng OFW → GNI ✓
					</Chip>
					<L at={c('GNI equals GDP')} x={960} y={330} size={84} bold>
						{B('GNI')} = {Y('GDP')}
					</L>
					<L at={c('plus ang kita')} x={960} y={470} size={52} bold color={C.green}>
						+ kita ng mga Pilipino mula sa ibang bansa
					</L>
					<L at={c('minus ang kita')} x={960} y={580} size={52} bold color={C.red}>
						− kita ng mga dayuhan na palabas ng bansa
					</L>
					<Line at={c('pinagsamang iyan')} x1={460} y1={650} x2={1460} y2={650} color={C.dim} width={3} />
					<Chip at={c('net primary income')} x={960} y={760} color={C.yellow} size={56}>
						= GDP + Net Primary Income
					</Chip>
				</>
			);
		},
	},
	{
		para: 30,
		render: (c) => {
			const o = c('Halimbawa, kung 50');
			return (
				<>
					<H at={c('tatlong paraan')} y={185} size={66} out={o}>
						3 Paraan ng Pagsukat ng GDP
					</H>
					<Box at={c('industrial origin')} x={90} y={260} w={560} h={730} color={C.green} out={o} />
					<L at={c('industrial origin')} x={370} y={315} size={42} bold color={C.green} out={o}>
						1 · Industrial Origin
					</L>
					<L at={c('value added')} x={370} y={370} size={32} color={C.dim} out={o}>
						(value added approach)
					</L>
					{(
						[
							['agrikultura', 'wheat', 'Agrikultura', 490],
							['industriya', 'factory', 'Industriya', 650],
							['serbisyo', 'bell', 'Serbisyo', 810],
						] as [string, string, string, number][]
					).map(([k, ic, lb, y]) => (
						<React.Fragment key={k}>
							<Icon name={ic} at={c(k)} x={230} y={y} s={110} color={C.green} out={o} />
							<L at={c(k)} x={310} y={y} size={42} align="left" out={o}>
								{lb}
							</L>
						</React.Fragment>
					))}
					<L at={c('serbisyo') + 0.5} x={370} y={940} size={32} color={C.yellow} out={o}>
						A + I + S
					</L>
					<Box at={c('income approach')} x={680} y={260} w={560} h={730} color={C.orange} out={o} />
					<L at={c('income approach')} x={960} y={315} size={42} bold color={C.orange} out={o}>
						2 · Income Approach
					</L>
					{(
						[
							['sahod', 'Sahod (W)', 400],
							['renta', 'Renta (R)', 460],
							['interes', 'Interes (i)', 520],
							['tubo', 'Tubo (P)', 580],
							['indirect business tax', 'Indirect business tax (IBT)', 640],
							['depresasyon', 'Depresasyon (D)', 700],
						] as [string, string, number][]
					).map(([k, lb, y]) => (
						<L key={k} at={c(k)} x={730} y={y} size={36} align="left" out={o}>
							{lb}
						</L>
					))}
					<L at={c('W plus R')} x={960} y={850} size={44} bold color={C.yellow} out={o}>
						W+R+i+P+IBT+D+F
					</L>
					<Box at={c('expenditure approach')} x={1270} y={260} w={560} h={730} color={C.blue} out={o} />
					<L at={c('expenditure approach')} x={1550} y={315} size={42} bold color={C.blue} out={o}>
						3 · Expenditure
					</L>
					{(
						[
							['C para sa', 'C = konsumo ng sambahayan', 420],
							['I para sa', 'I = pamumuhunan', 490],
							['G para sa', 'G = gastos ng pamahalaan', 560],
							['X minus M, ang export', 'X − M = export − import', 630],
						] as [string, string, number][]
					).map(([k, lb, y]) => (
						<L key={k} at={c(k)} x={1310} y={y} size={36} align="left" out={o}>
							{lb}
						</L>
					))}
					<L at={c('Kaya GDP equals')} x={1550} y={800} size={50} bold color={C.yellow} out={o}>
						GDP = C + I + G
					</L>
					<L at={c('Kaya GDP equals') + 0.6} x={1550} y={870} size={50} bold color={C.yellow} out={o}>
						+ (X − M)
					</L>
					<L at={c('Halimbawa, kung 50')} x={960} y={230} size={52} bold color={C.dim}>
						Halimbawa (expenditure):
					</L>
					{(
						[
							['50 ang C', 'C', '50', 340],
							['20 ang I', 'I', '20', 640],
							['15 ang G', 'G', '15', 940],
							['10 ang X', 'X', '10', 1240],
							['5 ang M', 'M', '5', 1540],
						] as [string, string, string, number][]
					).map(([k, v, n, x], i) => (
						<React.Fragment key={k}>
							<Box at={c(k)} x={x - 110} y={360} w={220} h={220} color={i === 4 ? C.red : C.blue} />
							<L at={c(k) + 0.1} x={x} y={420} size={52} bold color={C.blue}>
								{v}
							</L>
							<L at={c(k) + 0.2} x={x} y={510} size={76} bold color={i === 4 ? C.red : C.yellow}>
								{n}
							</L>
							{i < 4 ? (
								<L at={c(k) + 0.4} x={x + 150} y={470} size={60} bold>
									{i === 3 ? '−' : '+'}
								</L>
							) : null}
						</React.Fragment>
					))}
					<L at={c('ang GDP ay 90')} x={700} y={790} size={64} bold align="left">
						GDP =
					</L>
					<Count at={c('ang GDP ay 90') + 0.2} x={960} y={790} to={90} size={130} align="left" />
					<Ring at={c('ang GDP ay 90') + 1.1} cx={1035} cy={790} rx={150} ry={85} />
				</>
			);
		},
	},
	{
		para: 31,
		render: (c) => (
			<>
				<L at={c('Pero mag ingat')} x={960} y={200} size={60} bold color={C.orange}>
					⚠ Pagtaas ng kita ≠ laging pag-unlad
				</L>
				<L at={c('tumataas din ang presyo')} x={960} y={280} size={44}>
					dahil tumataas din ang presyo {R('↑')}
				</L>
				<Box at={c('Ang nominal')} x={160} y={380} w={740} h={520} color={C.orange} />
				<L at={c('Ang nominal')} x={530} y={440} size={52} bold color={C.orange}>
					NOMINAL / CURRENT
				</L>
				<Icon name="tag" at={c('kasalukuyang presyo')} x={530} y={610} s={170} color={C.orange} />
				<L at={c('kasalukuyang presyo')} x={530} y={790} size={42}>
					kasalukuyang presyo
				</L>
				<Box at={c('Ang real')} x={1020} y={380} w={740} h={520} color={C.green} />
				<L at={c('Ang real')} x={1390} y={440} size={52} bold color={C.green}>
					REAL / CONSTANT
				</L>
				<Icon name="calendar" at={c('base year')} x={1290} y={610} s={150} color={C.green} />
				<L at={c('base year')} x={1390} y={790} size={42}>
					presyo ng base year
				</L>
				<Chip at={c('deflator')} x={1540} y={620} color={C.yellow} size={36}>
					deflator
				</Chip>
				<Check at={c('totoong paglago')} x={1680} y={440} s={60} />
				<L at={c('totoong paglago')} x={1390} y={960} size={46} bold color={C.green}>
					= totoong paglago ✓
				</L>
			</>
		),
	},
	{
		para: 32,
		render: (c) => (
			<>
				<H at={c('growth rate')} y={200}>
					Growth Rate
				</H>
				<Frac at={c('Kunin ang GNI ngayon')} x={960} y={380} lhs="Growth rate =" num="GNI ngayon − GNI dati" den="GNI dati" dur={2.2} size={52} />
				<Box at={c('mula 200')} x={430} y={960 - 260} w={150} h={260} color={C.blue} fill="rgba(144,212,255,0.15)" />
				<L at={c('mula 200')} x={505} y={660} size={44} bold color={C.blue}>
					200
				</L>
				<Box at={c('hanggang 220')} x={650} y={960 - 286} w={150} h={286} color={C.green} fill="rgba(174,232,164,0.15)" />
				<L at={c('hanggang 220')} x={725} y={634} size={44} bold color={C.green}>
					220
				</L>
				<L at={c('hanggang 220') + 0.4} x={1340} y={700} size={50}>
					(220 − 200) ÷ 200 × 100
				</L>
				<L at={c('ang growth rate ay')} x={1180} y={840} size={64} bold align="left">
					=
				</L>
				<Count at={c('10 percent')} x={1250} y={840} to={10} suffix="%" size={110} align="left" color={C.green} />
			</>
		),
	},
	{
		para: 33,
		render: (c) => (
			<>
				<H at={c('tatlong limitasyon')} y={195}>
					3 Limitasyon ng GDP at GNI
				</H>
				<Tile at={c('impormal na sektor')} x={360} y={470} icon="stall" ic={C.dim} title="Impormal na sektor" sub="underground economy" subAt={c('underground economy')} size={36} />
				<Cross at={c('underground economy') + 0.4} x={590} y={595} s={50} />
				<Tile at={c('kalidad ng buhay')} x={960} y={470} icon="heart" ic={C.pink} title="Kalidad ng buhay" size={36} />
				<Cross at={c('kalidad ng buhay') + 0.4} x={1190} y={595} s={50} />
				<Tile at={c('hatian ng kita')} x={1560} y={470} icon="pie" ic={C.yellow} title="Hatian ng kita" sub="pantay ba?" subAt={c('pantay ang hatian')} size={36} />
				<Cross at={c('hatian ng kita') + 0.4} x={1790} y={595} s={50} />
				<Icon name="chartup" at={c('tumaas nang malaki')} x={460} y={820} s={150} color={C.green} />
				<L at={c('tumaas nang malaki')} x={560} y={790} size={46} align="left">
					GDP {G('↑↑')} pero mahirap pa rin ang karamihan
				</L>
				<L at={c('iilang sektor')} x={560} y={870} size={42} align="left" color={C.orange}>
					→ napunta lang sa iilang sektor
				</L>
				<Stick at={c('mahirap pa rin')} x={1650} y={860} s={150} pose="sad" />
				<Stick at={c('mahirap pa rin') + 0.15} x={1770} y={860} s={140} pose="sad" hair="long" />
			</>
		),
	},
	// ================= 7 IMPLASYON =================
	{
		para: 34,
		render: (c) => (
			<>
				<H at={c('implasyon', 1)} y={250} size={110} color={C.red}>
					IMPLASYON
				</H>
				<L at={c('patuloy na pagtaas')} x={960} y={360} size={50}>
					{Y('patuloy')} na pagtaas ng {Y('pangkalahatang')} presyo
				</L>
				<Arrow at={c('paglipas ng panahon')} x1={300} y1={600} x2={1620} y2={480} bend={0.05} color={C.dim} />
				{['₱10', '₱12', '₱15', '₱19'].map((p, i) => (
					<Chip key={p} at={c('paglipas ng panahon') + 0.2 + i * 0.25} x={420 + i * 360} y={560 - i * 30} color={[C.green, C.yellow, C.orange, C.red][i]} size={44}>
						{p}
					</Chip>
				))}
				<Icon name="tv" at={c('malaking TV')} x={500} y={820} s={170} color={C.blue} />
				<L at={c('noong isang dekada')} x={680} y={790} size={40} align="left">
					pera noon → hindi na sapat ngayon
				</L>
				<Icon name="coin" at={c('halaga ng piso noon')} x={1380} y={830} s={170} color={C.yellow} />
				<L at={c('halaga ng piso noon')} x={1380} y={950} size={36}>
					piso noon
				</L>
				<Icon name="coin" at={c('halaga nito ngayon')} x={1640} y={850} s={110} color={C.orange} />
				<L at={c('halaga nito ngayon')} x={1640} y={950} size={36}>
					piso ngayon
				</L>
			</>
		),
	},
	{
		para: 35,
		render: (c) => (
			<>
				<Line at={c.s} x1={960} y1={250} x2={960} y2={900} color={C.dim} width={3} />
				<Icon name="arrowdown" at={c('bumababa')} x={500} y={460} s={220} color={C.green} />
				<L at={c('deplasyon')} x={500} y={670} size={70} bold color={C.green}>
					DEPLASYON
				</L>
				<L at={c('deplasyon') + 0.4} x={500} y={760} size={42}>
					presyo {G('↓')}
				</L>
				<Icon name="clock" at={c('bawat oras')} x={1260} y={420} s={170} color={C.red} />
				<Icon name="arrowup" at={c('bawat oras') + 0.2} x={1470} y={400} s={140} color={C.red} />
				<Icon name="arrowup" at={c('araw')} x={1560} y={380} s={140} color={C.red} />
				<Icon name="arrowup" at={c('linggo')} x={1650} y={360} s={140} color={C.red} />
				<Chip at={c('oras')} x={1180} y={600} size={36} color={C.orange}>
					bawat oras
				</Chip>
				<Chip at={c('araw')} x={1420} y={600} size={36} color={C.orange}>
					araw
				</Chip>
				<Chip at={c('linggo')} x={1620} y={600} size={36} color={C.orange}>
					linggo
				</Chip>
				<L at={c('hyperinflation')} x={1420} y={740} size={66} bold color={C.red}>
					HYPERINFLATION
				</L>
			</>
		),
	},
	{
		para: 36,
		render: (c) => (
			<>
				<H at={c('tatlong uri ng implasyon')} y={185} size={66}>
					3 Uri ng Implasyon
				</H>
				<Box at={c('demand pull')} x={90} y={270} w={560} h={700} color={C.blue} />
				<L at={c('demand pull')} x={370} y={330} size={46} bold color={C.blue}>
					Demand-pull
				</L>
				<Icon name="people" at={c('sambahayan')} x={260} y={500} s={150} color={C.blue} />
				<L at={c('mas malaki ang gustong bilhin') + 0.2} x={370} y={500} size={60} bold>
					{'>'}
				</L>
				<Icon name="rice" at={c('bigas')} x={480} y={500} s={130} color={C.yellow} />
				<L at={c('kayang isuplay')} x={370} y={680} size={38}>
					demand {'>'} suplay
				</L>
				<L at={c('kulang ang ani')} x={370} y={760} size={38}>
					hal. kulang ang ani ng bigas
				</L>
				<L at={c('kulang ang ani') + 0.4} x={370} y={880} size={48} bold color={C.red}>
					presyo ↑
				</L>
				<Box at={c('cost push')} x={680} y={270} w={560} h={700} color={C.orange} />
				<L at={c('cost push')} x={960} y={330} size={46} bold color={C.orange}>
					Cost-push
				</L>
				<L at={c('gastos sa produksyon')} x={960} y={410} size={36}>
					gastos sa produksyon {R('↑')}
				</L>
				<Icon name="drum" at={c('presyo ng langis')} x={820} y={560} s={140} color={C.orange} />
				<Icon name="arrowup" at={c('presyo ng langis') + 0.2} x={910} y={520} s={80} color={C.red} />
				<Arrow at={c('kaya tumaas din')} x1={940} y1={600} x2={1020} y2={600} />
				<Icon name="jeep" at={c('pamasahe')} x={1110} y={570} s={150} color={C.yellow} />
				<L at={c('pamasahe')} x={960} y={720} size={38}>
					pamasahe at produkto {R('↑')}
				</L>
				<Box at={c('structural inflation')} x={1270} y={270} w={560} h={700} color={C.purple} />
				<L at={c('structural inflation')} x={1550} y={330} size={46} bold color={C.purple}>
					Structural
				</L>
				<Icon name="bank" at={c('mahinang estruktura')} x={1550} y={510} s={170} color={C.purple} />
				<Line at={c('mahinang estruktura') + 0.5} x1={1500} y1={460} x2={1560} y2={560} color={C.red} width={5} />
				<L at={c('mahinang estruktura')} x={1550} y={680} size={38}>
					mahinang estruktura
				</L>
				<L at={c('maling pamamahala')} x={1550} y={760} size={36} w={480}>
					maling pamamahala sa salapi at gastusin
				</L>
			</>
		),
	},
	{
		para: 37,
		render: (c) => (
			<>
				<L at={c('nakikinabang')} x={500} y={230} size={58} bold color={C.green}>
					✓ NAKIKINABANG
				</L>
				<Line at={c('nakikinabang')} x1={960} y1={200} x2={960} y2={930} color={C.dim} width={3} />
				{(
					[
						['speculator', 'chartup', 'Speculator', 'bumibili ng mabilis tumaas', 400],
						['mangungutang', 'doc', 'Mangungutang', 'lumiliit ang tunay na utang', 590],
						['hindi tiyak ang kita', 'stall', 'Hindi tiyak ang kita', 'negosyante, commission', 780],
					] as [string, string, string, string, number][]
				).map(([k, ic, t1, t2, y]) => (
					<React.Fragment key={k}>
						<Icon name={ic} at={c(k)} x={200} y={y} s={120} color={C.green} />
						<L at={c(k)} x={290} y={y - 25} size={46} bold align="left">
							{t1}
						</L>
						<L at={c(k) + 0.4} x={290} y={y + 35} size={34} align="left" color={C.dim}>
							{t2}
						</L>
					</React.Fragment>
				))}
				<L at={c('nalulugi')} x={1420} y={230} size={58} bold color={C.red}>
					✗ NALULUGI
				</L>
				{(
					[
						['nagpapautang', 'moneybag', 'Nagpapautang', 'bumababa ang halaga ng bayad', 400],
						['nag iimpok', 'piggy', 'Nag-iimpok', 'interes < implasyon', 590],
						['may tiyak na kita', 'wallet', 'May tiyak na kita', 'purchasing power ↓', 780],
					] as [string, string, string, string, number][]
				).map(([k, ic, t1, t2, y]) => (
					<React.Fragment key={k}>
						<Icon name={ic} at={c(k)} x={1100} y={y} s={120} color={C.red} />
						<L at={c(k)} x={1190} y={y - 25} size={46} bold align="left">
							{t1}
						</L>
						<L at={c(k) + 0.4} x={1190} y={y + 35} size={34} align="left" color={C.dim}>
							{t2}
						</L>
					</React.Fragment>
				))}
			</>
		),
	},
	{
		para: 38,
		render: (c) => (
			<>
				<L at={c('tatlong panukat')} x={960} y={190} size={44} color={C.dim}>
					Pagsukat ng implasyon · 1 ng 3
				</L>
				<H at={c('Consumer Price Index')} y={270} size={70}>
					CPI · Consumer Price Index
				</H>
				<Frac at={c('Kunin ang kabuuang presyo')} x={960} y={470} lhs="CPI =" num="Kabuuang presyo ngayon" den="Kabuuang presyo sa base year" size={50} dur={2.2} />
				<Box at={c('Halimbawa')} x={360} y={640} w={1200} h={340} color={C.dim} width={3} />
				<L at={c('805 ang kabuuan')} x={560} y={720} size={44} align="left">
					ngayon: {Y('805')}
				</L>
				<L at={c('612 noong base year')} x={1000} y={720} size={44} align="left">
					base year: {B('612')}
				</L>
				<Frac at={c('805 hatiin')} x={780} y={870} lhs="CPI =" num="805" den="612" numColor={C.yellow} denColor={C.blue} size={50} dur={1.2} />
				<L at={c('ang CPI ay')} x={1060} y={870} size={64} bold align="left">
					=
				</L>
				<Count at={c('131.54') - 0.1} x={1130} y={870} to={131.54} dec={2} size={96} align="left" dur={1.0} />
			</>
		),
	},
	{
		para: 39,
		render: (c) => (
			<>
				<L at={c.s} x={960} y={190} size={44} color={C.dim}>
					Pagsukat ng implasyon · 2 ng 3
				</L>
				<H at={c('inflation rate')} y={270} size={76}>
					Inflation Rate
				</H>
				<Frac at={c('Kunin ang CPI ngayon')} x={960} y={460} lhs="Inflation rate =" num="CPI ngayon − CPI dati" den="CPI dati" size={50} dur={2.2} />
				<Frac at={c('Kung 121.33')} x={780} y={720} num="131.54 − 121.33" den="121.33" size={50} dur={1.4} numColor={C.yellow} denColor={C.blue} />
				<L at={c('inflation rate ay')} x={1110} y={720} size={64} bold align="left">
					=
				</L>
				<Count at={c('8.42 percent') - 0.1} x={1180} y={720} to={8.42} dec={2} suffix="%" size={100} align="left" color={C.red} />
				<Icon name="arrowup" at={c('Ibig sabihin')} x={700} y={910} s={100} color={C.red} />
				<L at={c('Ibig sabihin')} x={770} y={910} size={46} align="left">
					presyo ng bilihin tumaas nang {R('8.42%')}
				</L>
			</>
		),
	},
	{
		para: 40,
		render: (c) => (
			<>
				<L at={c.s} x={960} y={190} size={44} color={C.dim}>
					Pagsukat ng implasyon · 3 ng 3
				</L>
				<H at={c('purchasing power ng piso')} y={270} size={70}>
					Purchasing Power ng Piso
				</H>
				<Frac at={c('Isa hatiin')} x={620} y={460} lhs="PPP =" num="1" den="CPI ngayon" size={54} dur={1.5} />
				<Frac at={c('Kung 131.54')} x={1260} y={460} num="1" den="131.54" size={54} dur={1.0} denColor={C.yellow} />
				<L at={c('purchasing power ay')} x={1500} y={460} size={64} bold align="left">
					=
				</L>
				<Count at={c('0.76') - 0.1} x={1570} y={460} to={0.76} dec={2} size={96} align="left" color={C.green} />
				<Icon name="coin" at={c('isang piso mo')} x={560} y={760} s={230} color={C.yellow} />
				<L at={c('isang piso mo')} x={560} y={920} size={42} bold>
					₱1
				</L>
				<Arrow at={c('nakakabili na lang')} x1={720} y1={760} x2={900} y2={760} />
				<Icon name="coin" at={c('76 sentimo')} x={1020} y={770} s={160} color={C.orange} />
				<L at={c('76 sentimo')} x={1020} y={920} size={42} bold color={C.orange}>
					76 sentimo
				</L>
				<Box at={c('Tandaan')} x={1230} y={660} w={600} h={220} color={C.yellow} />
				<L at={c('habang tumataas ang CPI')} x={1530} y={730} size={48} bold>
					CPI {R('↑')}
				</L>
				<L at={c('lumiliit ang halaga')} x={1530} y={810} size={48} bold>
					halaga ng piso {R('↓')}
				</L>
			</>
		),
	},
	{
		para: 41,
		render: (c) => (
			<>
				<L at={c('purchasing power parity')} x={960} y={210} size={58} bold color={C.orange}>
					Purchasing Power PARITY
				</L>
				<L at={c('purchasing power parity') + 0.6} x={960} y={290} size={42} color={C.dim}>
					≠ purchasing power ng piso
				</L>
				<L at={c('paghahambing ng pera')} x={960} y={380} size={46}>
					paghahambing ng pera ng {Y('magkaibang bansa')}
				</L>
				<Icon name="shirt" at={c('100 piso')} x={420} y={600} s={170} color={C.blue} />
				<Chip at={c('100 piso')} x={420} y={760} color={C.yellow} size={56}>
					₱100
				</Chip>
				<L at={c('2 dolyar') - 0.2} x={760} y={680} size={90} bold>
					=
				</L>
				<Icon name="shirt" at={c('2 dolyar')} x={1100} y={600} s={170} color={C.blue} />
				<Chip at={c('2 dolyar')} x={1100} y={760} color={C.green} size={56}>
					$2
				</Chip>
				<Arrow at={c('dapat na palitan')} x1={1250} y1={690} x2={1420} y2={690} color={C.yellow} />
				<Pop at={c('50 piso kada')} x={1630} y={690}>
					<div style={{fontFamily: 'Kalam', fontWeight: 700, fontSize: 80, color: C.yellow, border: `5px solid ${C.yellow}`, borderRadius: 20, padding: '6px 24px', whiteSpace: 'nowrap'}}>₱50 = $1</div>
				</Pop>
			</>
		),
	},
	// ================= 8 UNEMPLOYMENT =================
	{
		para: 42,
		render: (c) => (
			<>
				<H at={c('lakas paggawa')} y={230} size={84}>
					LAKAS-PAGGAWA
				</H>
				<L at={c('labor force')} x={960} y={315} size={46} color={C.blue}>
					(labor force)
				</L>
				<Chip at={c('15 taong gulang')} x={300} y={460} color={C.yellow} size={60} rot={-6}>
					15+
				</Chip>
				<Box at={c('15 taong gulang') + 0.3} x={460} y={400} w={1000} h={470} color={C.blue} />
				<Stick at={c('15 taong gulang') + 0.2} x={590} y={700} s={240} pose="stand" hold="briefcase" hat="hard" />
				<Stick at={c('15 taong gulang') + 0.35} x={800} y={720} s={210} pose="stand" hold="search" hair="long" />
				<Stick at={c('15 taong gulang') + 0.5} x={1010} y={700} s={250} pose="stand" hold="briefcase" glasses />
				<Stick at={c('15 taong gulang') + 0.65} x={1220} y={720} s={220} pose="stand" hold="search" hair="spike" />
				<Chip at={c('lakas')} x={1660} y={480} size={36} color={C.green}>
					lakas
				</Chip>
				<Chip at={c('kasanayan')} x={1660} y={580} size={36} color={C.green}>
					kasanayan
				</Chip>
				<Chip at={c('maturity')} x={1660} y={680} size={36} color={C.green}>
					maturity
				</Chip>
				<L at={c('may trabaho man')} x={690} y={940} size={40}>
					may trabaho
				</L>
				<L at={c('naghahanap pa lang')} x={1180} y={940} size={40}>
					naghahanap
				</L>
			</>
		),
	},
	{
		para: 43,
		render: (c) => (
			<>
				<L at={c('apat na pormula')} x={960} y={175} size={50} bold color={C.dim}>
					4 na pormula
				</L>
				<Box at={c('labor force participation rate')} x={80} y={230} w={860} h={330} color={C.blue} />
				<L at={c('labor force participation rate')} x={510} y={280} size={40} bold color={C.blue}>
					LFPR
				</L>
				<Frac at={c('labor force hatiin')} x={510} y={420} num="Labor force" den="Working age population" size={40} />
				<L at={c('Ipinapakita nito')} x={510} y={530} size={30} color={C.dim}>
					% ng aktibong kalahok sa produksyon
				</L>
				<Box at={c('employment rate ay')} x={980} y={230} w={860} h={330} color={C.green} />
				<L at={c('employment rate ay')} x={1410} y={280} size={40} bold color={C.green}>
					Employment rate
				</L>
				<Frac at={c('employed hatiin')} x={1410} y={430} num="Employed" den="Labor force" size={42} />
				<Box at={c('unemployment rate ay')} x={80} y={600} w={860} h={360} color={C.red} />
				<L at={c('unemployment rate ay')} x={510} y={650} size={40} bold color={C.red}>
					Unemployment rate
				</L>
				<Frac at={c('unemployed hatiin')} x={360} y={790} num="Unemployed" den="Labor force" size={40} />
				<L at={c('Kaya kung 100')} x={720} y={760} size={36} color={C.yellow}>
					8 ÷ 100 × 100
				</L>
				<Count at={c('8 percent')} x={720} y={850} to={8} suffix="%" size={80} color={C.yellow} />
				<Box at={c('underemployment rate')} x={980} y={600} w={860} h={360} color={C.orange} />
				<L at={c('underemployment rate')} x={1410} y={650} size={40} bold color={C.orange}>
					Underemployment rate
				</L>
				<Frac at={c('underemployed hatiin')} x={1410} y={800} num="Underemployed" den="EMPLOYED" size={42} denColor={C.yellow} />
				<Ring at={c('hindi sa labor force')} cx={1340} cy={850} rx={150} ry={45} color={C.red} />
				<L at={c('hindi sa labor force') + 0.3} x={1410} y={920} size={30} color={C.red}>
					hindi sa labor force!
				</L>
			</>
		),
	},
	{
		para: 44,
		render: (c) => (
			<>
				<L at={c('Ano ang pagkakaiba')} x={960} y={200} size={52} bold>
					Ano ang pagkakaiba?
				</L>
				<Line at={c('Ano ang pagkakaiba')} x1={960} y1={270} x2={960} y2={930} color={C.dim} width={3} />
				<Stick at={c('unemployed ay')} x={480} y={570} s={300} pose="sad" />
				<Icon name="question" at={c('walang mapasukang')} x={640} y={380} s={110} color={C.pink} />
				<L at={c('unemployed ay')} x={480} y={810} size={56} bold color={C.red}>
					UNEMPLOYED
				</L>
				<L at={c('walang mapasukang')} x={480} y={890} size={40}>
					walang trabaho, kahit may kakayahan
				</L>
				<Stick at={c('underemployed ay')} x={1340} y={570} s={290} pose="think" hold="briefcase" hat="hard" />
				<Icon name="clock" at={c('hindi sapat')} x={1560} y={400} s={100} color={C.orange} />
				<Icon name="search" at={c('naghahanap pa')} x={1640} y={560} s={110} color={C.yellow} />
				<L at={c('underemployed ay')} x={1440} y={810} size={56} bold color={C.orange}>
					UNDEREMPLOYED
				</L>
				<L at={c('hindi sapat')} x={1440} y={890} size={40}>
					may trabaho, kulang ang kita/oras
				</L>
			</>
		),
	},
	{
		para: 45,
		render: (c) => (
			<>
				<H at={c('apat na uri')} y={195}>
					4 Uri ng Unemployment
				</H>
				<Tile at={c('Frictional')} x={520} y={420} w={800} h={290} icon="briefcase" ic={C.blue} title="Frictional" sub="lumilipat ng trabaho" subAt={c('lumilipat')} />
				<Tile at={c('Cyclical')} x={1400} y={420} w={800} h={290} icon="chartdown" ic={C.red} title="Cyclical" sub="krisis → tanggalan" subAt={c('krisis')} />
				<Tile at={c('Seasonal')} x={520} y={780} w={800} h={290} icon="sun" icon2="rain" ic={C.yellow} title="Seasonal" sub="panahon o okasyon" subAt={c('panahon o okasyon')} />
				<Tile at={c('structural')} x={1400} y={780} w={800} h={290} icon="kiosk" ic={C.purple} title="Structural" sub="teknolohiya / panlasa" subAt={c('bagong teknolohiya')} sub2="hal. cashier → makina" sub2At={c('cashier')} />
			</>
		),
	},
	{
		para: 46,
		render: (c) => (
			<>
				<Chip at={c('kulang ang mapapasukang trabaho')} x={330} y={260} color={C.dim} size={38}>
					kulang ang trabaho
				</Chip>
				<Arrow at={c('Nawawalan ng kita')} x1={560} y1={260} x2={720} y2={260} />
				<Chip at={c('Nawawalan ng kita')} x={930} y={260} color={C.orange} size={38}>
					walang kita
				</Chip>
				<Arrow at={c('bumababa rin ang demand')} x1={1110} y1={260} x2={1270} y2={260} />
				<Chip at={c('bumababa rin ang demand')} x={1530} y={260} color={C.red} size={38}>
					demand sa pamilihan ↓
				</Chip>
				<Icon name="heart" at={c('kalusugan')} x={330} y={520} s={160} color={C.pink} />
				<Icon name="brain" at={c('mental')} x={480} y={520} s={140} color={C.pink} />
				<L at={c('kalusugan')} x={400} y={680} size={42}>
					kalusugan (pati mental)
				</L>
				<Icon name="gov" at={c('ayuda')} x={960} y={520} s={160} color={C.yellow} />
				<L at={c('ayuda')} x={960} y={680} size={42}>
					gastos sa ayuda
				</L>
				<Icon name="people" at={c('kahirapan')} x={1430} y={520} s={150} color={C.red} />
				<Icon name="lock" at={c('kriminalidad')} x={1600} y={520} s={130} color={C.red} />
				<L at={c('kahirapan')} x={1520} y={680} size={42}>
					kahirapan · kriminalidad
				</L>
				<Chip at={c('bigyang pansin')} x={960} y={880} color={C.green} size={46}>
					bigyang-pansin → pag-unlad
				</Chip>
			</>
		),
	},
	{
		para: 47,
		render: (c) => (
			<>
				<L at={c('tugon ng pamahalaan')} x={960} y={180} size={50} bold color={C.dim}>
					Tugon ng pamahalaan
				</L>
				<Box at={c('Sa DOLE')} x={70} y={240} w={1060} h={740} color={C.blue} />
				<L at={c('Sa DOLE')} x={600} y={300} size={64} bold color={C.blue}>
					DOLE
				</L>
				{(
					[
						['SPES', 'SPES', 'para sa mahihirap na estudyante', 'cap', 410],
						['Government Internship Program', 'GIP', '3 buwang internship sa gobyerno', 'gov', 550],
						['JobStart', 'JobStart', 'pagsasanay + 75% ng minimum wage', 'gear', 690],
						['PhilJobNet', 'PhilJobNet', 'Job Search Assistance: bakanteng trabaho', 'laptop', 830],
					] as [string, string, string, string, number][]
				).map(([k, t1, t2, ic, y]) => (
					<React.Fragment key={k}>
						<Icon name={ic} at={c(k)} x={170} y={y} s={100} color={C.blue} />
						<L at={c(k)} x={250} y={y - 22} size={44} bold align="left" color={C.yellow}>
							{t1}
						</L>
						<L at={c(k) + 0.4} x={250} y={y + 30} size={34} align="left">
							{t2}
						</L>
					</React.Fragment>
				))}
				<Box at={c('Sa TESDA')} x={1170} y={240} w={680} h={740} color={C.orange} />
				<L at={c('Sa TESDA')} x={1510} y={300} size={64} bold color={C.orange}>
					TESDA
				</L>
				<Icon name="briefcase" at={c('Job Bridging')} x={1270} y={430} s={100} color={C.orange} />
				<L at={c('Job Bridging')} x={1350} y={408} size={44} bold align="left" color={C.yellow}>
					JBIP
				</L>
				<L at={c('nawalan ng trabaho')} x={1350} y={460} size={34} align="left">
					para sa nawalan ng trabaho
				</L>
				<Icon name="cap" at={c('skills training')} x={1270} y={620} s={100} color={C.orange} />
				<L at={c('skills training')} x={1350} y={598} size={44} bold align="left" color={C.yellow}>
					Skills training
				</L>
				<L at={c('scholarship')} x={1350} y={650} size={34} align="left">
					+ scholarship (TESDA, CHED)
				</L>
				<Icon name="robot" at={c('teknolohiya')} x={1510} y={840} s={130} color={C.dim} />
				<L at={c('mapag iwanan')} x={1510} y={940} size={32} color={C.dim}>
					para hindi mapag-iwanan
				</L>
			</>
		),
	},
	// ================= 9 KAHIRAPAN =================
	{
		para: 48,
		render: (c) => (
			<>
				<H at={c('kahirapan o poverty')} y={240} size={100} color={C.pink}>
					KAHIRAPAN
				</H>
				<L at={c('kahirapan o poverty') + 0.4} x={960} y={330} size={44} color={C.dim}>
					(poverty)
				</L>
				<L at={c('kulang sa pera')} x={960} y={420} size={46}>
					{R('kulang')} sa pera para sa pangunahing pangangailangan
				</L>
				<Icon name="noodles" at={c('pagkain')} x={500} y={610} s={170} color={C.orange} />
				<L at={c('pagkain')} x={500} y={750} size={42}>
					pagkain
				</L>
				<Icon name="shirt" at={c('damit')} x={960} y={610} s={170} color={C.blue} />
				<L at={c('damit')} x={960} y={750} size={42}>
					damit
				</L>
				<Icon name="house" at={c('bahay')} x={1420} y={610} s={170} color={C.green} />
				<L at={c('bahay')} x={1420} y={750} size={42}>
					bahay
				</L>
				<Icon name="cart" at={c('standard of living')} x={620} y={890} s={110} color={C.yellow} />
				<L at={c('standard of living')} x={700} y={890} size={44} align="left">
					{Y('Standard of living')}: kinokonsumo araw-araw
				</L>
			</>
		),
	},
	{
		para: 49,
		render: (c) => (
			<>
				<L at={c('tatlong terminong')} x={960} y={175} size={46} bold color={C.dim}>
					3 terminong madalas pagpalitin
				</L>
				<Bars at={c('tatlong terminong') + 0.3} x={200} base={900} hs={[180, 420, 260, 520, 140, 360, 220, 460]} w={95} gap={45} line={300} redAt={c('poverty incidence ay')} />
				<Line at={c('poverty line ay')} x1={160} y1={600} x2={1300} y2={600} color={C.yellow} width={7} dash />
				<L at={c('poverty line ay')} x={1340} y={590} size={46} bold align="left" color={C.yellow}>
					POVERTY LINE
				</L>
				<L at={c('hangganan ng kahirapan')} x={1340} y={650} size={34} align="left">
					hangganan ng kahirapan
				</L>
				<L at={c('poverty threshold')} x={1340} y={300} size={46} bold align="left" color={C.orange}>
					POVERTY THRESHOLD
				</L>
				<L at={c('mismong halaga')} x={1340} y={360} size={34} align="left">
					₱ halaga ng kitang kailangan
				</L>
				<L at={c('pagkain damit tirahan')} x={1340} y={410} size={30} align="left" color={C.dim}>
					pagkain, damit, tirahan, edukasyon…
				</L>
				<L at={c('poverty incidence ay')} x={1340} y={780} size={46} bold align="left" color={C.red}>
					POVERTY INCIDENCE
				</L>
				<L at={c('porsyento ng populasyon')} x={1340} y={840} size={34} align="left">
					% ng populasyon sa ilalim ng linya
				</L>
				<L at={c('Kapag mataas')} x={1340} y={930} size={40} bold align="left">
					3 sa 8 ={' '}
				</L>
				<Count at={c('mas malaking bahagi')} x={1530} y={930} to={37.5} dec={1} suffix="%" size={60} color={C.red} align="left" />
			</>
		),
	},
	{
		para: 50,
		render: (c) => (
			<>
				<H at={c('Bakit may kahirapan')} y={190} size={66}>
					Mga dahilan ng kahirapan
				</H>
				<Tile at={c('edukasyon')} x={520} y={420} w={800} h={290} icon="book" icon2="cap" ic={C.blue} title="1 · Edukasyon" sub="walang pagkakataong mag-aral" subAt={c('walang pagkakataong')} sub2="→ hirap makahanap ng trabaho" sub2At={c('mahirap makahanap')} size={36} />
				<Tile at={c('mabilis na pagdami')} x={1400} y={420} w={800} h={290} icon="people" ic={C.orange} title="2 · Populasyon" sub="pangangailangan ↑" subAt={c('Dumarami ang pangangailangan')} sub2="responsibilidad ng gobyerno ↑" sub2At={c('bumibigat')} size={36} />
				<Tile at={c('korapsyon')} x={520} y={780} w={800} h={290} icon="moneybag" ic={C.red} title="3 · Korapsyon" sub="pondo, hindi umaabot" subAt={c('Hindi umaabot')} sub2="sa mga nangangailangan" sub2At={c('nangangailangan')} size={36} />
				<Tile at={c('kolonyalismo')} x={1400} y={780} w={800} h={290} icon="ship" icon2="crab" ic={C.pink} title="4 · Kolonyalismo" sub="katamaran, walang disiplina" subAt={c('katamaran')} sub2={<>{P('crab mentality')}</>} sub2At={c('crab mentality')} size={36} />
			</>
		),
	},
	{
		para: 51,
		render: (c) => (
			<>
				<H at={c('epekto ng kahirapan')} y={210}>
					Epekto ng kahirapan
				</H>
				{(
					[
						['kalusugan', 'heart', 'kalusugan ↓', C.pink, 300],
						['hindi nakakapag aral', 'book', 'hindi nakakapag-aral', C.blue, 740],
						['hindi karapat dapat', 'ballot', 'maling naiboboto', C.orange, 1180],
						['bumabagal', 'snail', 'mabagal na pag-unlad', C.green, 1620],
					] as [string, string, string, string, number][]
				).map(([k, ic, lb, col, x]) => (
					<React.Fragment key={k}>
						<Icon name={ic} at={c(k)} x={x} y={520} s={200} color={col} />
						<L at={c(k) + 0.2} x={x} y={710} size={40} bold color={col}>
							{lb}
						</L>
					</React.Fragment>
				))}
			</>
		),
	},
	// ================= OUTRO =================
	{
		para: 52,
		render: (c) => {
			const o = c('Kaya sa susunod');
			const items: [string, string, React.ReactNode, number, number][] = [
				['Ang demand ay gusto', 'heart', <>Demand: gusto + kaya, {R('baligtad')} sa presyo</>, 330, 300],
				['Ang suplay ay', 'stall', <>Suplay: {G('kasabay')} ng presyo</>, 330, 420],
				['may ekilibriyo', 'scale', <>Nagtagpo → {Y('ekilibriyo')}</>, 330, 540],
				['GDP at GNI', 'chartup', <>Ekonomiya: {Y('GDP')} at {B('GNI')}</>, 330, 660],
				['sinusukat sa CPI', 'tag', <>Implasyon: sinusukat sa {Y('CPI')}</>, 330, 780],
				['unemployment at kahirapan', 'people', <>Unemployment at kahirapan</>, 330, 900],
			];
			return (
				<>
					<H at={c.s} x={960} y={190} size={66} out={o}>
						Balikan natin
					</H>
					{items.map(([k, ic, lb, x, y]) => (
						<React.Fragment key={k}>
							<Icon name={ic} at={c(k)} x={x} y={y} s={90} color={C.yellow} out={o} />
							<L at={c(k)} x={x + 80} y={y} size={46} align="left" out={o}>
								{lb}
							</L>
							<Check at={c(k) + 0.6} x={1500} y={y} s={44} out={o} />
						</React.Fragment>
					))}
					<Icon name="rice" at={c('presyo ng bigas')} x={600} y={520} s={260} color={C.yellow} />
					<Icon name="arrowup" at={c('presyo ng bigas') + 0.3} x={780} y={430} s={120} color={C.red} />
					<L at={c('alam mo na')} x={1250} y={520} size={60} bold color={C.green}>
						Alam mo na kung bakit!
					</L>
					<Pop at={c('Good luck')} x={960} y={800} rot={-3}>
						<div style={{fontFamily: 'CabinSketch', fontWeight: 700, fontSize: 130, color: C.yellow, whiteSpace: 'nowrap', textShadow: `0 0 8px ${C.yellow}88`}}>Good luck sa exam!</div>
					</Pop>
					<Icon name="star" at={c('Good luck') + 0.3} x={330} y={760} s={110} color={C.pink} />
					<Icon name="star" at={c('Good luck') + 0.45} x={1590} y={760} s={110} color={C.blue} />
					<Icon name="star" at={c('Good luck') + 0.6} x={1700} y={900} s={80} color={C.green} />
				</>
			);
		},
	},
];
