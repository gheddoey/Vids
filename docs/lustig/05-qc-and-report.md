# Victor Lustig — QC + production report

## Deliverable
- Composition `Lustig` (`src/lustig/Lustig.tsx`), 1080×1920, 30 fps, 73.9 s (VO 73.27 s + 0.6 s tail).
- Render `out/lustig_raw.mp4` → `tools/fix_frames.py` (4 passes, 782 → 8 flagged) → `out/lustig.mp4`;
  phone copy `out/Lustig_phone.mp4` (crf 28, 40 MB).
- Suggested title: **The Man Who Sold the Eiffel Tower** (experiment #2: premise-first title, see `docs/EXPERIMENTS.md`).

## 12-point final check
| # | Check | Result |
|---|---|---|
| 1 | Strongest visual in frame 1 (lit tower, SOLD tag drops by 0.5 s) | pass |
| 2 | Subject clear in 3 s ("1925, a man sold the Eiffel Tower") | pass |
| 3 | Dead air removed (0.2 s gaps; dramatic holds only on L2/L16/L19/L29) | pass |
| 4 | Motivated cuts, varied shot length (30 shots, 1–5 s) | pass |
| 5 | Real camera moves, no digital zooms | pass |
| 6 | Layered SFX + bed under VO, silence before the reveal | pass |
| 7 | Captions one word, gold on Victor / Lustig / Capone / salesman | pass |
| 8 | B-roll shows more than VO (forged letterhead, rust, bribe envelope, cash train, press) | pass |
| 9 | New pose per sentence, six rules, slice-open girder + 3D label | pass |
| 10 | No flat graphics (SOLD tag, certificate, newspaper, signs are 3D) | pass |
| 11 | Payoff ending (death certificate: "apprentice salesman") | pass |
| 12 | Glitched frames: 8 still flagged after pass 4, checked by eye. All are dips to black or the dark cell shot (false positives) | pass |

## Retention map vs result
- 0–3 s hook, 3–7 s "he did it again" open loop, 7–23 s setup (Paris, rust, forgery), 23–45 s con + Poisson,
  45–58 s second sale fails / America, 58–70 s Capone + counterfeiting fall, 70–74 s certificate payoff.
- Risk points: 23–33 s (meeting + pitch: many talking shots), and 58–62 s (Borrow: Lustig's back in the foreground).

## Known weak spots (next pass if asked)
- In Raid, the press partly hides Lustig.
- The Bribe insert is plain (envelope on felt).
- In the Hook, the characters are small (the tower and the tag carry the frame).

## Facts to flag
- The Capone $5,000 anecdote is legend-grade (from Lustig's own retelling); the number of dealers is "six" in most accounts.
