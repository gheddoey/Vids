# Victor Lustig — storyboard, retention map, sound (stages 4–7)

VO: ElevenLabs "Mike", 82.5 s raw → 73.3 s after dead-air removal (`public/vo/lustig.wav`, `src/lustig/timing.json`).
Composition `Lustig` (`src/lustig/Lustig.tsx`), 30 shots, 10 sets (`src/lustig/sets.tsx`), kit (`src/lustig/kit.tsx`).

## Cast (`src/lustig/cast.ts`)
| Person | Height | Unique features |
|---|---|---|
| Victor Lustig | 1.04 | homburg, slick black hair, pencil mustache (painted), **left-cheek scar** (real), charcoal suit, burgundy tie, gold watch |
| André Poisson | 0.84 | short, round (belly), new brown bowler, light suit, gold round glasses, bushy 3D mustache, blush |
| Mme Poisson | 0.90 | dark bun, burgundy cardigan, pearl earrings |
| 5 other dealers | 0.94–1.08 | fedora+3D beard / bald+mustache+belly / cap+3D stubble / curls+glasses / bowler+3D mustache |
| Al Capone | 1.08 | white fedora, blue suit, belly, left-cheek scars, two-tone shoes |
| Gendarmes ×2 | 0.95–1.0 | kepi, navy tunic, red trousers |
| Secret Service ×2, bodyguard, painter, waiter, conductor, old Lustig (grey, prison denim) | | |

## Retention map
| Time | Section | Purpose | What keeps them |
|---|---|---|---|
| 0–6 s | Hook | Impossible premise + 2 open loops (how? again?) | Tower + giant 3D SOLD tag in frame 1; 2nd tag on "again" |
| 6–13 | Setup | Place, motive, name | Rust close-up w/ painter; newspaper drops to reveal Lustig on his name |
| 13–23 | The con | Craft → stakes | Stamp thunk, envelopes fan, salon, blueprint, **slice-open "IRON"** |
| 23–35 | Mark + conflict | A person to care about; wife = threat | Push-in on Poisson; wife "smells a rat"; Lustig's confession |
| 35–41 | Turn | The clever payoff (psychology) | Music cuts out; one piano note on "Nobody fakes a bribe" |
| 41–49 | Escape + loop 2 | Pays off "again" | Train at night; Poisson alone under the tower; same handshake again |
| 49–64 | Escalation | Bigger stakes (Capone) | Police burst out; ship + statue; Capone gag (the con of the con) |
| 64–73 | Fall + payoff | Consequence → ironic last word | Cell slam, Alcatraz, old man; "APPRENTICE SALESMAN" types out in 3D |

## Shot list (30)
1 Hook handshake, SOLD drops on "sold" · 2 reverse handshake, SOLD on "again" (whip) · 3 Paris crane (dip) ·
4 rusting girder + painter · 5 café, paper drops on "Victor" · 6 forging desk, stamp on "letterhead", envelopes on
"invites" (whip) · 7 salon wide, Lustig enters (fade) · 8 pitch, blueprint unrolls on "selling" · 9 **slice-open leg,
IRON / 7,300 TONNES** (zoom) · 10 Lustig's eyes scan · 11 push to Poisson, collar tug on "desperate" · 12 wife at
night (dip) · 13 confession two-shot (fade) · 14 finger rub · 15 Poisson melts into a grin on "sells" · 16 envelope
insert · 17 francs + bribe pushed over · 18 night train (whip) · 19 Poisson alone under the lit tower (dip) ·
20 handshake again (whip) · 21 gendarmes burst out on "calls" · 22 liner deck, statue in fog (whip) · 23 Capone slides
$50,000 (dip) · 24 the same stacks slid back · 25 Capone grins, peels off $5,000 · 26 raid on "catches" (whip) ·
27 cell door slams on "years" · 28 Alcatraz in fog (dip) · 29 old Lustig (fade) · 30 death certificate (dip).

## Sound
Bed `bed_lustig` (synth): plucked walking bass + brushed swing + muted stabs, musette accordion colour for Paris,
silence for the bribe line, tense pulse police→raid, drone at Alcatraz, silence before the last line, low tone end.
Spot FX synced to picture: street ambience, stamp+thud on each SOLD, wind, creak, paper, flip, salon murmur, clang +
ding on the slice, clock ticks, sting on "smells", slide + piano on the bribe, riffle (cash), steam + whistle,
crickets, slam + steps (police), ship horn + gulls, slide ×2 (Capone), press clatter, slam + hit (raid), clang
(cell), gulls + wind (Alcatraz), typewriter + bell + low tone (certificate).
New SFX in `tools/make_sfx.py`: steam, shiphorn, press, riffle, street, bed_lustig.
