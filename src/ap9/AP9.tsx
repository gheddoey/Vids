// AP 9 explainer — chalkboard + motion design, 1920×1080 @ 30 fps.
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, E, prog, SKETCH, HAND, TimeProvider} from './chalk';
import {makeCue, paraStart, secOfPara, T} from './cues';
import {SCENES} from './scenes';

export const FPS = 30;
export const AP9_FRAMES = Math.ceil((T.duration + 1.0) * FPS);

export const SECTIONS = ['', 'Demand', 'Suplay', 'Pamilihan', 'Interbensyon ng Pamahalaan', 'Paikot na Daloy', 'Pambansang Kita', 'Implasyon', 'Unemployment', 'Kahirapan', 'Balikan natin'];

// Scene windows
type Win = {i: number; para: number; s: number; n: number; sec: number; first: boolean; exit: 'erase' | 'slide'};
export const WINS: Win[] = SCENES.map((sc, i) => {
	const s = i === 0 ? 0 : paraStart(sc.para);
	const nextPara = SCENES[i + 1]?.para;
	const n = nextPara !== undefined ? paraStart(nextPara) : T.duration + 5;
	const sec = secOfPara(sc.para);
	const prevSec = i > 0 ? secOfPara(SCENES[i - 1].para) : -1;
	const nextSec = nextPara !== undefined ? secOfPara(nextPara) : sec;
	return {i, para: sc.para, s, n, sec, first: sec !== prevSec && i > 0, exit: nextSec !== sec ? 'slide' : 'erase'};
});
export const sceneMinAt = (w: Win) => (w.first ? w.s + 1.5 : -1e9);

const CUES = SCENES.map((sc) => makeCue(sc.para));

// ---------- asset preload ----------
const useAssets = () => {
	const [handle] = useState(() => delayRender('ap9 assets'));
	const [ready, setReady] = useState(false);
	useEffect(() => {
		const fonts = [
			new FontFace(HAND, `url(${staticFile('fonts/Kalam-Regular.ttf')})`, {weight: '400'}),
			new FontFace(HAND, `url(${staticFile('fonts/Kalam-Bold.ttf')})`, {weight: '700'}),
			new FontFace(SKETCH, `url(${staticFile('fonts/CabinSketch-Bold.ttf')})`, {weight: '700'}),
		];
		const imgs = ['ap9/board.jpg', 'ap9/grain0.png', 'ap9/grain1.png', 'ap9/grain2.png'].map(
			(src) =>
				new Promise<void>((res) => {
					const im = new Image();
					im.onload = () => res();
					im.onerror = () => res();
					im.src = staticFile(src);
				}),
		);
		Promise.all([...fonts.map((f) => f.load().then((ff) => document.fonts.add(ff))), ...imgs]).then(() => {
			setReady(true);
			continueRender(handle);
		});
	}, [handle]);
	return ready;
};

// ---------- pieces ----------
const Board: React.FC<{t: number}> = ({t}) => {
	const dx = -240 + Math.sin(t * 0.045) * 70;
	const dy = -135 + Math.cos(t * 0.037) * 40;
	return <Img src={staticFile('ap9/board.jpg')} style={{position: 'absolute', left: dx, top: dy, width: 2400, height: 1350}} />;
};

const Dust: React.FC<{t: number}> = ({t}) => (
	<>
		{Array.from({length: 26}, (_, i) => {
			const sx = (i * 733) % 1920;
			const sp = 8 + (i % 5) * 4;
			const y = 1100 - ((t * sp + i * 97) % 1200);
			const x = sx + Math.sin(t * 0.3 + i) * 30;
			const r = 1.5 + (i % 3);
			return <div key={i} style={{position: 'absolute', left: x, top: y, width: r, height: r, borderRadius: r, background: '#fff', opacity: 0.12 + (i % 4) * 0.04}} />;
		})}
	</>
);

// Felt eraser that sweeps left→right while erasing.
const Eraser: React.FC<{p: number}> = ({p}) => {
	if (p <= 0 || p >= 1) return null;
	const x = -200 + p * 2300;
	const y = 540 + Math.sin(p * Math.PI * 7) * 300;
	return (
		<div style={{position: 'absolute', left: x - 120, top: y - 60, width: 240, height: 120, transform: `rotate(${-12 + Math.sin(p * 20) * 6}deg)`}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: 240, height: 70, background: 'linear-gradient(#b98a55,#8c6236)', borderRadius: '14px 14px 4px 4px', boxShadow: '0 8px 18px rgba(0,0,0,0.45)'}} />
			<div style={{position: 'absolute', left: 6, top: 66, width: 228, height: 40, background: 'linear-gradient(#55565a,#3a3b3e)', borderRadius: 6}} />
			<div style={{position: 'absolute', left: 30, top: 22, width: 180, height: 14, background: 'rgba(255,255,255,0.18)', borderRadius: 7}} />
		</div>
	);
};

// Section tag (corner) + chapter card (center → corner).
const Header: React.FC<{t: number}> = ({t}) => {
	const cur = WINS.filter((w) => w.s <= t + 0.1).pop() ?? WINS[0];
	const sec = cur.sec;
	if (sec < 1) return null;
	const secStart = WINS.find((w) => w.sec === sec)!.s;
	const lt = t - secStart;
	const k = E.inOut(prog(lt, 1.05, 0.55)); // 0 = center card, 1 = corner
	const intro = prog(lt, -0.1, 0.45);
	const title = SECTIONS[sec];
	const num = sec <= 9 ? String(sec) : '★';
	const x = 960 + (60 - 960) * k;
	const y = 470 + (64 - 470) * k;
	const sc = 1 + (0.36 - 1) * k;
	const tx = -50 * (1 - k);
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(${tx}%, -50%) scale(${sc * (0.8 + 0.2 * E.back(intro))})`, transformOrigin: k > 0.5 ? 'left center' : 'center', opacity: Math.min(1, intro * 2)}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 34, whiteSpace: 'nowrap'}}>
				<div
					style={{
						width: 150,
						height: 150,
						borderRadius: 75,
						border: `7px solid ${C.yellow}`,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						fontFamily: SKETCH,
						fontWeight: 700,
						fontSize: 100,
						color: C.yellow,
						boxShadow: `0 0 8px ${C.yellow}55`,
					}}
				>
					{num}
				</div>
				<div style={{fontFamily: SKETCH, fontWeight: 700, fontSize: 130, color: C.white, textShadow: `0 0 6px ${C.white}44`}}>{title}</div>
			</div>
		</div>
	);
};

const Progress: React.FC<{t: number}> = ({t}) => {
	const w = 1920 * Math.min(1, t / T.duration);
	const ticks = WINS.filter((x) => x.first).map((x) => (x.s / T.duration) * 1920);
	return (
		<>
			<div style={{position: 'absolute', left: 0, top: 1072, width: 1920, height: 4, background: 'rgba(244,241,230,0.12)'}} />
			<div style={{position: 'absolute', left: 0, top: 1072, width: w, height: 4, background: 'rgba(255,226,122,0.55)'}} />
			{ticks.map((x, i) => (
				<div key={i} style={{position: 'absolute', left: x - 1, top: 1064, width: 3, height: 16, background: 'rgba(244,241,230,0.35)'}} />
			))}
		</>
	);
};

const SceneLayer: React.FC<{w: Win; t: number; frame: number}> = ({w, t, frame}) => {
	const sc = SCENES[w.i];
	let tx = 0;
	let clip: string | undefined;
	if (w.first) tx += (1 - E.out(prog(t, w.s - 0.25, 0.6))) * 1920;
	if (w.exit === 'slide') tx -= E.inOut(prog(t, w.n - 0.25, 0.6)) * 1920;
	else {
		const p = prog(t, w.n - 0.4, 0.62);
		if (p > 0) {
			const ex = -200 + p * 2300;
			clip = `polygon(${ex + 140}px 0, 2200px 0, 2200px 1080px, ${ex - 140}px 1080px)`;
		}
	}
	const k = Math.floor(frame / 3) % 3;
	const mx = (Math.floor(frame / 3) * 137) % 512;
	return (
		<div
			style={{
				position: 'absolute',
				inset: 0,
				transform: `translateX(${tx}px)`,
				clipPath: clip,
				WebkitMaskImage: `url(${staticFile(`ap9/grain${k}.png`)})`,
				WebkitMaskSize: '640px 640px',
				WebkitMaskPosition: `${mx}px ${mx * 0.7}px`,
			}}
		>
			<TimeProvider value={{t, minAt: sceneMinAt(w), outAt: w.n - 0.5}}>{sc.render(CUES[w.i])}</TimeProvider>
		</div>
	);
};

export const AP9: React.FC = () => {
	const frame = useCurrentFrame();
	const ready = useAssets();
	const t = frame / FPS;
	if (!ready) return null;
	const live = WINS.filter((w) => t >= w.s - 0.3 && t < w.n + 0.5);
	const er = WINS.find((w) => w.exit === 'erase' && t >= w.n - 0.4 && t < w.n + 0.25);
	return (
		<AbsoluteFill style={{background: '#1f2e28', overflow: 'hidden', filter: 'saturate(1.05) contrast(1.05)'}}>
			<Board t={t} />
			<Dust t={t} />
			{live.map((w) => (
				<SceneLayer key={w.i} w={w} t={t} frame={frame} />
			))}
			{er ? <Eraser p={prog(t, er.n - 0.4, 0.62)} /> : null}
			<Header t={t} />
			<Progress t={t} />
			<Audio src={staticFile('vo/ap9.mp3')} />
			<Audio src={staticFile('ap9/bed.mp3')} volume={0.25} />
			<Audio src={staticFile('ap9/sfx.mp3')} volume={0.4} />
		</AbsoluteFill>
	);
};
