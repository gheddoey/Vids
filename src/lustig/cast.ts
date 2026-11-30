import type {Look} from '../lowpoly/Rig';

// Victor Lustig cast (Paris 1925 → Chicago → Alcatraz). Six-rules rigs; every person has a different
// height, pupil colour and feature set. Facial hair mixes painted and 3D.
export type Person = {look: Look; h: number};

export const P: Record<string, Person> = {
	// "Count" Lustig: tall, slim, slick black hair, pencil mustache, the real cheek scar, homburg, charcoal suit, burgundy tie
	lustig: {h: 1.04, look: {skin: '#dab48e', eye: '#5a7a9a', brow: '#141012', hair: {style: 'short', color: '#141012'}, hat: {type: 'homburg', color: '#26262c', accent: '#0e0e10'}, top: {kind: 'suit', base: '#2c2c36', accent: '#f2efe6', trim: '#7a1e2a'}, pants: '#2c2c36', shoes: '#0e0e10', shoeAccent: '#e8e4da', mustache: '#141012', scar: 'L', watch: '#d8b040'}},
	// André Poisson: short, round, new bowler, light suit, glasses, bushy 3D mustache
	poisson: {h: 0.84, look: {skin: '#ecc4a0', eye: '#6a5a2a', hair: {style: 'short', color: '#7a5a3a'}, hat: {type: 'bowler', color: '#5a3e26', accent: '#2a1e14'}, top: {kind: 'suit', base: '#9a947e', accent: '#f2efe6', trim: '#3a5a7a'}, pants: '#9a947e', shoes: '#4a2e1a', mustache3d: '#6a4a2e', glasses: '#c8a23a', belly: true, blush: true}},
	wife: {h: 0.9, look: {skin: '#f0d0b4', eye: '#3a6a5a', brow: '#2a1a14', hair: {style: 'bun', color: '#2a1a14'}, top: {kind: 'cardigan', base: '#6a2a3a', trim: '#e8dcc4', accent: '#f0e8d8'}, pants: '#3a2a30', shoes: '#1a1210', earrings: '#f2efe6'}},
	dealer2: {h: 1.08, look: {skin: '#e0b896', eye: '#4a5a6a', hair: {style: 'short', color: '#a8a49a'}, hat: {type: 'fedora', color: '#4a4440', accent: '#1e1a18'}, top: {kind: 'suit', base: '#4a4a40', accent: '#e8e4da', trim: '#2a2a2a'}, pants: '#4a4a40', shoes: '#1a1210', beard3d: '#a8a49a'}},
	dealer3: {h: 0.98, look: {skin: '#c89a74', eye: '#2a1a10', hair: {style: 'bald', color: '#3a2a1e'}, top: {kind: 'vest', base: '#5a4630', accent: '#e8e4da'}, pants: '#3a3428', shoes: '#2a1a10', mustache: '#2a1e16', belly: true, watch: '#d8b040'}},
	dealer4: {h: 0.94, look: {skin: '#e8c4a4', eye: '#7a5a2a', hair: {style: 'flattop', color: '#8a3a1e'}, hat: {type: 'cap', color: '#4a4a52', accent: '#2a2a30'}, top: {kind: 'jacket', base: '#3a4a3a', accent: '#d8d0b8'}, pants: '#3a3a30', shoes: '#2a1a10', stubble: {color: '#8a3a1e', mode: '3d'}}},
	dealer5: {h: 1.0, look: {skin: '#d4a684', eye: '#3a6a8a', hair: {style: 'curls', color: '#2a1e16'}, top: {kind: 'suit', base: '#3a3046', accent: '#f2efe6', trim: '#c8a23a'}, pants: '#3a3046', shoes: '#1a1210', glasses: '#1a1a1a', stubble: {color: '#2a1e16', mode: 'paint'}}},
	dealer6: {h: 1.02, look: {skin: '#b88a68', eye: '#4a3a1e', hair: {style: 'short', color: '#1a1410'}, hat: {type: 'bowler', color: '#1a1a1e', accent: '#0a0a0c'}, top: {kind: 'jacket', base: '#6a5a46', accent: '#e8e0cc'}, pants: '#4a4030', shoes: '#1a1210', mustache3d: '#1a1410'}},
	painter: {h: 0.96, look: {skin: '#dcae8a', eye: '#5a6a3a', hair: {style: 'short', color: '#5a3a22'}, hat: {type: 'beanie', color: '#e8e4da', accent: '#c8c0b0'}, top: {kind: 'overalls', base: '#e8e4da', accent: '#d8d2c0'}, pants: '#d8d2c0', shoes: '#3a2a1a', stubble: {color: '#5a3a22', mode: 'paint'}}},
	waiter: {h: 0.98, look: {skin: '#e4bc98', eye: '#3a3a5a', hair: {style: 'flattop', color: '#2a2a2a'}, top: {kind: 'vest', base: '#141414', accent: '#f2efe6'}, pants: '#141414', shoes: '#0e0e0e', mustache: '#2a2a2a'}},
	gendarme: {h: 1.0, look: {skin: '#e0b896', eye: '#2a4a7a', hair: {style: 'short', color: '#4a3a28'}, hat: {type: 'kepi', color: '#1e2a4a', accent: '#c8a23a'}, top: {kind: 'jacket', base: '#1e2a4a', accent: '#c8a23a'}, pants: '#8a2a2a', shoes: '#0e0e0e', mustache3d: '#4a3a28', earrings: '#c8a23a'}},
	gendarme2: {h: 0.95, look: {skin: '#c8966e', eye: '#3a2a1a', hair: {style: 'short', color: '#1a1410'}, hat: {type: 'kepi', color: '#1e2a4a', accent: '#c8a23a'}, top: {kind: 'jacket', base: '#1e2a4a', accent: '#c8a23a'}, pants: '#8a2a2a', shoes: '#0e0e0e', stubble: {color: '#1a1410', mode: '3d'}}},
	// Capone: big, heavy, light fedora, blue pinstripe-ish suit, the famous scars on the left cheek
	capone: {h: 1.08, look: {skin: '#c8966c', eye: '#3a2a1e', brow: '#1a1410', hair: {style: 'short', color: '#1a1410'}, hat: {type: 'fedora', color: '#d8d2c4', accent: '#1a1a1a'}, top: {kind: 'suit', base: '#3a4a6a', accent: '#f2efe6', trim: '#c8a23a'}, pants: '#3a4a6a', shoes: '#e8e4da', shoeAccent: '#3a2a1a', scar: 'L', belly: true, watch: '#d8b040'}},
	guard: {h: 1.1, look: {skin: '#d8ac88', eye: '#5a4a32', hair: {style: 'flattop', color: '#3a2a1e'}, hat: {type: 'fedora', color: '#2a2a2a', accent: '#0e0e0e'}, top: {kind: 'suit', base: '#1e1e22', accent: '#e8e4da', trim: '#1e1e22'}, pants: '#1e1e22', shoes: '#0e0e0e', stubble: {color: '#3a2a1e', mode: '3d'}}},
	agent1: {h: 1.02, look: {skin: '#e4bc98', eye: '#3a5a7a', hair: {style: 'short', color: '#6a4a2a'}, hat: {type: 'fedora', color: '#5a5a5e', accent: '#1e1e1e'}, top: {kind: 'suit', base: '#5a5e66', accent: '#f2efe6', trim: '#2a3a5a'}, pants: '#5a5e66', shoes: '#141414', glasses: '#2a2a2a'}},
	agent2: {h: 0.97, look: {skin: '#a87a58', eye: '#2a1a10', hair: {style: 'short', color: '#1a1410'}, hat: {type: 'fedora', color: '#3a3430', accent: '#141414'}, top: {kind: 'suit', base: '#3a3a40', accent: '#f2efe6', trim: '#7a2a2a'}, pants: '#3a3a40', shoes: '#141414', mustache3d: '#1a1410'}},
	conductor: {h: 0.92, look: {skin: '#ecc8a8', eye: '#6a7a3a', hair: {style: 'short', color: '#b8b4a8'}, hat: {type: 'pilot', color: '#1a2a3a', accent: '#c8a23a'}, top: {kind: 'jacket', base: '#1a2a3a', accent: '#c8a23a'}, pants: '#1a2a3a', shoes: '#0e0e0e', beard3d: '#b8b4a8'}},
	// Lustig in 1947: grey prison denim, grey hair
	oldLustig: {h: 1.0, look: {skin: '#d0aa88', eye: '#5a7a9a', brow: '#8a8680', hair: {style: 'short', color: '#8a8680'}, top: {kind: 'jacket', base: '#5a6a7a', accent: '#c8ccd0'}, pants: '#4a5a6a', shoes: '#2a2a2a', mustache: '#8a8680', scar: 'L', stubble: {color: '#8a8680', mode: 'paint'}}},
};
