// Collect SFX events from the AP9 scene trees (no rendering): every chalk element
// declares when it appears, so the sound track can be mixed offline in Python.
// Build+run: npx esbuild tools/ap9_events.tsx --bundle --platform=node --outfile=out/ap9_events.cjs && node out/ap9_events.cjs
import React from 'react';
import {writeFileSync} from 'fs';
import {Arrow, Box, Check, Chip, Count, Cross, Frac, Graph, Line, Pop, Ring, Slide, Table, Under, W, writeDur} from '../src/ap9/chalk';
import {Icon, Stick} from '../src/ap9/icons';
import {makeCue, paraStart, secOfPara, T} from '../src/ap9/cues';
import {SCENES} from '../src/ap9/scenes';

type Ev = {k: string; t: number; d?: number};
const ev: Ev[] = [];
(globalThis as any).__cueErrors = [];

const textLen = (n: any): number => {
	if (n === null || n === undefined || n === false) return 0;
	if (typeof n === 'string' || typeof n === 'number') return String(n).length;
	if (Array.isArray(n)) return n.reduce((a, b) => a + textLen(b), 0);
	if (React.isValidElement(n)) return textLen((n.props as any).children);
	return 0;
};

const KIND = new Map<any, string>([
	[W, 'write'],
	[Line, 'line'],
	[Box, 'line'],
	[Ring, 'line'],
	[Under, 'line'],
	[Arrow, 'line'],
	[Check, 'check'],
	[Cross, 'cross'],
	[Pop, 'pop'],
	[Slide, 'pop'],
	[Chip, 'pop'],
	[Count, 'count'],
	[Frac, 'write'],
	[Table, 'line'],
	[Graph, 'line'],
	[Icon, 'draw'],
	[Stick, 'draw'],
]);

let OUT = 1e9;
const clampAt = (at: number, minAt: number, d = 0.7) => Math.min(Math.max(at, minAt), OUT - d);
const walk = (n: any, minAt: number) => {
	if (n === null || n === undefined || typeof n !== 'object') return;
	if (Array.isArray(n)) return n.forEach((x) => walk(x, minAt));
	if (!React.isValidElement(n)) return;
	const type: any = n.type;
	const p: any = n.props;
	const k = KIND.get(type);
	if (k) {
		if (k === 'write') {
			const d = p.dur ?? (type === Frac ? 1.1 : writeDur(textLen(p.children)));
			ev.push({k, t: clampAt(p.at, minAt, d), d});
		} else ev.push({k, t: clampAt(p.at, minAt)});
		if (type === Graph) {
			(p.curves ?? []).forEach((c: any) => ev.push({k: 'line', t: Math.max(c.at, minAt)}));
			(p.dots ?? []).forEach((d: any) => ev.push({k: 'pop', t: Math.max(d.at, minAt)}));
			(p.hlines ?? []).forEach((d: any) => ev.push({k: 'line', t: Math.max(d.at, minAt)}));
		}
		if (type === Table) (p.rows ?? []).forEach((r: any) => ev.push({k: 'write', t: Math.max(r.at ?? p.at + 0.3, minAt), d: 0.5}));
		if (type === Pop || type === Slide) walk(p.children, minAt);
		return;
	}
	if (typeof type === 'function') return walk(type(p), minAt);
	walk(p.children, minAt);
};

SCENES.forEach((sc, i) => {
	const s = i === 0 ? 0 : paraStart(sc.para);
	const sec = secOfPara(sc.para);
	const prevSec = i > 0 ? secOfPara(SCENES[i - 1].para) : -1;
	const first = i > 0 && sec !== prevSec;
	const nextPara = SCENES[i + 1]?.para;
	if (first) ev.push({k: 'chapter', t: s - 0.25});
	if (nextPara !== undefined) {
		const n = paraStart(nextPara);
		if (secOfPara(nextPara) === sec) ev.push({k: 'erase', t: n - 0.4});
	}
	OUT = nextPara !== undefined ? paraStart(nextPara) - 0.5 : 1e9;
	walk(sc.render(makeCue(sc.para)), first ? s + 1.5 : -1e9);
});

ev.sort((a, b) => a.t - b.t);
writeFileSync('tools/scripts/ap9_events.json', JSON.stringify({duration: T.duration, events: ev.map((e) => ({...e, t: +e.t.toFixed(3)}))}));
const counts: Record<string, number> = {};
ev.forEach((e) => (counts[e.k] = (counts[e.k] ?? 0) + 1));
console.log(ev.length, 'events', counts);
const errs = [...new Set((globalThis as any).__cueErrors)];
if (errs.length) {
	console.log(errs.join('\n'));
	process.exit(1);
}
