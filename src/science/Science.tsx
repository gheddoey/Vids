import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Bg, FONT, FPS, Misses, SceneCtx, T, THEMES, TOTAL, W, ease, sec} from './kit';
import {SCENES} from './scenes';

export const SCIENCE_FRAMES = TOTAL;

const QUIZ = [81, 82, 83, 84, 85, 86, 87, 88, 89];
const lastW = (li: number) => T.lines[li].words[T.lines[li].words.length - 1];
// after a quiz answer, keep the stamp on screen ~0.75 s before cutting to the next card
const starts = SCENES.map((s, i) => {
	if (i === 0) return 0;
	const l0 = s.lines[0];
	const base = sec(T.lines[l0].s) - 4;
	if (QUIZ.includes(l0 - 1)) return Math.min(sec(T.lines[l0].s) + 12, Math.max(base, sec(lastW(l0 - 1).s) + 22));
	return base;
});
const ANSWERS = QUIZ.map((li) => {
	const w = T.lines[li].words.find((x) => /^(true|false)\.?$/i.test(x.w));
	return w ? {f: sec(w.s), ok: /true/i.test(w.w)} : null;
}).filter(Boolean) as {f: number; ok: boolean}[];
const ends = starts.map((s, i) => (i + 1 < starts.length ? starts[i + 1] : TOTAL));

// ---------- Captions: phrase chunks, current word highlighted ----------
type CW = {w: string; s: number; e: number};
const CHUNKS: CW[][] = (() => {
	const out: CW[][] = [];
	for (const l of T.lines) {
		let cur: CW[] = [];
		l.words.forEach((w, i) => {
			cur.push(w);
			const brk = /[.?!:;,]$/.test(w.w) && cur.length >= 3;
			if (brk || cur.length >= 8 || i === l.words.length - 1) {
				out.push(cur);
				cur = [];
			}
		});
	}
	return out;
})();

const Captions: React.FC<{accent: string}> = ({accent}) => {
	const f = useCurrentFrame();
	const t = f / FPS;
	let k = -1;
	for (let i = 0; i < CHUNKS.length; i++) if (CHUNKS[i][0].s <= t + 0.05) k = i;
	if (k < 0) return null;
	const ch = CHUNKS[k];
	const next = CHUNKS[k + 1];
	const endT = Math.min(next ? next[0].s : 1e9, ch[ch.length - 1].e + 0.6);
	if (t > endT) return null;
	const age = f - sec(ch[0].s);
	const p = interpolate(age, [0, 5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div style={{position: 'absolute', left: 0, right: 0, bottom: 46, display: 'flex', justifyContent: 'center'}}>
			<div
				style={{
					maxWidth: 1600,
					padding: '14px 34px',
					borderRadius: 20,
					background: 'rgba(8,10,18,0.72)',
					fontFamily: FONT,
					fontWeight: 700,
					fontSize: 44,
					color: '#fff',
					textAlign: 'center',
					opacity: p,
					transform: `translateY(${(1 - p) * 10}px)`,
				}}
			>
				{ch.map((w, i) => {
					const on = t >= w.s - 0.03 && (i === ch.length - 1 || t < ch[i + 1].s);
					return (
						<span key={i} style={{color: on ? accent : '#fff', transition: 'none'}}>
							{w.w}{' '}
						</span>
					);
				})}
			</div>
		</div>
	);
};

const ChapterTag: React.FC<{theme: (typeof THEMES)[string]}> = ({theme}) => (
	<div style={{position: 'absolute', left: 40, top: 34, display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONT}}>
		{theme.chapter >= 1 && theme.chapter <= 7 ? (
			<div style={{background: theme.accent, color: '#10131c', fontWeight: 900, fontSize: 24, padding: '6px 14px', borderRadius: 10}}>CH {theme.chapter}</div>
		) : null}
		<div style={{color: 'rgba(255,255,255,0.8)', fontWeight: 700, fontSize: 26, letterSpacing: 1}}>{theme.name.toUpperCase()}</div>
	</div>
);

const Progress: React.FC<{accent: string}> = ({accent}) => {
	const f = useCurrentFrame();
	return (
		<div style={{position: 'absolute', left: 0, bottom: 0, height: 8, width: W, background: 'rgba(255,255,255,0.08)'}}>
			<div style={{height: 8, width: (W * f) / TOTAL, background: accent}} />
		</div>
	);
};

const SceneWrap: React.FC<{i: number}> = ({i}) => {
	const f = useCurrentFrame();
	const s = SCENES[i];
	const theme = THEMES[s.theme];
	const ctx = {start: starts[i], lines: s.lines, theme, misses: [] as string[]};
	const inP = ease(f, 0, 9);
	const C = s.C;
	return (
		<SceneCtx.Provider value={ctx}>
			<AbsoluteFill>
				<Bg theme={theme} />
				<AbsoluteFill style={{opacity: inP, transform: `scale(${1.03 - 0.03 * inP})`}}>
					<C />
				</AbsoluteFill>
				{s.chapterCard ? null : <ChapterTag theme={theme} />}
				<Misses />
			</AbsoluteFill>
		</SceneCtx.Provider>
	);
};

const SceneAudio: React.FC = () => (
	<>
		{SCENES.map((s, i) =>
			i === 0 ? null : (
				<Sequence key={'w' + i} from={starts[i]} durationInFrames={30}>
					<Audio src={staticFile(s.chapterCard ? 'sfx/swish.wav' : 'sfx/whoosh.wav')} volume={s.chapterCard ? 0.35 : 0.12} />
				</Sequence>
			),
		)}
		{ANSWERS.map((x, i) => (
			<Sequence key={'a' + i} from={x.f} durationInFrames={60}>
				<Audio src={staticFile(x.ok ? 'sfx/ding.wav' : 'sfx/buzzer.wav')} volume={x.ok ? 0.3 : 0.12} />
			</Sequence>
		))}
		{SCENES.map((s, i) =>
			s.sfx
				? s.sfx.map((x, j) => (
						<Sequence key={'s' + i + '-' + j} from={starts[i] + x.at} durationInFrames={60}>
							<Audio src={staticFile(`sfx/${x.name}.wav`)} volume={x.vol ?? 0.3} />
						</Sequence>
					))
				: null,
		)}
	</>
);

export const Science: React.FC = () => {
	const f = useCurrentFrame();
	let cur = 0;
	for (let i = 0; i < starts.length; i++) if (f >= starts[i]) cur = i;
	const theme = THEMES[SCENES[cur].theme];
	return (
		<AbsoluteFill style={{background: '#000', filter: 'saturate(1.05) contrast(1.04)'}}>
			{SCENES.map((s, i) => (
				<Sequence key={i} from={starts[i]} durationInFrames={ends[i] - starts[i]}>
					<SceneWrap i={i} />
				</Sequence>
			))}
			<Captions accent={theme.accent} />
			<Progress accent={theme.accent} />
			<Audio src={staticFile('vo/science.wav')} />
			<Audio src={staticFile('sfx/bed_study.wav')} loop volume={(fr) => interpolate(fr, [0, 30, TOTAL - 60, TOTAL], [0, 0.07, 0.07, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
			<SceneAudio />
		</AbsoluteFill>
	);
};
