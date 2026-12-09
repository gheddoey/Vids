// Custom layouts: phone standards, org chart, hotel diary, guest cycle, steps, outro.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {Arrow, Badge, BF, C, Card, Chip, ChalkText, clamp01, Draw, Icon, PALETTE, pop, popStyle, roughEllipse, roughLine, Svg, TF} from './chalk';
import {Ctx, Heading, Item} from './kinds';

const abs = (x: number, y: number, w?: number, extra?: React.CSSProperties): React.CSSProperties => ({position: 'absolute', left: x, top: y, width: w, ...extra});
const activeIndex = (f: number, ats: number[]) => {
	let k = -1;
	ats.forEach((a, i) => {
		if (f >= a) k = i;
	});
	return k;
};

// speech bubble
const Bubble: React.FC<{text: string; at: number; x: number; y: number; w: number; color?: string; size?: number; dur?: number; cross?: boolean}> = ({text, at, x, y, w, color = C.white, size = 46, dur, cross}) => {
	const f = useCurrentFrame();
	if (f < at) return null;
	const lines = Math.ceil((text.length * size * 0.46) / (w - 60));
	const h = lines * size * 1.22 + 50;
	return (
		<div style={{...abs(x, y, w), height: h, ...popStyle(f, at, 0.7)}}>
			<svg width={w} height={h + 40} style={{position: 'absolute', overflow: 'visible'}}>
				<Draw d={`M40,6 Q${w / 2},0 ${w - 30},8 Q${w - 4},${h / 2} ${w - 24},${h - 8} Q${w / 2},${h + 4} 120,${h - 4} L70,${h + 34} L80,${h - 6} Q8,${h - 10} 10,${h / 2} Q8,10 40,6`} at={at} dur={12} color={color} w={4} />
				{cross && <Draw d={`M20,${h * 0.55} L${w - 20},${h * 0.45}`} at={at + (dur ?? 12) + 6} dur={8} color={C.red} w={7} />}
			</svg>
			<ChalkText text={text} at={at + 4} size={size} color={color} dur={dur} style={abs(34, 22, w - 60)} />
		</div>
	);
};

// ---------------- phone etiquette standards ----------------
type Std = {n: number; label: string; cue: string; icon: string; detail: (a: number, ctx: Ctx, f: number) => React.ReactNode};
export type StandardsData = {kind: 'standards'; from: number; heading: string};
const X: React.FC<{at: number; x: number; y: number; w: number}> = ({at, x, y, w}) => (
	<Svg>
		<Draw d={roughLine(x, y, x + w, y - 6, at, 2)} at={at} dur={6} color={C.red} w={6} />
	</Svg>
);
const STDS: Std[] = [
	{n: 1, label: 'Answer promptly', cue: 'one answer promptly', icon: 'PhoneIncoming', detail: (a) => (
		<>
			<div style={abs(380, 250)}><Icon name="PhoneIncoming" at={a + 4} size={260} color={C.green} /></div>
			<ChalkText text="Don't keep the customer waiting." at={a + 10} size={50} style={{...abs(60, 560, 950), textAlign: 'center'}} />
		</>
	)},
	{n: 2, label: 'Professional greeting', cue: 'two use a professional', icon: 'Hand', detail: (a, ctx, f) => {
		const parts: [string, string][] = [['Greeting', 'greeting company'], ['Company', 'company name'], ['Name', 'name and offer'], ['Offer of assistance', 'offer of assistance']];
		const q = ctx.t('good afternoon');
		return (
			<>
				<div style={{...abs(40, 170, 990), display: 'flex', flexWrap: 'wrap', gap: '14px 12px', alignItems: 'center'}}>
					{parts.map(([p, cu], i) => (
						<React.Fragment key={i}>
							<Chip label={p} at={ctx.t(cu)} color={PALETTE[i]} size={40} />
							{i < 3 && ctx.t(parts[i + 1][1]) <= 1e9 && <span style={{fontFamily: TF, fontSize: 52, color: C.white, opacity: f >= ctx.t(parts[i + 1][1]) ? 1 : 0}}>+</span>}
						</React.Fragment>
					))}
				</div>
				<Bubble text={'"Good afternoon! Thank you for calling Bright Telecom. My name is Axle. How may I assist you today?"'} at={q - 2} x={60} y={420} w={950} size={44} dur={ctx.t('three speak') - q - 6} color={C.yellow} />
			</>
		);
	}},
	{n: 3, label: 'Speak clearly', cue: 'three speak clearly', icon: 'Volume2', detail: (a, ctx, f) => (
		<>
			<ChalkText text="Avoid:" at={a + 6} size={52} font="t" color={C.dim} style={abs(60, 170)} />
			{([['Mumbling', 'mumbling'], ['Rushing', 'rushing'], ['Shouting', 'shouting'], ['Slang', 'slang']] as const).map(([w, cu], i) => {
				const t = ctx.t(cu);
				return (
					<React.Fragment key={i}>
						<ChalkText text={w} at={t} size={70} font="t" color={C.white} style={abs(110 + (i % 2) * 470, 270 + Math.floor(i / 2) * 170)} dur={6} />
						<Svg style={{left: 0, top: 0}}>
							<Draw d={roughLine(100 + (i % 2) * 470, 320 + Math.floor(i / 2) * 170, 100 + (i % 2) * 470 + w.length * 34, 312 + Math.floor(i / 2) * 170, i + 2, 2)} at={t + 6} dur={6} color={C.red} w={7} />
						</Svg>
					</React.Fragment>
				);
			})}
		</>
	)},
	{n: 4, label: 'Polite, friendly tone', cue: 'four use a polite', icon: 'Smile', detail: (a, ctx, f) => (
		<div style={{...abs(50, 190, 980), display: 'flex', flexWrap: 'wrap', gap: '30px 24px', justifyContent: 'center'}}>
			{(['Calm', 'Patient', 'Respectful', 'Helpful', 'Confident'] as const).map((w, i) => (
				<Chip key={i} label={w} icon={['Wind', 'Hourglass', 'HeartHandshake', 'Handshake', 'Award'][i]} at={ctx.t(w.toLowerCase())} color={PALETTE[i]} size={50} />
			))}
		</div>
	)},
	{n: 5, label: 'Listen actively', cue: 'five listen actively', icon: 'Ear', detail: (a, ctx, f) => (
		<>
			<div style={abs(60, 190)}><Icon name="Ear" at={a + 4} size={170} color={C.blue} /></div>
			<Bubble text={'"I understand."'} at={ctx.t('i understand')} x={290} y={170} w={520} color={C.blue} />
			<Bubble text={'"May I clarify a few details?"'} at={ctx.t('may i clarify')} x={200} y={390} w={760} color={C.green} />
		</>
	)},
	{n: 6, label: 'Polite language', cue: 'six use polite', icon: 'MessageSquare', detail: (a, ctx, f) => (
		<>
			<div style={abs(40, 190)}><Icon name="X" at={ctx.t('not we cant')} size={90} color={C.red} w={2.6} /></div>
			<Bubble text={'"We can\'t do that."'} at={ctx.t('not we cant')} x={150} y={170} w={560} color={C.red} cross />
			<div style={abs(40, 430)}><Icon name="Check" at={ctx.t('but let me')} size={90} color={C.green} w={2.6} /></div>
			<Bubble text={'"Let me check what options are available for you."'} at={ctx.t('but let me')} x={150} y={400} w={860} color={C.green} />
		</>
	)},
	{n: 7, label: 'Avoid rude words', cue: 'seven avoid', icon: 'Ban', detail: (a, ctx, f) => (
		<div style={{...abs(50, 200, 980), display: 'flex', flexWrap: 'wrap', gap: '30px 24px', justifyContent: 'center'}}>
			{(['Slang', 'Insults', 'Sarcasm', 'Arguing'] as const).map((w, i) => (
				<Chip key={i} label={w} icon="Ban" at={ctx.t(w.toLowerCase(), w === 'Slang' ? 2 : 1)} color={C.red} size={54} />
			))}
		</div>
	)},
	{n: 8, label: 'Ask before hold', cue: 'eight ask permission', icon: 'Pause', detail: (a, ctx, f) => (
		<>
			<div style={abs(60, 200)}><Icon name="Pause" at={a + 4} size={150} color={C.orange} /></div>
			<Bubble text={'"May I place your call on hold?"'} at={a + 6} x={250} y={170} w={760} color={C.orange} />
			<Bubble text={'"Thank you for waiting!"'} at={ctx.t('thank them')} x={250} y={420} w={620} color={C.green} />
		</>
	)},
	{n: 9, label: 'Confirm the concern', cue: 'nine confirm', icon: 'ListChecks', detail: (a, ctx, f) => (
		<>
			<div style={abs(80, 210)}><Icon name="ListChecks" at={a + 4} size={200} color={C.lilac} /></div>
			<ChalkText text="Confirm" at={a + 6} size={78} font="t" color={C.lilac} style={abs(340, 220)} />
			<ChalkText text="before giving a solution" at={ctx.t('before giving')} size={52} style={abs(344, 330, 640)} />
		</>
	)},
	{n: 10, label: 'End professionally', cue: 'ten end the call', icon: 'PhoneOff', detail: (a, ctx, f) => {
		const s: [string, string, string][] = [['Anything else?', 'ask if', 'CircleHelp'], ['Thank you!', 'thank the customer', 'Heart'], ['Goodbye', 'say goodbye', 'Hand']];
		return (
			<>
				{s.map(([w, cu, ic], i) => (
					<div key={i} style={{...abs(60 + i * 330, 260, 300), textAlign: 'center', ...popStyle(f, ctx.t(cu), 0.5)}}>
						<Icon name={ic} at={ctx.t(cu)} size={130} color={PALETTE[i + 1]} />
						<div style={{fontFamily: BF, fontWeight: 700, fontSize: 46, color: C.white}}>{w}</div>
					</div>
				))}
				<Svg style={{left: 0, top: 0}}>
					<Arrow x1={330} y1={330} x2={400} y2={330} at={ctx.t('thank the customer') - 4} dur={5} w={4} />
					<Arrow x1={660} y1={330} x2={730} y2={330} at={ctx.t('say goodbye') - 4} dur={5} w={4} seed={3} />
				</Svg>
			</>
		);
	}},
];
export const Standards: React.FC<{d: StandardsData; ctx: Ctx}> = ({d, ctx}) => {
	const f = useCurrentFrame();
	const ats = STDS.map((s) => ctx.t(s.cue));
	const act = activeIndex(f, ats);
	const s = act >= 0 ? STDS[act] : null;
	const col = PALETTE[Math.max(0, act) % PALETTE.length];
	return (
		<>
			<Heading text={d.heading} />
			{STDS.map((st, i) => {
				const a = ats[i];
				if (f < a) return null;
				const on = i === act;
				const c = PALETTE[i % PALETTE.length];
				return (
					<div key={i} style={{...abs(96, 180 + i * 78, 640), height: 70, display: 'flex', alignItems: 'center', gap: 18, ...popStyle(f, a, 0.7)}}>
						<Badge n={st.n} at={a} color={c} size={58} style={{position: 'relative'}} />
						<span style={{fontFamily: BF, fontWeight: 700, fontSize: 40, color: on ? c : i < act ? C.dim : C.white, textShadow: on ? `0 0 16px ${c}` : undefined}}>{st.label}</span>
					</div>
				);
			})}
			{s && (
				<Card key={act} x={770} y={180} w={1060} h={770} at={ats[act]} color={col} seed={act + 50} fill={0.05}>
					<div style={abs(40, 34)}>
						<Icon name={s.icon} at={ats[act] + 2} size={90} color={col} />
					</div>
					<ChalkText text={s.label} at={ats[act] + 2} size={66} font="t" color={col} style={abs(150, 38, 860)} dur={8} />
					{s.detail(ats[act], ctx, f)}
				</Card>
			)}
		</>
	);
};

// ---------------- hotel org chart ----------------
export type OrgData = {kind: 'org'; from: number; heading: string; gm: {cue: string; duties: string}; depts: (Item & {sub: string})[]};
export const Org: React.FC<{d: OrgData; ctx: Ctx}> = ({d, ctx}) => {
	const f = useCurrentFrame();
	const ga = ctx.t(d.gm.cue);
	const ats = d.depts.map((x) => ctx.t(x.cue));
	const act = activeIndex(f, ats);
	const w = 408;
	const gap = 32;
	const xs = [0, 1, 2, 3].map((i) => 96 + i * (w + gap));
	const rowY = [420, 700];
	const h = 240;
	return (
		<>
			<Heading text={d.heading} />
			<Card x={610} y={150} w={700} h={190} at={ga} color={C.yellow} seed={2} active={act < 0 ? 1 : 0}>
				<div style={abs(30, 40)}>
					<Icon name="Crown" at={ga + 2} size={100} color={C.yellow} />
				</div>
				<ChalkText text="General Manager" at={ga + 2} size={56} font="t" color={C.yellow} style={abs(150, 28, 520)} dur={8} />
				<ChalkText text={d.gm.duties} at={ga + 12} size={29} style={abs(152, 100, 520)} dur={30} />
			</Card>
			<Svg>
				<Draw d={roughLine(960, 340, 960, 385, 1, 1)} at={ga + 10} dur={5} w={4} />
				<Draw d={roughLine(xs[0] + w / 2, 385, xs[3] + w / 2, 385, 2, 2)} at={ga + 14} dur={10} w={4} />
				{xs.map((x, i) => (
					<Draw key={i} d={roughLine(x + w / 2, 385, x + w / 2, 418, i + 3, 1)} at={ats[i] - 3} dur={4} w={4} />
				))}
				<Draw d={roughLine(xs[0] + w / 2, 385, 60, 385, 9, 1) + ' ' + roughLine(60, 385, 60, 680, 10, 2).replace('M', 'L') + ' ' + roughLine(60, 680, xs[3] + w / 2, 680, 11, 2).replace('M', 'L')} at={ats[4] - 10} dur={8} w={4} opacity={0.8} />
				{xs.map((x, i) => (
					<Draw key={'b' + i} d={roughLine(x + w / 2, 680, x + w / 2, 698, i + 13, 1)} at={ats[i + 4] - 3} dur={4} w={4} />
				))}
			</Svg>
			{d.depts.map((dp, i) => {
				const x = xs[i % 4];
				const y = rowY[Math.floor(i / 4)];
				const col = PALETTE[i % PALETTE.length];
				const a = ats[i];
				return (
					<Card key={i} x={x} y={y} w={w} h={h} at={a} color={col} seed={i + 30} active={i === act ? 1 : 0}>
						<div style={abs(22, 22)}>
							<Icon name={dp.icon!} at={a + 2} size={72} color={col} />
						</div>
						<ChalkText text={dp.label} at={a + 2} size={dp.label.length > 16 ? 34 : 40} weight={700} color={col} style={abs(108, 24, 285)} dur={8} />
						<ChalkText text={dp.sub} at={a + 8} size={28} style={abs(24, 118, w - 40)} dur={20} />
					</Card>
				);
			})}
		</>
	);
};

// ---------------- hotel diary ----------------
export type DiaryData = {kind: 'diary'; from: number; heading: string; rows: {field: string; value: string; cue: string}[]};
export const Diary: React.FC<{d: DiaryData; ctx: Ctx}> = ({d, ctx}) => {
	const f = useCurrentFrame();
	const a0 = 0;
	const a1 = ctx.t('control tool');
	const a2 = ctx.t('discourages fraud');
	const ats = d.rows.map((r) => ctx.t(r.cue));
	const act = activeIndex(f, ats);
	const tx = 820;
	const tw = 1010;
	const rh = 74;
	const ty = 220;
	return (
		<>
			<Heading text={d.heading} />
			<div style={abs(140, 210)}>
				<Icon name="BookOpen" at={a0 + 2} size={360} color={C.yellow} w={1.2} />
			</div>
			<ChalkText text="Records every reservation" at={ctx.t('records every')} size={46} weight={700} style={{...abs(96, 590, 640), textAlign: 'center'}} dur={14} />
			<Card x={150} y={700} w={540} h={180} at={a1} color={C.pink} seed={9}>
				<div style={abs(26, 40)}>
					<Icon name="ShieldCheck" at={a1 + 2} size={100} color={C.pink} />
				</div>
				<ChalkText text="Control tool" at={a1 + 2} size={50} font="t" color={C.pink} style={abs(150, 30)} />
				<ChalkText text="discourages fraud" at={a2} size={40} style={abs(152, 100)} />
			</Card>
			<Svg>
				<Draw d={roughLine(tx, ty, tx + tw, ty, 1, 2)} at={ats[0] - 14} dur={10} w={4} color={C.white} />
				<Draw d={roughLine(tx + 430, ty - 50, tx + 430, ty + rh * d.rows.length + 10, 2, 2)} at={ats[0] - 12} dur={12} w={3} color={C.dim} />
				{d.rows.map((_, i) => (
					<Draw key={i} d={roughLine(tx, ty + rh * (i + 1), tx + tw, ty + rh * (i + 1), i + 4, 2)} at={ats[i] - 2} dur={6} w={2} color={C.dim} opacity={0.7} />
				))}
			</Svg>
			<ChalkText text="Field" at={ats[0] - 14} size={40} font="t" color={C.dim} style={abs(tx + 10, ty - 58)} />
			<ChalkText text="Example" at={ats[0] - 12} size={40} font="t" color={C.dim} style={abs(tx + 450, ty - 58)} />
			{d.rows.map((r, i) => {
				const a = ats[i];
				const on = i === act;
				const col = PALETTE[i % PALETTE.length];
				return (
					<React.Fragment key={i}>
						<ChalkText text={r.field} at={a} size={38} weight={700} color={on ? col : C.white} style={{...abs(tx + 10, ty + rh * i + 14, 420), textShadow: on ? `0 0 14px ${col}` : undefined}} dur={8} />
						<ChalkText text={r.value} at={a + 6} size={40} font="p" color={col} style={abs(tx + 452, ty + rh * i + 12, 540)} dur={8} />
					</React.Fragment>
				);
			})}
		</>
	);
};

// ---------------- guest cycle ----------------
export type CycleData = {kind: 'cycle'; from: number; heading: string; nodes: {label: string; sub: string; icon: string; cue: string; line: number}[]};
export const Cycle: React.FC<{d: CycleData; ctx: Ctx}> = ({d, ctx}) => {
	const f = useCurrentFrame();
	const ats = d.nodes.map((n) => ctx.t(n.cue));
	const act = activeIndex(f, ats);
	const cx = 960;
	const cy = 590;
	const pos = [
		[cx, 300],
		[cx + 520, cy],
		[cx, 880],
		[cx - 520, cy],
	];
	const txt = [
		[cx + 140, 230, 'left'],
		[cx + 400, cy + 110, 'center'],
		[cx + 140, 820, 'left'],
		[cx - 820, cy + 110, 'center'],
	] as const;
	return (
		<>
			<Heading text={d.heading} />
			<div style={{...abs(cx - 110, cy - 130, 220), textAlign: 'center', ...popStyle(f, 2, 0.5)}}>
				<Icon name="Hotel" at={2} size={150} color={C.white} />
				<div style={{fontFamily: TF, fontWeight: 700, fontSize: 44, color: C.white}}>Guest</div>
			</div>
			<Svg>
				{pos.map((p, i) => {
					const q = pos[(i + 1) % 4];
					const sx = p[0] + (q[0] - p[0]) * 0.22;
					const sy = p[1] + (q[1] - p[1]) * 0.22;
					const ex = p[0] + (q[0] - p[0]) * 0.78;
					const ey = p[1] + (q[1] - p[1]) * 0.78;
					return <Arrow key={i} x1={sx} y1={sy} x2={ex} y2={ey} at={(ats[(i + 1) % 4] ?? 0) - (i === 3 ? -30 : 6)} color={C.dim} w={5} bend={-90} seed={i + 2} dur={10} />;
				})}
			</Svg>
			{d.nodes.map((n, i) => {
				const [x, y] = pos[i];
				const a = ats[i];
				const col = PALETTE[i % PALETTE.length];
				const on = i === act;
				const s = pop(f, a);
				const [tx, ty, al] = txt[i];
				return (
					<React.Fragment key={i}>
						<div style={{...abs(x - 85, y - 85, 170), height: 170, transform: `scale(${(0.5 + 0.5 * s) * (on ? 1.1 : 1)})`, opacity: clamp01(s * 2)}}>
							<svg width={170} height={170} style={{position: 'absolute', overflow: 'visible'}}>
								<Draw d={roughEllipse(85, 85, 80, 80, i + 1)} at={a} dur={10} color={col} w={5} />
							</svg>
							{on && <div style={{position: 'absolute', inset: 0, borderRadius: '50%', boxShadow: `0 0 50px ${col}`, opacity: 0.4}} />}
							<div style={{position: 'absolute', left: 37, top: 37}}>
								<Icon name={n.icon} at={a + 2} size={96} color={col} />
							</div>
						</div>
						<div style={{...abs(tx, ty, 420), textAlign: al}}>
							<ChalkText text={n.label} at={a + 2} size={56} font="t" color={col} dur={8} />
							<ChalkText text={n.sub} at={a + 8} size={34} dur={Math.max(10, ctx.lineEnd(n.line) - ctx.line(n.line) - 10)} />
						</div>
					</React.Fragment>
				);
			})}
		</>
	);
};

// ---------------- ten steps ----------------
export type StepsData = {kind: 'steps'; from: number; heading: string; items: Item[]};
export const Steps: React.FC<{d: StepsData; ctx: Ctx}> = ({d, ctx}) => {
	const f = useCurrentFrame();
	const ats = d.items.map((it) => ctx.t(it.cue));
	const act = activeIndex(f, ats);
	const xs = [250, 590, 930, 1270, 1610];
	const pos = d.items.map((_, i) => (i < 5 ? [xs[i], 330] : [xs[9 - i], 720]));
	return (
		<>
			<Heading text={d.heading} />
			<Svg>
				{pos.slice(0, -1).map((p, i) => {
					const q = pos[i + 1];
					if (i === 4) return <Arrow key={i} x1={p[0] + 95} y1={p[1] + 20} x2={q[0] + 95} y2={q[1] - 20} at={ats[i + 1] - 6} bend={-80} color={C.dim} w={4} seed={i} dur={6} />;
					const dir = q[0] > p[0] ? 1 : -1;
					return <Arrow key={i} x1={p[0] + dir * 82} y1={p[1]} x2={q[0] - dir * 82} y2={q[1]} at={ats[i + 1] - 5} color={C.dim} w={4} seed={i} bend={-10} dur={5} />;
				})}
			</Svg>
			{d.items.map((it, i) => {
				const [x, y] = pos[i];
				const a = ats[i];
				const col = PALETTE[i % PALETTE.length];
				const on = i === act;
				const s = pop(f, a);
				return (
					<React.Fragment key={i}>
						<div style={{...abs(x - 70, y - 70, 140), height: 140, transform: `scale(${(0.5 + 0.5 * s) * (on ? 1.12 : 1)})`, opacity: clamp01(s * 2)}}>
							<svg width={140} height={140} style={{position: 'absolute', overflow: 'visible'}}>
								<Draw d={roughEllipse(70, 70, 66, 66, i + 2)} at={a} dur={8} color={col} w={5} />
							</svg>
							{on && <div style={{position: 'absolute', inset: 0, borderRadius: '50%', boxShadow: `0 0 44px ${col}`, opacity: 0.45}} />}
							<div style={{position: 'absolute', left: 32, top: 32}}>
								<Icon name={it.icon!} at={a + 1} size={76} color={col} dur={10} />
							</div>
						</div>
						<Badge n={i + 1} at={a} color={col} size={52} style={{left: x + 38, top: y - 90}} />
						<ChalkText text={it.label} at={a + 2} size={36} weight={700} color={on ? col : C.white} style={{...abs(x - 150, y + 82, 300), textAlign: 'center'}} dur={8} />
					</React.Fragment>
				);
			})}
		</>
	);
};

// ---------------- outro ----------------
export type OutroData = {kind: 'outro'; from: number; recap: {label: string; color: string; icon: string}[]};
export const Outro: React.FC<{d: OutroData; ctx: Ctx}> = ({d}) => {
	const f = useCurrentFrame();
	return (
		<>
			<ChalkText text="That's Term 2!" at={2} size={150} font="t" color={C.yellow} style={{...abs(0, 150, 1920), textAlign: 'center'}} dur={12} />
			<Svg>
				<Draw d={roughLine(620, 360, 1300, 352, 3, 3)} at={12} dur={10} color={C.yellow} w={6} />
			</Svg>
			<div style={{...abs(140, 410, 1640), display: 'flex', flexWrap: 'wrap', gap: '24px 22px', justifyContent: 'center'}}>
				{d.recap.map((r, i) => (
					<Chip key={i} label={r.label} icon={r.icon} at={12 + i * 3} color={r.color} size={40} />
				))}
			</div>
			<div style={{...abs(0, 880, 1920), textAlign: 'center', fontFamily: BF, fontWeight: 700, fontSize: 54, color: C.white, ...popStyle(f, 44, 0.6)}}>Good luck on your exams!</div>
		</>
	);
};
