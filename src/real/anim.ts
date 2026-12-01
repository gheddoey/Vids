import {ease, Ease, onTwos} from '../toon/Toon';
import {Pose, REST} from './Person';

export type RKey = Partial<Pose> & {f: number; e?: Ease};
/** Cumulative keys; numbers ease, strings switch at the key. Animated on twos. */
export const rpose = (frame: number, keys: RKey[], base: Partial<Pose> = {}, twos = true): Pose => {
	const f = twos ? onTwos(frame) : frame;
	const res: Pose[] = [];
	let cur: Pose = {...REST, ...base};
	for (const k of keys) {
		const {f: _f, e: _e, ...rest} = k;
		cur = {...cur, ...rest} as Pose;
		res.push(cur);
	}
	if (!keys.length || f <= keys[0].f) return res[0] ?? cur;
	for (let i = 0; i < keys.length - 1; i++) {
		const a = keys[i], b = keys[i + 1];
		if (f < b.f) {
			const t = ease((f - a.f) / (b.f - a.f), b.e ?? 'io');
			const A = res[i] as unknown as Record<string, unknown>, B = res[i + 1] as unknown as Record<string, unknown>;
			const o: Record<string, unknown> = {};
			for (const key of Object.keys(B)) o[key] = typeof B[key] === 'number' ? (A[key] as number) + ((B[key] as number) - (A[key] as number)) * t : A[key];
			return o as unknown as Pose;
		}
	}
	return res[res.length - 1];
};
/** Walk overlay for the real rig (front-on body, legs + arms swing, bob). */
export const rwalk = (frame: number, speed = 1): Partial<Pose> => {
	const ph = (onTwos(frame) / 30) * Math.PI * 2 * 1.5 * speed;
	const s = Math.sin(ph);
	return {legL: s * 12, legR: -s * 12, kneeL: Math.max(0, -s) * 18, kneeR: Math.max(0, s) * 18, aL: 6 - s * 10, aR: 6 + s * 10, bob: -Math.abs(Math.cos(ph)) * 14};
};
