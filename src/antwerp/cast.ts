import {Look} from '../toon/Toon';

export const LEO: Look = {
	suit: '#7a7e86', suitDark: '#5a5e66', shirt: '#a8c4e0', tie: {kind: 'long', color: '#7a2030'}, pants: '#5a5e66', shoes: '#1a1a1a',
	belly: 0.45, width: 1.1, hair: {kind: 'sides', color: '#b8b4ac'}, brows: '#8a8680', glasses: '#1a1a1a', pupil: '#3a2a1a',
};
export const SPEEDY: Look = {
	suit: '#26262c', suitDark: '#121216', shirt: '#26262c', plain: true, pants: '#1e1e24', shoes: '#111', width: 0.85,
	hat: {kind: 'beanie', color: '#4a4a56'}, stubble: '#5a4a3a', gloves: '#1a1a1a', pupil: '#2a5a2a', brows: '#3a2a1a',
};
export const GENIUS: Look = {
	suit: '#202026', suitDark: '#101014', shirt: '#202026', plain: true, pants: '#1a1a1e', shoes: '#111', width: 0.95,
	hair: {kind: 'short', color: '#2a2a2a'}, glasses: '#c9a24a', headlamp: true, gloves: '#1a1a1a', pupil: '#1d3a5a',
};
export const MONSTER: Look = {
	suit: '#1c1c22', suitDark: '#0c0c10', shirt: '#1c1c22', plain: true, pants: '#16161a', shoes: '#111', width: 1.4, belly: 0.2,
	hair: {kind: 'none', color: '#222'}, brows: '#222', stubble: '#3a3a3a', gloves: '#1a1a1a', headlamp: true,
};
export const KEYS: Look = {
	suit: '#2a2a30', suitDark: '#16161a', shirt: '#2a2a30', plain: true, pants: '#1e1e24', shoes: '#111', width: 0.95,
	hat: {kind: 'flatcap', color: '#6a5a4a'}, mustache: {kind: 'walrus', color: '#e8e4dc'}, brows: '#e8e4dc', gloves: '#1a1a1a', pupil: '#5a3a1a',
};
export const JAN: Look = {
	suit: '#2a3a5a', suitDark: '#1a2640', shirt: '#dfe8f2', tie: {kind: 'long', color: '#1a2640'}, pants: '#1a2640', shoes: '#111',
	hat: {kind: 'peaked', color: '#2a3a5a'}, mustache: {kind: 'walrus', color: '#4a3020'}, brows: '#4a3020', badge: true, belly: 0.3, width: 1.05,
};
export const ELS: Look = {
	suit: '#2a3a5a', suitDark: '#1a2640', shirt: '#dfe8f2', tie: {kind: 'long', color: '#1a2640'}, pants: '#1a2640', shoes: '#111',
	hat: {kind: 'peaked', color: '#2a3a5a'}, hair: {kind: 'bob', color: '#c98a3a'}, badge: true, width: 0.9, blush: true, pupil: '#3a6a3a',
};
export const LOCAL: Look = {
	suit: '#4a5a3a', suitDark: '#34402a', shirt: '#d8cdb6', pants: '#5a4a3a', shoes: '#3a2a1a', coat: '#4a5a3a',
	hat: {kind: 'flatcap', color: '#5a4a3a'}, mustache: {kind: 'walrus', color: '#8a6a4a'}, stubble: '#8a6a4a', brows: '#6a4a2a', width: 1.05,
};
export const DETECTIVE: Look = {
	suit: '#c9b48a', suitDark: '#a8946a', shirt: '#fff', tie: {kind: 'long', color: '#2a3a5a'}, pants: '#4a4a50', shoes: '#2a1a14', coat: '#c9b48a',
	hair: {kind: 'short', color: '#3a2a1a'}, stubble: '#4a3a2a', width: 1.0, pupil: '#2a4a6a',
};
export const WARDEN: Look = {
	suit: '#5a6068', suitDark: '#3e444c', shirt: '#dfe3ea', tie: {kind: 'long', color: '#2a2d33'}, pants: '#3e444c', shoes: '#111',
	hat: {kind: 'peaked', color: '#4a5058'}, badge: true, mustache: {kind: 'pencil', color: '#2a2020'}, width: 1.05,
};
export const WALKERS: Look[] = [
	{suit: '#7a2a3a', suitDark: '#5a1a2a', shirt: '#f0e6d0', pants: '#2a2a30', shoes: '#111', hair: {kind: 'bob', color: '#2a1a1a'}, coat: '#7a2a3a', width: 0.9},
	{suit: '#3a4a6a', suitDark: '#2a3450', shirt: '#f0f0f0', tie: {kind: 'long', color: '#b8343c'}, pants: '#2a3450', shoes: '#111', hat: {kind: 'fedora', color: '#2a2a2a'}, width: 1.0},
	{suit: '#5a4a3a', suitDark: '#3a2e22', shirt: '#e8e0d0', pants: '#3a2e22', shoes: '#111', coat: '#8a7a5a', hair: {kind: 'short', color: '#8a6a3a'}, width: 1.0},
];
