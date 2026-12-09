// Term 2 review (ICT 9 + H.E.): chalkboard + motion-graphics explainer, 1920x1080 @ 30 fps.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {BF, C, clamp01, FPS, grain, useFonts} from './chalk';
import {Classify, Columns, Ctx, Def, Flow, Glossary, Grid, Hub, Title, Versus} from './kinds';
import {Cycle, Diary, Org, Outro, Standards, Steps} from './kinds2';
import {Scene, SCENES} from './scenes';
import timing from './timing.json';

type W = {n: string; s: number; e: number; line: number};
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, '');
const WORDS: W[] = timing.lines.flatMap((l, li) => l.words.map((w) => ({n: norm(w.w), s: w.s, e: w.e, line: li})));
const FIRST: number[] = [];
WORDS.forEach((w, i) => {
	if (FIRST[w.line] === undefined) FIRST[w.line] = i;
});

const VO_START = 0.5; // seconds of breathing room before the first word
const fr = (sec: number) => Math.round((sec + VO_START) * FPS);
const LEAD = 6; // scene appears this many frames before its first word
export const TERM2_FRAMES = fr(timing.duration) + 75;

const findCue = (phrase: string, fromLine: number, nth = 1): number | null => {
	const p = phrase.split(/\s+/).map(norm).filter(Boolean);
	let seen = 0;
	for (let i = FIRST[fromLine]; i < WORDS.length; i++) {
		if (p.every((x, k) => WORDS[i + k]?.n === x)) {
			seen++;
			if (seen === nth) return WORDS[i].s;
		}
	}
	return null;
};

const starts = SCENES.map((s) => fr(timing.lines[s.from].s) - LEAD);
starts[0] = 0;
const ends = SCENES.map((_, i) => (i + 1 < SCENES.length ? starts[i + 1] : TERM2_FRAMES));
const ERASE = 12;

const makeCtx = (i: number): Ctx => {
	const st = starts[i];
	const from = SCENES[i].from;
	return {
		t: (phrase, nth = 1) => {
			const s = findCue(phrase, from, nth);
			if (s === null) {
				console.warn(`cue not found: "${phrase}" (scene ${i}, line ${from})`);
				return 10;
			}
			return fr(s) - st - 3;
		},
		line: (l) => fr(timing.lines[l].s) - st,
		lineEnd: (l) => fr(timing.lines[l].e) - st,
		dur: ends[i] - st,
	};
};
const CTX = SCENES.map((_, i) => makeCtx(i));

// lesson index (0..8) for the progress bar
const LESSON_OF: number[] = [];
{
	let k = -1;
	SCENES.forEach((s, i) => {
		if (s.kind === 'title') k++;
		LESSON_OF[i] = Math.max(0, k);
	});
}
const LESSONS = SCENES.filter((s) => s.kind === 'title') as Extract<Scene, {kind: 'title'}>[];
const HE_FROM = SCENES.findIndex((s) => s.kind === 'title' && s.subject.startsWith('H.E.'));

const render = (s: Scene, ctx: Ctx) => {
	switch (s.kind) {
		case 'title':
			return <Title d={s} ctx={ctx} />;
		case 'def':
			return <Def d={s} ctx={ctx} />;
		case 'glossary':
			return <Glossary d={s} ctx={ctx} />;
		case 'grid':
			return <Grid d={s} ctx={ctx} />;
		case 'flow':
			return <Flow d={s} ctx={ctx} />;
		case 'versus':
			return <Versus d={s} ctx={ctx} />;
		case 'classify':
			return <Classify d={s} ctx={ctx} />;
		case 'hub':
			return <Hub d={s} ctx={ctx} />;
		case 'columns':
			return <Columns d={s} ctx={ctx} />;
		case 'standards':
			return <Standards d={s} ctx={ctx} />;
		case 'org':
			return <Org d={s} ctx={ctx} />;
		case 'diary':
			return <Diary d={s} ctx={ctx} />;
		case 'cycle':
			return <Cycle d={s} ctx={ctx} />;
		case 'steps':
			return <Steps d={s} ctx={ctx} />;
		case 'outro':
			return <Outro d={s} ctx={ctx} />;
	}
};

// One scene: slow camera push; erased by a sweeping eraser at the end.
const SceneView: React.FC<{i: number}> = ({i}) => {
	const f = useCurrentFrame();
	const dur = ends[i] - starts[i];
	const last = i === SCENES.length - 1;
	const p = clamp01(f / Math.max(1, dur));
	const sc = 1 + 0.03 * p;
	const e = last ? 0 : clamp01((f - (dur - ERASE)) / ERASE);
	const ee = Easing.inOut(Easing.quad)(e);
	const mask = e > 0 ? `linear-gradient(100deg, transparent ${ee * 130 - 25}%, black ${ee * 130 - 5}%)` : undefined;
	return (
		<AbsoluteFill style={{transform: `scale(${sc})`, transformOrigin: '50% 45%', WebkitMaskImage: mask, opacity: e > 0 ? 1 - ee * 0.25 : 1}}>
			{render(SCENES[i], CTX[i])}
		</AbsoluteFill>
	);
};

// Eraser sweeping across between scenes, leaving chalk haze.
const Eraser: React.FC = () => {
	const f = useCurrentFrame();
	const k = ends.findIndex((en, i) => i < SCENES.length - 1 && f >= en - ERASE && f < en + 16);
	if (k < 0) return null;
	const e = (f - (ends[k] - ERASE)) / ERASE;
	const x = interpolate(e, [0, 1], [-300, 2100], {extrapolateRight: 'clamp'});
	const y = 540 + Math.sin(e * Math.PI * 3) * 60;
	const haze = clamp01(1 - (f - ends[k]) / 16) * 0.12;
	return (
		<>
			<AbsoluteFill style={{background: `radial-gradient(ellipse at ${Math.min(e, 1) * 60 + 20}% 50%, rgba(255,255,255,${haze}), transparent 70%)`, ...grain(k, 420)}} />
			{e <= 1.05 && (
				<div style={{position: 'absolute', left: x - 140, top: y - 60, width: 280, height: 120, transform: `rotate(${-12 + Math.sin(e * 9) * 6}deg)`, filter: 'drop-shadow(0 14px 18px rgba(0,0,0,0.5))'}}>
					<div style={{position: 'absolute', left: 0, top: 78, width: 280, height: 42, borderRadius: 8, background: 'linear-gradient(#5d6068, #3c3e44)'}} />
					<div style={{position: 'absolute', left: 0, top: 0, width: 280, height: 84, borderRadius: 12, background: 'linear-gradient(#b58652, #8a5d33)'}} />
					<div style={{position: 'absolute', left: 18, top: 22, width: 244, height: 14, borderRadius: 7, background: 'rgba(255,230,190,0.3)'}} />
					<div style={{position: 'absolute', left: 0, top: 108, width: 280, height: 12, borderRadius: 6, background: 'rgba(255,255,255,0.35)', ...grain(3, 120)}} />
				</div>
			)}
		</>
	);
};

// Top-right lesson tag + bottom progress dots
const Hud: React.FC = () => {
	const f = useCurrentFrame();
	const i = Math.max(0, starts.findLastIndex((s) => f >= s));
	const sc = SCENES[i];
	const li = LESSON_OF[i];
	const les = LESSONS[li];
	const isTitle = sc.kind === 'title' || sc.kind === 'outro';
	const op = isTitle ? 0 : clamp01((f - starts[i]) / 10);
	const he = les.subject.startsWith('H.E.');
	const col = he ? C.pink : C.blue;
	const x0 = 690;
	const step = 540 / (LESSONS.length - 1);
	return (
		<>
			<div style={{position: 'absolute', right: 70, top: 52, opacity: op, display: 'flex', alignItems: 'center', gap: 12, fontFamily: BF, fontWeight: 700, fontSize: 30, color: C.white, ...grain(2, 200)}}>
				<span style={{padding: '4px 16px', borderRadius: 999, border: `2.5px solid ${col}`, color: col}}>{he ? 'H.E.' : 'ICT 9'}</span>
				<span style={{opacity: 0.8}}>{les.lesson}</span>
			</div>
			<svg width={1920} height={60} style={{position: 'absolute', left: 0, top: 985, ...grain(5, 200)}}>
				<line x1={x0} y1={20} x2={x0 + step * (LESSONS.length - 1)} y2={20} stroke={C.white} strokeOpacity={0.25} strokeWidth={3} strokeLinecap="round" />
				{LESSONS.map((l, k) => {
					const c = l.subject.startsWith('H.E.') ? C.pink : C.blue;
					const done = k < li;
					const cur = k === li;
					return <circle key={k} cx={x0 + k * step} cy={20} r={cur ? 11 + Math.sin(f / 6) * 1.5 : 8} fill={done || cur ? c : 'transparent'} stroke={c} strokeWidth={3} opacity={cur ? 1 : done ? 0.75 : 0.45} />;
				})}
			</svg>
		</>
	);
};

const Board: React.FC = () => {
	const f = useCurrentFrame();
	const sw = HE_FROM >= 0 ? starts[HE_FROM] : 1e9;
	const slate = interpolate(f, [sw - 14, sw + 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill>
			<Img src={staticFile('term2/board_green.jpg')} style={{position: 'absolute', width: 1920, height: 1080}} />
			{slate > 0 && <Img src={staticFile('term2/board_slate.jpg')} style={{position: 'absolute', width: 1920, height: 1080, opacity: slate}} />}
		</AbsoluteFill>
	);
};

// Floating chalk dust
const Dust: React.FC = () => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			{Array.from({length: 26}).map((_, i) => {
				const sx = (i * 733) % 1860;
				const sy = (i * 389) % 980;
				const x = sx + Math.sin(f / 90 + i) * 40 + 30;
				const y = (sy - f * (0.15 + (i % 5) * 0.05) + 2000) % 1000 + 30;
				return <div key={i} style={{position: 'absolute', left: x, top: y, width: 3 + (i % 3), height: 3 + (i % 3), borderRadius: '50%', background: '#fff', opacity: 0.08 + (i % 4) * 0.03}} />;
			})}
		</AbsoluteFill>
	);
};

// ---------- sound design ----------
type Sfx = {at: number; src: string; vol: number};
const SFX: Sfx[] = (() => {
	const out: Sfx[] = [];
	const cuesIn = (o: unknown, acc: string[] = []): string[] => {
		if (Array.isArray(o)) o.forEach((x) => cuesIn(x, acc));
		else if (o && typeof o === 'object') {
			for (const [k, v] of Object.entries(o)) {
				if ((k === 'cue' || k === 'typeCue' || k === 'serviceCue') && typeof v === 'string') acc.push(v);
				else cuesIn(v, acc);
			}
		}
		return acc;
	};
	SCENES.forEach((s, i) => {
		const st = starts[i];
		if (s.kind === 'title') {
			out.push({at: st, src: 't2_write2', vol: 0.32});
			out.push({at: st + 4, src: 't2_chime', vol: 0.22});
		} else {
			out.push({at: st + 2, src: 't2_write' + (i % 2), vol: 0.22});
		}
		const taps = cuesIn(s)
			.map((c) => st + CTX[i].t(c))
			.sort((a, b) => a - b);
		let lastAt = -99;
		taps.forEach((t, k) => {
			if (t - lastAt < 5) return;
			lastAt = t;
			out.push({at: t, src: k % 3 === 0 ? 't2_pop' : 't2_tap', vol: k % 3 === 0 ? 0.16 : 0.28});
		});
		if (i < SCENES.length - 1) out.push({at: ends[i] - ERASE, src: 't2_erase', vol: 0.28});
	});
	return out.filter((s) => s.at >= 0);
})();

export const Term2: React.FC = () => {
	const ready = useFonts();
	if (!ready) return null;
	return (
		<AbsoluteFill style={{background: '#111', filter: 'saturate(1.05) contrast(1.04)'}}>
			<Board />
			<Dust />
			{SCENES.map((_, i) => (
				<Sequence key={i} from={starts[i]} durationInFrames={ends[i] - starts[i] + (i < SCENES.length - 1 ? 2 : 0)} layout="none">
					<SceneView i={i} />
				</Sequence>
			))}
			<Eraser />
			<Hud />
			<Sequence from={fr(0)} layout="none">
				<Audio src={staticFile('vo/term2.mp3')} volume={1} />
			</Sequence>
			<Audio src={staticFile('sfx/t2_bed.mp3')} volume={(f) => interpolate(f, [0, 30, TERM2_FRAMES - 60, TERM2_FRAMES], [0, 0.1, 0.1, 0], {extrapolateRight: 'clamp'})} />
			{SFX.map((s, i) => (
				<Sequence key={'s' + i} from={s.at} durationInFrames={60} layout="none">
					<Audio src={staticFile(`sfx/${s.src}.wav`)} volume={s.vol} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};

// still-frame helper for checking layouts: scene start frames
export const SCENE_STARTS = starts;
