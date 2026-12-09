// Word-time lookup for the AP9 voiceover: scenes cue elements on spoken phrases.
import timing from './timing.json';

type Word = {w: string; s: number; e: number};
type Line = {text: string; s: number; e: number; para: number; sec: number; words: Word[]};
export const T = timing as unknown as {duration: number; lines: Line[]};

export const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const toks = (s: string) => s.split(/[\s\-]+/).map(norm).filter(Boolean);

const byPara = new Map<number, {n: string; s: number; e: number}[]>();
const secOf = new Map<number, number>();
for (const l of T.lines) {
	if (!byPara.has(l.para)) byPara.set(l.para, []);
	secOf.set(l.para, l.sec);
	for (const w of l.words) byPara.get(l.para)!.push({n: norm(w.w), s: w.s, e: w.e});
}
export const PARAS = [...byPara.keys()].sort((a, b) => a - b);
export const paraStart = (p: number) => (byPara.has(p) ? byPara.get(p)![0].s : T.duration);
export const paraEnd = (p: number) => {
	const w = byPara.get(p)!;
	return w[w.length - 1].e;
};
export const secOfPara = (p: number) => secOf.get(p) ?? 10;

export type Cue = ((phrase: string, occ?: number) => number) & {s: number; e: number; n: number; end: (phrase: string, occ?: number) => number};

export const makeCue = (p: number): Cue => {
	const ws = byPara.get(p);
	if (!ws) throw new Error(`no paragraph ${p}`);
	const find = (phrase: string, occ = 1) => {
		const q = toks(phrase);
		let k = 0;
		for (let i = 0; i + q.length <= ws.length; i++) {
			let ok = true;
			for (let j = 0; j < q.length; j++) if (ws[i + j].n !== q[j]) ok = false;
			if (ok && ++k === occ) return i;
		}
		const msg = `cue "${phrase}" (#${occ}) not found in paragraph ${p}`;
		const g = globalThis as unknown as {__cueErrors?: string[]};
		if (g.__cueErrors) {
			g.__cueErrors.push(msg);
			return 0;
		}
		throw new Error(`${msg}: ${ws.map((w) => w.n).join(' ')}`);
	};
	const fn = ((phrase: string, occ = 1) => ws[find(phrase, occ)].s) as Cue;
	fn.end = (phrase: string, occ = 1) => ws[find(phrase, occ) + toks(phrase).length - 1].e;
	fn.s = ws[0].s;
	fn.e = ws[ws.length - 1].e;
	fn.n = paraStart(p + 1);
	return fn;
};
