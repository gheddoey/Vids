// Style test: illustrated-recap look in the 2.5D stage (street, bust, sign, name title, card, bubble).
import React from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {lerpCam, Stage3D, useSettle} from '../toon/Stage3D';
import {ease, Grade, onTwos} from '../toon/Toon';
import {AwDefs, Snow, Street, streetPolys} from '../antwerp/sets';
import {Bubble, NameCard, NameTitle, RActor, WoodSign} from './Graphics';
import {REST, Mouth} from './Person';
import {JAN, LEO} from './cast';

export const useRealFonts = () => {
	const [h] = React.useState(() => delayRender('fonts'));
	React.useEffect(() => {
		const list: [string, string, string?][] = [
			['Ultra', 'Ultra-Regular.ttf'],
			['Alegreya SC', 'AlegreyaSC-Regular.ttf', '400'],
			['Alegreya SC', 'AlegreyaSC-Bold.ttf', '700'],
			['Alegreya Sans', 'AlegreyaSans-Bold.ttf', '700'],
			['Oswald', 'Oswald.ttf', '200 700'],
			['Lilita One', 'LilitaOne-Regular.ttf'],
		];
		Promise.all(list.map(([n, file, w]) => new FontFace(n, `url(${staticFile('fonts/' + file)})`, w ? {weight: w} : {}).load())).then((fs) => {
			fs.forEach((x) => document.fonts.add(x));
			continueRender(h);
		});
	}, [h]);
};
export const talk = (f: number, on: boolean): Mouth => {
	if (!on) return 'closed';
	const k = Math.floor(onTwos(f) / 4) % 6;
	return (['talkA', 'talkB', 'closed', 'talkA', 'open', 'talkB'] as Mouth[])[k];
};

export const RealScene: React.FC = () => {
	useSettle(3);
	useRealFonts();
	const f = useCurrentFrame();
	const k = ease(f / 200, 'io');
	const cam = lerpCam({x: 120, y: -860, z: 760, yaw: -5, focus: 760, dof: 1.4}, {x: 40, y: -880, z: 600, yaw: 3, focus: 600, dof: 1.4}, k);
	const leo = {...REST, x: 0, turn: 0.3 - ease((f - 40) / 20) * 0.5, eyes: f > 150 ? ('half' as const) : ('open' as const), mouth: f > 150 ? ('smirk' as const) : talk(f, f > 20 && f < 110), brow: f > 150 ? 0.4 : 0, lookX: f > 140 ? 1 : 0, nod: Math.sin(f / 9) * (f < 110 ? 1 : 0), tilt: f > 150 ? 4 : 0, aR: 20, bR: 60, hR: 'relax' as const};
	return (
		<AbsoluteFill style={{background: '#000'}}>
			<AwDefs />
			<div style={{position: 'absolute', inset: 0, filter: 'blur(7px)'}}>
				<Stage3D cam={cam} bg="linear-gradient(#8ea2b6, #c9d3dc 60%, #dfe3e6)" ground={streetPolys()}>
					<Street f={f} van={0} />
					<RActor look={JAN} z={-260} f={f} p={{...REST, x: 520, turn: -0.4, mouth: talk(f, f > 150 && f < 190), eyes: 'open', aR: f > 150 ? 150 : 8, bR: f > 150 ? 30 : 8, hR: f > 150 ? 'open' : 'relax'}} />
				</Stage3D>
			</div>
			<Stage3D cam={cam} bg="transparent">
				<RActor look={LEO} z={0} f={f} p={leo} shadow={false} />
			</Stage3D>
			<Snow f={f} n={60} />
			<Grade warm={0.06} vig={0.5} />
			<WoodSign title="ANTWERP" sub="DIAMOND DISTRICT · 2003" t={f - 6} out={(f - 70) / 8} />
			<NameTitle name="LEONARDO NOTARBARTOLO" role="DIAMOND DEALER" x={540} y={250} t={f - 82} />
			<NameCard look={LEO} name="L. Notarbartolo" line1="DIAMONDS" line2="ANTWERP · TURIN" t={f - 110} y={1330} />
			<Bubble text={'Morning,\nMr. Notarbartolo!'} x={760} y={560} tx={860} ty={720} t={f - 150} w={520} />
		</AbsoluteFill>
	);
};
