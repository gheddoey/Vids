import React, {useMemo} from 'react';
import * as THREE from 'three';
import {BlockText} from '../BlockText';

// Low-poly classroom / rhetoric props built from primitives, flat shaded so they
// read as chunky toy objects floating around the lesson cards.

type V3 = [number, number, number];
const M: React.FC<{c: string; e?: number; r?: number; m?: number; o?: number}> = ({c, e = 0, r = 0.45, m = 0, o = 1}) => (
	<meshStandardMaterial color={c} roughness={r} metalness={m} flatShading emissive={e ? c : '#000000'} emissiveIntensity={e} transparent={o < 1} opacity={o} />
);

export const Pencil: React.FC = () => (
	<group rotation={[0, 0, 0]}>
		<mesh>
			<cylinderGeometry args={[0.22, 0.22, 2.6, 6]} />
			<M c="#ffc531" />
		</mesh>
		<mesh position={[0, 1.55, 0]}>
			<coneGeometry args={[0.22, 0.5, 6]} />
			<M c="#f2c79a" />
		</mesh>
		<mesh position={[0, 1.75, 0]}>
			<coneGeometry args={[0.08, 0.16, 6]} />
			<M c="#333" />
		</mesh>
		<mesh position={[0, -1.4, 0]}>
			<cylinderGeometry args={[0.23, 0.23, 0.2, 6]} />
			<M c="#c9ccd2" m={0.6} />
		</mesh>
		<mesh position={[0, -1.68, 0]}>
			<cylinderGeometry args={[0.22, 0.22, 0.38, 6]} />
			<M c="#ff8fa3" />
		</mesh>
	</group>
);

export const Book: React.FC<{c?: string}> = ({c = '#e2483d'}) => (
	<group>
		<mesh>
			<boxGeometry args={[1.6, 0.36, 2.1]} />
			<M c={c} />
		</mesh>
		<mesh position={[0.06, 0, 0]}>
			<boxGeometry args={[1.5, 0.28, 2.0]} />
			<M c="#fbf6e8" />
		</mesh>
		<mesh position={[-0.78, 0, 0]}>
			<boxGeometry args={[0.08, 0.37, 2.11]} />
			<M c={c} />
		</mesh>
	</group>
);

export const Books: React.FC = () => (
	<group>
		<group position={[0, 0, 0]}>
			<Book c="#2f7de1" />
		</group>
		<group position={[0.1, 0.38, 0]} rotation={[0, 0.25, 0]}>
			<Book c="#e2483d" />
		</group>
		<group position={[-0.05, 0.76, 0]} rotation={[0, -0.2, 0]}>
			<Book c="#2fb36d" />
		</group>
	</group>
);

export const Bulb: React.FC = () => (
	<group>
		<mesh position={[0, 0.5, 0]}>
			<icosahedronGeometry args={[0.8, 1]} />
			<M c="#ffe066" e={0.55} />
		</mesh>
		<mesh position={[0, -0.45, 0]}>
			<cylinderGeometry args={[0.38, 0.32, 0.6, 8]} />
			<M c="#9aa3ad" m={0.5} />
		</mesh>
		<mesh position={[0, -0.82, 0]}>
			<cylinderGeometry args={[0.18, 0.1, 0.18, 8]} />
			<M c="#444" />
		</mesh>
	</group>
);

export const LetterBlock: React.FC<{ch: string; c?: string}> = ({ch, c = '#4fc3ff'}) => (
	<group>
		<mesh>
			<boxGeometry args={[1.4, 1.4, 1.4]} />
			<M c={c} />
		</mesh>
		<BlockText text={ch} size={0.8} depth={0.2} color="#ffffff" side="#dddddd" position={[0, 0, 0.75]} />
	</group>
);

export const Bubble: React.FC<{c?: string}> = ({c = '#ffffff'}) => (
	<group>
		<mesh>
			<boxGeometry args={[2.2, 1.4, 0.4]} />
			<M c={c} />
		</mesh>
		<mesh position={[-0.6, -0.85, 0]} rotation={[0, 0, Math.PI * 0.85]}>
			<coneGeometry args={[0.28, 0.6, 3]} />
			<M c={c} />
		</mesh>
		{[-0.55, 0, 0.55].map((x) => (
			<mesh key={x} position={[x, 0, 0.22]}>
				<icosahedronGeometry args={[0.16, 0]} />
				<M c="#555" />
			</mesh>
		))}
	</group>
);

export const Phone: React.FC = () => (
	<group>
		<mesh>
			<boxGeometry args={[1.3, 2.4, 0.18]} />
			<M c="#22252b" />
		</mesh>
		<mesh position={[0, 0.05, 0.1]}>
			<boxGeometry args={[1.12, 2.0, 0.02]} />
			<M c="#5ab8ff" e={0.5} />
		</mesh>
		{[0.55, 0.15, -0.25].map((y) => (
			<mesh key={y} position={[0, y, 0.12]}>
				<boxGeometry args={[0.8, 0.22, 0.02]} />
				<M c="#ffffff" e={0.3} />
			</mesh>
		))}
	</group>
);

export const Magnifier: React.FC = () => (
	<group>
		<mesh>
			<torusGeometry args={[0.8, 0.14, 6, 18]} />
			<M c="#2d3440" m={0.3} />
		</mesh>
		<mesh>
			<cylinderGeometry args={[0.72, 0.72, 0.05, 18]} />
			<M c="#bfe6ff" o={0.45} />
		</mesh>
		<mesh position={[0.95, -0.95, 0]} rotation={[0, 0, Math.PI / 4]}>
			<cylinderGeometry args={[0.13, 0.13, 1.2, 6]} />
			<M c="#7a4a2a" />
		</mesh>
	</group>
);

export const Check: React.FC<{c?: string}> = ({c = '#33d17a'}) => (
	<group>
		<mesh position={[-0.35, -0.1, 0]} rotation={[0, 0, Math.PI / 4]}>
			<boxGeometry args={[0.3, 0.9, 0.3]} />
			<M c={c} />
		</mesh>
		<mesh position={[0.25, 0.25, 0]} rotation={[0, 0, -Math.PI / 5]}>
			<boxGeometry args={[0.3, 1.6, 0.3]} />
			<M c={c} />
		</mesh>
	</group>
);

export const Cross: React.FC<{c?: string}> = ({c = '#ff4d5e'}) => (
	<group>
		<mesh rotation={[0, 0, Math.PI / 4]}>
			<boxGeometry args={[0.32, 1.6, 0.32]} />
			<M c={c} />
		</mesh>
		<mesh rotation={[0, 0, -Math.PI / 4]}>
			<boxGeometry args={[0.32, 1.6, 0.32]} />
			<M c={c} />
		</mesh>
	</group>
);

export const Glyph: React.FC<{ch: string; c?: string; size?: number}> = ({ch, c = '#ffffff', size = 1.6}) => (
	<BlockText text={ch} size={size} depth={0.4} color={c} />
);

export const Gavel: React.FC = () => (
	<group rotation={[0, 0, 0.5]}>
		<mesh rotation={[0, 0, Math.PI / 2]}>
			<cylinderGeometry args={[0.38, 0.38, 1.4, 8]} />
			<M c="#8a5330" />
		</mesh>
		<mesh position={[0, -1.0, 0]}>
			<cylinderGeometry args={[0.11, 0.11, 1.8, 6]} />
			<M c="#a0663c" />
		</mesh>
	</group>
);

export const Scale: React.FC<{tilt?: number}> = ({tilt = 0}) => (
	<group>
		<mesh position={[0, -1.6, 0]}>
			<cylinderGeometry args={[0.7, 0.9, 0.25, 8]} />
			<M c="#c9a23a" m={0.5} />
		</mesh>
		<mesh>
			<cylinderGeometry args={[0.1, 0.1, 3.2, 6]} />
			<M c="#c9a23a" m={0.5} />
		</mesh>
		<group position={[0, 1.4, 0]} rotation={[0, 0, tilt]}>
			<mesh>
				<boxGeometry args={[3.2, 0.14, 0.14]} />
				<M c="#c9a23a" m={0.5} />
			</mesh>
			{[-1.5, 1.5].map((x) => (
				<group key={x} position={[x, 0, 0]} rotation={[0, 0, -tilt]}>
					<mesh position={[0, -0.6, 0]}>
						<cylinderGeometry args={[0.02, 0.02, 1.2, 4]} />
						<M c="#7a6a3a" />
					</mesh>
					<mesh position={[0, -1.2, 0]}>
						<cylinderGeometry args={[0.6, 0.4, 0.14, 10]} />
						<M c="#e0b94a" m={0.5} />
					</mesh>
				</group>
			))}
		</group>
	</group>
);

export const Column: React.FC<{h?: number; c?: string}> = ({h = 3.2, c = '#efe6d2'}) => (
	<group>
		<mesh position={[0, -h / 2 - 0.15, 0]}>
			<boxGeometry args={[1.5, 0.3, 1.5]} />
			<M c={c} />
		</mesh>
		<mesh>
			<cylinderGeometry args={[0.5, 0.56, h, 12]} />
			<M c={c} />
		</mesh>
		<mesh position={[0, h / 2 + 0.1, 0]}>
			<cylinderGeometry args={[0.72, 0.52, 0.2, 12]} />
			<M c={c} />
		</mesh>
		<mesh position={[0, h / 2 + 0.3, 0]}>
			<boxGeometry args={[1.6, 0.25, 1.6]} />
			<M c={c} />
		</mesh>
	</group>
);

const heartShape = (() => {
	const s = new THREE.Shape();
	s.moveTo(0, -0.9);
	s.bezierCurveTo(-0.2, -0.7, -1.1, -0.2, -1.1, 0.35);
	s.bezierCurveTo(-1.1, 0.85, -0.6, 1.05, -0.3, 1.0);
	s.bezierCurveTo(-0.1, 0.95, 0, 0.8, 0, 0.65);
	s.bezierCurveTo(0, 0.8, 0.1, 0.95, 0.3, 1.0);
	s.bezierCurveTo(0.6, 1.05, 1.1, 0.85, 1.1, 0.35);
	s.bezierCurveTo(1.1, -0.2, 0.2, -0.7, 0, -0.9);
	return s;
})();

export const Heart: React.FC<{c?: string}> = ({c = '#ff4d6d'}) => {
	const geo = useMemo(() => {
		const g = new THREE.ExtrudeGeometry(heartShape, {depth: 0.4, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 1, curveSegments: 6});
		g.center();
		return g;
	}, []);
	return (
		<mesh geometry={geo}>
			<M c={c} e={0.15} />
		</mesh>
	);
};

export const Bars: React.FC = () => (
	<group>
		{[0.8, 1.5, 2.3].map((h, i) => (
			<mesh key={i} position={[(i - 1) * 0.75, h / 2 - 1, 0]}>
				<boxGeometry args={[0.55, h, 0.55]} />
				<M c={['#4fc3ff', '#41e0a8', '#ffcc33'][i]} />
			</mesh>
		))}
		<mesh position={[0, -1.05, 0]}>
			<boxGeometry args={[2.6, 0.1, 0.8]} />
			<M c="#dddddd" />
		</mesh>
	</group>
);

export const Medal: React.FC = () => (
	<group>
		<mesh position={[-0.3, 1.0, -0.05]} rotation={[0, 0, 0.35]}>
			<boxGeometry args={[0.35, 1.3, 0.05]} />
			<M c="#2f7de1" />
		</mesh>
		<mesh position={[0.3, 1.0, -0.05]} rotation={[0, 0, -0.35]}>
			<boxGeometry args={[0.35, 1.3, 0.05]} />
			<M c="#e2483d" />
		</mesh>
		<mesh rotation={[Math.PI / 2, 0, 0]}>
			<cylinderGeometry args={[0.7, 0.7, 0.18, 14]} />
			<M c="#ffc531" m={0.6} r={0.3} />
		</mesh>
		<BlockText text="1" size={0.6} depth={0.1} color="#fff1b0" position={[0, 0, 0.12]} />
	</group>
);

export const Megaphone: React.FC = () => (
	<group rotation={[0, 0, -Math.PI / 2]}>
		<mesh>
			<cylinderGeometry args={[0.9, 0.3, 1.8, 10, 1, true]} />
			<meshStandardMaterial color="#ff4d5e" flatShading side={THREE.DoubleSide} roughness={0.45} />
		</mesh>
		<mesh position={[0, -1.05, 0]}>
			<cylinderGeometry args={[0.32, 0.32, 0.35, 10]} />
			<M c="#eeeeee" />
		</mesh>
		<mesh position={[0.45, -0.7, 0]} rotation={[0, 0, 0]}>
			<boxGeometry args={[0.25, 0.7, 0.25]} />
			<M c="#333" />
		</mesh>
	</group>
);

export const Eye: React.FC = () => (
	<group>
		<mesh scale={[1.3, 0.85, 0.5]}>
			<icosahedronGeometry args={[1, 2]} />
			<M c="#ffffff" />
		</mesh>
		<mesh position={[0, 0, 0.42]}>
			<cylinderGeometry args={[0.45, 0.45, 0.1, 14]} />
			<M c="#d93a4a" />
		</mesh>
		<mesh position={[0, 0, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
			<cylinderGeometry args={[0.45, 0.45, 0.1, 14]} />
			<M c="#d93a4a" />
		</mesh>
		<mesh position={[0, 0, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
			<cylinderGeometry args={[0.2, 0.2, 0.1, 10]} />
			<M c="#111" />
		</mesh>
	</group>
);

export const Warning: React.FC = () => {
	const geo = useMemo(() => {
		const s = new THREE.Shape();
		s.moveTo(0, 1.1);
		s.lineTo(1.25, -0.9);
		s.lineTo(-1.25, -0.9);
		s.closePath();
		const g = new THREE.ExtrudeGeometry(s, {depth: 0.3, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 1});
		g.translate(0, 0, -0.15);
		return g;
	}, []);
	return (
		<group>
			<mesh geometry={geo}>
				<M c="#ffc531" />
			</mesh>
			<BlockText text="!" size={1.0} depth={0.15} color="#222222" position={[0, -0.15, 0.25]} />
		</group>
	);
};

export const Milk: React.FC = () => (
	<group>
		<mesh>
			<boxGeometry args={[1.2, 1.9, 1.2]} />
			<M c="#f4f7fb" />
		</mesh>
		<mesh position={[0, 0.25, 0.61]}>
			<boxGeometry args={[1.2, 0.9, 0.02]} />
			<M c="#4fa3e0" />
		</mesh>
		<mesh position={[0, 1.2, 0]} rotation={[0, Math.PI / 4, 0]}>
			<coneGeometry args={[0.86, 0.6, 4]} />
			<M c="#e8eef5" />
		</mesh>
	</group>
);

export type PropKind =
	| 'pencil' | 'books' | 'book' | 'bulb' | 'bubble' | 'phone' | 'magnifier' | 'check' | 'cross' | 'gavel'
	| 'scale' | 'column' | 'heart' | 'bars' | 'medal' | 'megaphone' | 'eye' | 'warning' | 'milk' | string;

export const PropOf: React.FC<{k: PropKind; c?: string}> = ({k, c}) => {
	switch (k) {
		case 'pencil': return <Pencil />;
		case 'books': return <Books />;
		case 'book': return <Book c={c} />;
		case 'bulb': return <Bulb />;
		case 'bubble': return <Bubble c={c} />;
		case 'phone': return <Phone />;
		case 'magnifier': return <Magnifier />;
		case 'check': return <Check />;
		case 'cross': return <Cross />;
		case 'gavel': return <Gavel />;
		case 'scale': return <Scale tilt={0.15} />;
		case 'column': return <Column />;
		case 'heart': return <Heart />;
		case 'bars': return <Bars />;
		case 'medal': return <Medal />;
		case 'megaphone': return <Megaphone />;
		case 'eye': return <Eye />;
		case 'warning': return <Warning />;
		case 'milk': return <Milk />;
		default:
			if (k.startsWith('L:')) return <LetterBlock ch={k.slice(2)} c={c} />;
			return <Glyph ch={k.replace(/^G:/, '')} c={c} />;
	}
};

export type Placed = {k: PropKind; p: V3; s?: number; c?: string; r?: V3};
