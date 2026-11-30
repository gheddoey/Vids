# Antwerp Diamond Heist — QC + production report

## Deliverable
- Composition `Antwerp` (`src/antwerp/Antwerp.tsx`), 1080×1920, 30 fps, 73.4 s (VO 72.66 s + 0.7 s tail).
- First full video in the 2.5D toon style: `src/toon/Toon.tsx` rig + `src/toon/Stage3D.tsx` (CSS-3D cards + projected floors/walls).
- Render at `--concurrency=1` (parallel tabs drop 3D layers) ≈ 20 min → `tools/fix_frames.py` (10 flagged frames remain: dips to
  black and the cell-bar slam, checked by eye) → `out/antwerp.mp4`; phone copy `out/Antwerp_phone.mp4` (15 MB).
- Title (experiment #3, premise-first): **"The Heist of the Century Was Solved by a Sandwich"**.

## 12-point final check
| # | Check | Result |
|---|---|---|
| 1 | Strongest visual in frame 1 (torch-lit half-eaten sandwich, flies) | pass |
| 2 | Subject clear in 3 s ("heist of the century … sandwich") | pass |
| 3 | Dead air removed (0.2 s gaps; holds only before Gone / perfect crime / sandwich / never found / last line) | pass |
| 4 | Motivated cuts, 33 shots, 0.6–4 s | pass |
| 5 | Real camera moves (crane, dolly, orbit, rack-free push-ins), no digital zooms | pass |
| 6 | Layered SFX + heist bed, silence before "half a salami sandwich", sting | pass |
| 7 | Captions one word, gold on Leonardo / Notarbartolo / sandwich / lunch | pass |
| 8 | B-roll shows more than VO (cross-section, numbered security tags, REC POV, closet key, evidence board) | pass |
| 9 | New pose per sentence; slice-open (cross-section + vault door bolts) with 3D labels | pass |
| 10 | No flat graphics: signs, labels, price, board are designed objects in the scene | pass |
| 11 | Payoff + callback (lunch tray sandwich) | pass |
| 12 | Glitched/missing-layer frames | pass (concurrency 1) |

## Known weak spots
- Cell shots: Leo is small in frame (bars FG dominate).
- Car interior: seat backs read as brown blobs.
- Lobby: the CCTV wall is plain behind the guards.

## Facts to flag (see 02-research.md)
- Hairspray / aluminium plate / key-in-closet come mostly from Notarbartolo's own account (disputed).
- Value: "estimated" $100M (Guinness); he claims ~$20M.
