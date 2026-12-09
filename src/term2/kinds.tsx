// Scene layouts ("kinds") for the Term 2 chalkboard explainer.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Arrow, Badge, BF, C, Card, Chip, ChalkText, clamp01, Draw, Icon, PALETTE, pop, popStyle, roughEllipse, roughLine, Svg, TF} from './chalk';

export type Ctx = {
	t: (phrase: string, nth?: number) => number; // local frame of a spoken phrase
	line: (i: number) => number; // local frame a script line starts
	lineEnd: (i: number) => number;
	dur: number;
};

export type Item = {label: string; icon?: string; sub?: string; cue: string; color?: string};

const abs = (x: number, y: number, w?: number, extra?: React.CSSProperties): React.CSSProperties => ({position: 'absolute', left: x, top: y, width: w, ...extra});

// index of the latest item whose cue has passed
const activeIndex = (f: number, ats: number[]) => {
	let k = -1;
	ats.forEach((a, i) => {
		if (f >= a) k = i;
	});
	return k;
};

export const Heading: React.FC<{text: string; at?: number; color?: string; y?: number; size?: number}> = ({text, at = 0, color = C.yellow, y = 62, size = 70}) => {
	const len = text.length * size * 0.42;
	return (
		<>
			<ChalkText text={text} at={at} size={size} font="t" color={color} style={abs(96, y)} seed={11} dur={Math.min(18, text.length * 0.7)} />
			<Svg>
				<Draw d={roughLine(96, y + size * 1.22, 96 + Math.min(1500, len), y + size * 1.18, 8, 2)} at={at + 10} dur={12} color={color} w={4} />
			</Svg>
		</>
	);
};

// ---------------- title card ----------------
export type TitleData = {kind: 'title'; from: number; lesson: string; title: string; subject: string; subjectColor: string; icon: string; part?: string};
export const Title: React.FC<{d: TitleData; ctx: Ctx}> = ({d}) => {
	const f = useCurrentFrame();
	const num = d.lesson.replace(/\D/g, '');
	return (
		<>
			<div style={{...abs(0, 60, 1920), textAlign: 'center', fontFamily: TF, fontWeight: 700, fontSize: 760, lineHeight: 1, color: C.white, opacity: 0.06 * clamp01(f / 10)}}>{num}</div>
			<div style={{...abs(0, 150, 1920), display: 'flex', justifyContent: 'center'}}>
				<Chip label={d.subject} at={0} color={d.subjectColor} size={38} />
			</div>
			{d.part && <ChalkText text={d.part} at={0} size={44} font="t" color={C.dim} style={{...abs(0, 92, 1920), textAlign: 'center'}} />}
			<div style={{...abs(0, 250, 1920), display: 'flex', justifyContent: 'center'}}>
				<Icon name={d.icon} at={3} size={170} color={d.subjectColor} dur={18} />
			</div>
			<ChalkText text={d.lesson} at={4} size={128} font="t" color={C.yellow} style={{...abs(0, 430, 1920), textAlign: 'center'}} dur={10} />
			<ChalkText text={d.title} at={12} size={74} weight={700} color={C.white} style={{...abs(210, 600, 1500), textAlign: 'center'}} dur={22} />
			<Svg>
				<Draw d={roughLine(560, 800, 1360, 795, 4, 3)} at={26} dur={12} color={d.subjectColor} w={6} />
				{[
					[330, 300],
					[1590, 330],
					[300, 760],
					[1620, 720],
				].map(([x, y], i) => (
					<Draw key={i} d={`M${x - 18},${y} L${x + 18},${y} M${x},${y - 18} L${x},${y + 18} M${x - 11},${y - 11} L${x + 11},${y + 11} M${x + 11},${y - 11} L${x - 11},${y + 11}`} at={14 + i * 3} dur={8} color={PALETTE[i]} w={3.5} />
				))}
			</Svg>
		</>
	);
};

// ---------------- definition ----------------
export type DefData = {
	kind: 'def';
	from: number;
	term: string;
	icon: string;
	color?: string;
	text: string;
	textLine?: number; // sync writing with this script line
	chipTitle?: {text: string; cue: string};
	chips?: Item[];
	heading?: string;
};
export const Def: React.FC<{d: DefData; ctx: Ctx}> = ({d, ctx}) => {
	const f = useCurrentFrame();
	const col = d.color ?? C.yellow;
	const tl = d.textLine ?? d.from;
	const tAt = ctx.line(tl) + 4;
	const tDur = Math.max(10, ctx.lineEnd(tl) - ctx.line(tl) - 4);
	const ats = (d.chips ?? []).map((c) => ctx.t(c.cue));
	const act = activeIndex(f, ats);
	const many = (d.chips ?? []).length > 4;
	const top = (d.heading ? 110 : 60) - (many ? 70 : 0);
	return (
		<>
			{d.heading && <Heading text={d.heading} />}
			<div style={abs(150, 170 + top)}>
				<Icon name={d.icon} at={0} size={200} color={col} dur={18} />
			</div>
			<ChalkText text={d.term} at={0} size={104} font="t" color={col} style={abs(420, 150 + top, 1400)} dur={10} />
			<Svg>
				<Draw d={roughLine(424, 290 + top, 424 + Math.min(1300, d.term.length * 52), 286 + top, 3, 2)} at={8} dur={10} color={col} w={5} />
			</Svg>
			<ChalkText text={d.text} at={tAt} dur={tDur} size={56} style={abs(424, 318 + top, 1380)} />
			{d.chipTitle && <ChalkText text={d.chipTitle.text} at={ctx.t(d.chipTitle.cue)} size={46} color={C.dim} style={abs(150, 600 + top, 1600)} dur={14} />}
			<div style={{...abs(130, (d.chipTitle ? 690 : 640) + top, 1660), display: 'flex', flexWrap: 'wrap', gap: '30px 34px', justifyContent: 'center'}}>
				{(d.chips ?? []).map((c, i) => (
					<Chip key={i} label={c.label} icon={c.icon} at={ats[i]} color={c.color ?? PALETTE[(i + 1) % PALETTE.length]} size={many ? 42 : 46} active={i === act ? 1 : 0} />
				))}
			</div>
		</>
	);
};

// ---------------- glossary (focus card + running list) ----------------
export type GlossItem = {term: string; full?: string; meaning: string; icon: string; cue: string};
export type GlossData = {kind: 'glossary'; from: number; heading: string; items: GlossItem[]};
export const Glossary: React.FC<{d: GlossData; ctx: Ctx}> = ({d, ctx}) => {
	const f = useCurrentFrame();
	const ats = d.items.map((it) => ctx.t(it.cue));
	const act = activeIndex(f, ats);
	const it = act >= 0 ? d.items[act] : null;
	const col = PALETTE[Math.max(0, act) % PALETTE.length];
	const at = ats[act] ?? 0;
	const rowH = Math.min(78, 720 / d.items.length);
	return (
		<>
			<Heading text={d.heading} />
			{it && (
				<Card key={act} x={96} y={190} w={1060} h={700} at={at} color={col} seed={act + 3} fill={0.06}>
					<div style={abs(60, 60)}>
						<Icon name={it.icon} at={at + 3} size={170} color={col} />
					</div>
					<ChalkText text={it.term} at={at + 1} size={it.term.length > 9 ? 96 : 124} font="t" color={col} style={abs(270, 70, 760)} dur={8} />
					{it.full && <ChalkText text={it.full} at={at + 8} size={50} weight={700} color={C.white} style={abs(274, 210, 760)} dur={12} />}
					<Svg>
						<Draw d={roughLine(60, 330, 1000, 326, act + 2, 2)} at={at + 8} dur={10} color={col} w={3} opacity={0.6} />
					</Svg>
					<ChalkText text={it.meaning} at={at + 12} size={64} color={C.white} style={abs(60, 380, 940)} dur={Math.min(30, it.meaning.length * 0.6)} />
				</Card>
			)}
			<ChalkText text="Glossary" at={4} size={44} font="t" color={C.dim} style={abs(1240, 170)} />
			{d.items.map((g, i) => {
				const a = ats[i] + 8;
				if (f < a) return null;
				const on = i === act;
				return (
					<div key={i} style={{...abs(1230, 236 + i * rowH, 620), height: rowH, display: 'flex', alignItems: 'center', gap: 16, ...popStyle(f, a, 0.7)}}>
						<Icon name={g.icon} at={a} size={rowH * 0.56} color={PALETTE[i % PALETTE.length]} dur={8} />
						<span style={{fontFamily: BF, fontWeight: 700, fontSize: rowH * 0.46, color: on ? PALETTE[i % PALETTE.length] : C.white, textShadow: on ? `0 0 14px ${PALETTE[i % PALETTE.length]}` : undefined}}>{g.term}</span>
						{g.full && <span style={{fontFamily: BF, fontSize: rowH * 0.32, color: C.dim, whiteSpace: 'nowrap', overflow: 'hidden'}}>{g.full}</span>}
					</div>
				);
			})}
		</>
	);
};

// ---------------- grid of items ----------------
export type GridData = {
	kind: 'grid';
	from: number;
	heading: string;
	cols: number;
	items: Item[];
	numbered?: boolean;
	intro?: {term: string; text: string; line: number; icon?: string};
	maxH?: number;
	compact?: boolean;
};
export const Grid: React.FC<{d: GridData; ctx: Ctx}> = ({d, ctx}) => {
	const f = useCurrentFrame();
	const ats = d.items.map((it) => ctx.t(it.cue));
	const act = activeIndex(f, ats);
	const y0 = d.intro ? 380 : 200;
	const gap = 30;
	const rows = Math.ceil(d.items.length / d.cols);
	const w = (1728 - (d.cols - 1) * gap) / d.cols;
	const h = Math.min(d.maxH ?? 320, (960 - y0 - (rows - 1) * gap) / rows);
	const yc = y0 + Math.max(0, (960 - y0 - (rows * h + (rows - 1) * gap)) / 2) * 0.7;
	const tall = h >= 200;
	const iconS = d.compact ? 62 : tall ? Math.min(120, h * 0.4) : Math.min(80, h * 0.62);
	const lastRow = d.items.length % d.cols;
	return (
		<>
			<Heading text={d.heading} />
			{d.intro && (
				<>
					{d.intro.icon && (
						<div style={abs(110, 186)}>
							<Icon name={d.intro.icon} at={ctx.line(d.intro.line)} size={120} color={C.yellow} />
						</div>
					)}
					<ChalkText text={d.intro.term} at={ctx.line(d.intro.line)} size={62} font="t" color={C.yellow} style={abs(d.intro.icon ? 260 : 110, 186, 1500)} dur={8} />
					<ChalkText
						text={d.intro.text}
						at={ctx.line(d.intro.line) + 6}
						dur={Math.max(10, ctx.lineEnd(d.intro.line) - ctx.line(d.intro.line) - 6)}
						size={46}
						style={abs(d.intro.icon ? 262 : 112, 266, 1500)}
					/>
				</>
			)}
			{d.items.map((it, i) => {
				const r = Math.floor(i / d.cols);
				let c = i % d.cols;
				let xo = 96;
				if (r === rows - 1 && lastRow) xo += ((d.cols - lastRow) * (w + gap)) / 2;
				const x = xo + c * (w + gap);
				const y = yc + r * (h + gap);
				const col = it.color ?? PALETTE[i % PALETTE.length];
				const a = ats[i];
				return (
					<Card key={i} x={x} y={y} w={w} h={h} at={a} color={col} seed={i * 3 + 1} active={i === act ? 1 : 0}>
						{tall ? (
							<div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: d.compact ? 2 : 8, padding: '0 16px', textAlign: 'center'}}>
								{it.icon && <Icon name={it.icon} at={a + 2} size={iconS} color={col} />}
								<ChalkText text={it.label} at={a + 3} size={d.compact ? 38 : Math.min(50, w / 8)} weight={700} style={{width: w - 30}} dur={8} />
								{it.sub && <ChalkText text={it.sub} at={a + 8} size={d.compact ? 27 : Math.min(32, w / 12.5)} color={C.dim} style={{width: w - 30}} dur={10} />}
							</div>
						) : (
							<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', gap: 18, padding: `0 20px 0 ${d.numbered ? 78 : 26}px`}}>
								{it.icon && <Icon name={it.icon} at={a + 2} size={iconS} color={col} />}
								<div>
									<ChalkText text={it.label} at={a + 3} size={Math.min(44, h * 0.34)} weight={700} dur={8} style={{width: w - iconS - 140}} />
									{it.sub && <ChalkText text={it.sub} at={a + 8} size={Math.min(30, h * 0.22)} color={C.dim} dur={10} style={{width: w - iconS - 140}} />}
								</div>
							</div>
						)}
						{d.numbered && <Badge n={i + 1} at={a} color={col} size={52} style={tall ? {left: 14, top: 14} : {left: 14, top: h / 2 - 26}} />}
					</Card>
				);
			})}
		</>
	);
};

// ---------------- flow (chain with arrows) ----------------
export type FlowData = {kind: 'flow'; from: number; heading: string; text?: string; items: Item[]};
export const Flow: React.FC<{d: FlowData; ctx: Ctx}> = ({d, ctx}) => {
	const n = d.items.length;
	const ats = d.items.map((it) => ctx.t(it.cue));
	const f = useCurrentFrame();
	const act = activeIndex(f, ats);
	const sp = 1700 / n;
	return (
		<>
			<Heading text={d.heading} />
			{d.text && <ChalkText text={d.text} at={4} size={50} style={abs(100, 210, 1700)} dur={16} />}
			{d.items.map((it, i) => {
				const cx = 110 + sp * (i + 0.5);
				const col = PALETTE[i % PALETTE.length];
				const a = ats[i];
				const s = pop(f, a);
				const on = i === act;
				return (
					<React.Fragment key={i}>
						<div style={{...abs(cx - 110, 420, 220), height: 220, transform: `scale(${(0.6 + 0.4 * s) * (on ? 1.08 : 1)})`, opacity: clamp01(s * 2)}}>
							<svg width={220} height={220} style={{position: 'absolute', overflow: 'visible'}}>
								<Draw d={roughEllipse(110, 110, 100, 100, i + 4)} at={a} dur={12} color={col} w={5} />
							</svg>
							{on && <div style={{position: 'absolute', inset: 0, borderRadius: '50%', boxShadow: `0 0 50px ${col}`, opacity: 0.35}} />}
							<div style={{position: 'absolute', left: 55, top: 55}}>
								<Icon name={it.icon!} at={a + 2} size={110} color={col} />
							</div>
						</div>
						<ChalkText text={it.label} at={a + 4} size={56} font="t" color={col} style={{...abs(cx - 150, 680, 300), textAlign: 'center'}} dur={8} />
						{i < n - 1 && (
							<Svg>
								<Arrow x1={cx + 112} y1={530} x2={cx + sp - 118} y2={530} at={ats[i + 1] - 4} color={C.white} w={4} seed={i} bend={-14} dur={6} />
							</Svg>
						)}
					</React.Fragment>
				);
			})}
		</>
	);
};

// ---------------- versus (two sides) ----------------
export type Side = {
	title: string;
	icon: string;
	color: string;
	cue: string;
	text?: string;
	textLine?: number;
	items?: Item[];
	diagram?: [string, string, string, string]; // icon A, label A, icon B, label B
	big?: string; // big keyword
};
export type VersusData = {kind: 'versus'; from: number; heading: string; intro?: {term: string; text: string; line: number}; left: Side; right: Side; vs?: string};
const SideCard: React.FC<{s: Side; x: number; y: number; w: number; h: number; ctx: Ctx; seed: number}> = ({s, x, y, w, h, ctx, seed}) => {
	const f = useCurrentFrame();
	const a = ctx.t(s.cue);
	const ats = (s.items ?? []).map((it) => ctx.t(it.cue));
	const act = activeIndex(f, ats);
	let cy = 150;
	const bigSize = s.big && s.big.length > 16 ? 62 : 80;
	const bigH = s.big ? Math.ceil((s.big.length * bigSize * 0.5) / (w - 80)) * bigSize * 1.15 + 14 : 0;
	return (
		<Card x={x} y={y} w={w} h={h} at={a} color={s.color} seed={seed} fill={0.06}>
			<div style={abs(40, 34)}>
				<Icon name={s.icon} at={a + 2} size={100} color={s.color} />
			</div>
			<ChalkText text={s.title} at={a} size={s.title.length > 16 ? 56 : 70} font="t" color={s.color} style={abs(164, 44, w - 190)} dur={8} />
			{s.diagram &&
				(() => {
					const y0 = cy;
					cy += 230;
					return (
						<>
							<div style={{...abs(70, y0 + 10, 200), textAlign: 'center'}}>
								<Icon name={s.diagram[0]} at={a + 8} size={120} color={C.white} />
								<ChalkText text={s.diagram[1]} at={a + 10} size={38} weight={700} style={{width: 200}} />
							</div>
							<div style={{...abs(w - 270, y0 + 10, 200), textAlign: 'center'}}>
								<Icon name={s.diagram[2]} at={a + 14} size={120} color={C.white} />
								<ChalkText text={s.diagram[3]} at={a + 16} size={38} weight={700} style={{width: 200}} />
							</div>
							<Svg style={{left: 0, top: 0}}>
								<Arrow x1={280} y1={y0 + 70} x2={w - 280} y2={y0 + 70} at={a + 10} color={s.color} w={6} bend={-30} seed={seed} />
							</Svg>
						</>
					);
				})()}
			{s.big && (
				<ChalkText text={s.big} at={a + 6} size={bigSize} font="t" color={C.white} style={{...abs(40, cy - 10, w - 80)}} dur={10} />
			)}
			{s.text && (
				<ChalkText
					text={s.text}
					at={s.textLine !== undefined ? ctx.line(s.textLine) + 4 : a + 6}
					dur={s.textLine !== undefined ? Math.max(10, ctx.lineEnd(s.textLine) - ctx.line(s.textLine) - 6) : undefined}
					size={46}
					style={abs(44, cy + bigH, w - 88)}
				/>
			)}
			{!s.items && (
				<div style={{...abs(0, h - (s.diagram ? 290 : 350), w), display: 'flex', justifyContent: 'center', opacity: 0.3}}>
					<Icon name={s.icon} at={a + 14} size={s.diagram ? 230 : 290} color={s.color} w={1.2} dur={22} />
				</div>
			)}
			{s.items && (
				<div style={{...abs(36, s.diagram ? cy + 10 : cy + (s.text ? 170 : 0), w - 72), display: 'flex', flexWrap: 'wrap', gap: '18px 16px'}}>
					{s.items.map((it, i) => (
						<Chip key={i} label={it.label} icon={it.icon} at={ats[i]} color={s.color} size={34} active={i === act ? 1 : 0} />
					))}
				</div>
			)}
		</Card>
	);
};
export const Versus: React.FC<{d: VersusData; ctx: Ctx}> = ({d, ctx}) => {
	const f = useCurrentFrame();
	const y = d.intro ? 330 : 190;
	const h = 950 - y;
	const vsAt = ctx.t(d.right.cue) - 6;
	return (
		<>
			<Heading text={d.heading} />
			{d.intro && (
				<>
					<ChalkText text={d.intro.term} at={ctx.line(d.intro.line)} size={56} font="t" color={C.yellow} style={abs(100, 190)} dur={8} />
					<ChalkText text={d.intro.text} at={ctx.line(d.intro.line) + 6} size={50} style={abs(100 + d.intro.term.length * 27 + 30, 196, 1200)} dur={14} />
				</>
			)}
			<SideCard s={d.left} x={96} y={y} w={810} h={h} ctx={ctx} seed={21} />
			<SideCard s={d.right} x={1014} y={y} w={810} h={h} ctx={ctx} seed={33} />
			<div style={{...abs(912, y + h / 2 - 48, 96), height: 96, ...popStyle(f, vsAt, 0.3)}}>
				<svg width={96} height={96} style={{position: 'absolute', overflow: 'visible'}}>
					<Draw d={roughEllipse(48, 48, 44, 44, 7)} at={vsAt} dur={8} color={C.white} w={4} />
				</svg>
				<div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: TF, fontWeight: 700, fontSize: 40, color: C.white}}>{d.vs ?? 'VS'}</div>
			</div>
		</>
	);
};

// ---------------- classify (call type + service type) ----------------
export type ClassifyData = {
	kind: 'classify';
	from: number;
	heading: string;
	rows: {situation: string; icon: string; line: number; type: string; typeCue: string; service: string; serviceCue: string; color: string}[];
};
export const Classify: React.FC<{d: ClassifyData; ctx: Ctx}> = ({d, ctx}) => {
	const a1 = ctx.t('call type');
	const a2 = ctx.t('service type');
	return (
		<>
			<Heading text={d.heading} />
			<Card x={96} y={190} w={820} h={180} at={a1} color={C.blue} seed={5}>
				<div style={abs(36, 40)}>
					<Icon name="ArrowRightLeft" at={a1 + 2} size={100} color={C.blue} />
				</div>
				<ChalkText text="Call Type" at={a1 + 2} size={64} font="t" color={C.blue} style={abs(170, 26)} />
				<ChalkText text="Inbound or Outbound" at={a1 + 8} size={42} style={abs(172, 108, 620)} />
			</Card>
			<Card x={1004} y={190} w={820} h={180} at={a2} color={C.pink} seed={6}>
				<div style={abs(36, 40)}>
					<Icon name="Tags" at={a2 + 2} size={100} color={C.pink} />
				</div>
				<ChalkText text="Service Type" at={a2 + 2} size={64} font="t" color={C.pink} style={abs(170, 26)} />
				<ChalkText text="Tech support, sales, billing..." at={a2 + 8} size={42} style={abs(172, 108, 620)} />
			</Card>
			{d.rows.map((r, i) => {
				const a = ctx.line(r.line);
				const y = 440 + i * 260;
				const ta = ctx.t(r.typeCue);
				const sa = ctx.t(r.serviceCue);
				return (
					<React.Fragment key={i}>
						<Card x={96} y={y} w={800} h={200} at={a} color={C.white} seed={i + 40} fill={0.04}>
							<div style={abs(34, 50)}>
								<Icon name={r.icon} at={a + 2} size={100} color={C.white} />
							</div>
							<ChalkText text={r.situation} at={a + 4} size={44} style={abs(168, 36, 600)} dur={Math.max(10, ctx.t(r.typeCue) - a - 8)} />
						</Card>
						<Svg>
							<Arrow x1={910} y1={y + 100} x2={1000} y2={y + 100} at={ta - 6} color={C.white} w={5} seed={i + 3} dur={6} />
						</Svg>
						<div style={{...abs(1030, y + 20), display: 'flex', flexDirection: 'column', gap: 18}}>
							<Chip label={r.type} icon={r.type === 'Inbound' ? 'PhoneIncoming' : 'PhoneOutgoing'} at={ta} color={C.blue} size={46} />
							<Chip label={r.service} icon={r.color === 'x' ? undefined : 'Tag'} at={sa} color={C.pink} size={46} />
						</div>
					</React.Fragment>
				);
			})}
		</>
	);
};

// ---------------- hub (employee + channels, examples list) ----------------
export type HubData = {kind: 'hub'; from: number; heading: string; center: string; icon: string; spokes: Item[]; listTitle: string; list: Item[]};
export const Hub: React.FC<{d: HubData; ctx: Ctx}> = ({d, ctx}) => {
	const f = useCurrentFrame();
	const cx = 540;
	const cy = 560;
	const sats = d.spokes.map((s) => ctx.t(s.cue));
	const lats = d.list.map((s) => ctx.t(s.cue));
	const lact = activeIndex(f, lats);
	return (
		<>
			<Heading text={d.heading} />
			<div style={{...abs(cx - 120, cy - 120, 240), height: 240, ...popStyle(f, 0, 0.5)}}>
				<svg width={240} height={240} style={{position: 'absolute', overflow: 'visible'}}>
					<Draw d={roughEllipse(120, 120, 112, 112, 2)} at={0} dur={14} color={C.yellow} w={6} />
				</svg>
				<div style={{position: 'absolute', left: 50, top: 46}}>
					<Icon name={d.icon} at={2} size={140} color={C.yellow} />
				</div>
			</div>
			<ChalkText text={d.center} at={6} size={44} weight={700} color={C.dim} style={abs(100, 180, 700)} />
			{d.spokes.map((s, i) => {
				const ang = -Math.PI / 2 + ((i - (d.spokes.length - 1) / 2) * Math.PI * 1.55) / (d.spokes.length - 1);
				const px = cx + Math.cos(ang) * 340 * 1.15;
				const py = cy + Math.sin(ang) * 330 - 30;
				const col = PALETTE[(i + 1) % PALETTE.length];
				return (
					<React.Fragment key={i}>
						<Svg>
							<Draw d={roughLine(cx + Math.cos(ang) * 130, cy + Math.sin(ang) * 130, px - Math.cos(ang) * 70, py - Math.sin(ang) * 60, i + 1, 3)} at={sats[i] - 4} dur={6} color={col} w={4} />
						</Svg>
						<div style={{...abs(px - 120, py - 60, 240), textAlign: 'center', ...popStyle(f, sats[i], 0.5)}}>
							<Icon name={s.icon!} at={sats[i]} size={78} color={col} dur={10} />
							<div style={{fontFamily: BF, fontWeight: 700, fontSize: 36, color: C.white, whiteSpace: 'nowrap'}}>{s.label}</div>
						</div>
					</React.Fragment>
				);
			})}
			<ChalkText text={d.listTitle} at={lats[0] - 8} size={56} font="t" color={C.pink} style={abs(1180, 190)} />
			{d.list.map((it, i) => (
				<div key={i} style={{...abs(1170, 290 + i * 108), ...(f < lats[i] ? {display: 'none'} : {})}}>
					<Chip label={it.label} icon={it.icon} at={lats[i]} color={PALETTE[i % PALETTE.length]} size={40} active={i === lact ? 1 : 0} />
				</div>
			))}
		</>
	);
};

// ---------------- columns (lists under headers) ----------------
export type ColumnsData = {kind: 'columns'; from: number; heading: string; cols: {title: string; icon: string; color: string; cue: string; items: Item[]}[]; itemSize?: number};
export const Columns: React.FC<{d: ColumnsData; ctx: Ctx}> = ({d, ctx}) => {
	const f = useCurrentFrame();
	const n = d.cols.length;
	const gap = 26;
	const w = (1728 - (n - 1) * gap) / n;
	const all = d.cols.flatMap((c) => c.items.map((it) => ctx.t(it.cue)));
	const actAll = activeIndex(f, all);
	let k = 0;
	const fs = d.itemSize ?? (n > 3 ? 30 : 44);
	return (
		<>
			<Heading text={d.heading} />
			{d.cols.map((c, ci) => {
				const a = ctx.t(c.cue);
				const x = 96 + ci * (w + gap);
				const colActive = c.items.some((_, i) => k + i === actAll) ? 1 : 0;
				const node = (
					<Card key={ci} x={x} y={190} w={w} h={770} at={a} color={c.color} seed={ci + 11} fill={0.05} active={colActive * 0.6}>
						<div style={{...abs(0, 26, w), display: 'flex', justifyContent: 'center'}}>
							<Icon name={c.icon} at={a + 2} size={n > 3 ? 96 : 110} color={c.color} />
						</div>
						<ChalkText text={c.title} at={a + 2} size={n > 3 ? 46 : 60} font="t" color={c.color} style={{...abs(10, n > 3 ? 132 : 150, w - 20), textAlign: 'center'}} dur={8} />
						<Svg style={{left: 0, top: 0}}>
							<Draw d={roughLine(30, n > 3 ? 200 : 230, w - 30, n > 3 ? 198 : 228, ci + 5, 2)} at={a + 8} dur={8} color={c.color} w={3} opacity={0.7} />
						</Svg>
						{c.items.map((it, i) => {
							const ia = ctx.t(it.cue);
							const on = k + i === actAll;
							return (
								<div key={i} style={{...abs(20, (n > 3 ? 222 : 262) + i * (fs * 2.2), w - 30), display: 'flex', gap: 12, alignItems: 'flex-start', ...(f < ia ? {opacity: 0} : {})}}>
									<span style={{color: c.color, fontFamily: BF, fontWeight: 700, fontSize: fs, lineHeight: 1.18, ...popStyle(f, ia, 0.2)}}>•</span>
									<ChalkText text={it.label} at={ia} size={fs} weight={on ? 700 : 400} color={on ? c.color : C.white} dur={8} style={{width: w - 64}} />
								</div>
							);
						})}
					</Card>
				);
				k += c.items.length;
				return node;
			})}
		</>
	);
};
