# Baker Street robbery — QC + production report

- Composition `BakerSt3D` (`src/bakerst3d/BakerSt3D.tsx`), 1080×1920, 30 fps, 65.4 s (VO 64.68 s).
- Style: **toon-3D** — real 3D sets (Three.js) in our flat inked look (3-tone cel shading, ink outlines via inverted
  hulls, SVG-painted textures) + **paper cut-out characters** (the illustrated `real/Person` rig rendered every frame
  onto a card in the scene, lit by the scene lights, casting real shadows). Kit: `src/toon3d/kit.tsx`.
- Sets: Robert's flat + street (`flat.tsx`), Baker Street block with a cutaway (shaft, tunnel, corridor, vault —
  `block.tsx`), rooftop and police station (`places.tsx`). 22 shots, 10 characters.
- Render at concurrency 1 (≈30 min); fix_frames found 0 bad frames. Phone copy `out/BakerSt_phone.mp4`.
- Script follows vidIQ research #2 rules (premise line 1, one hero object = the radio, near-miss, twist ending).
- Title idea: "He Heard a Bank Robbery on His Radio. Live."

## Facts to flag
- Police visiting the vault and leaving, and the Sherlock Holmes wall message: widely reported, not from an official record.
- Loot estimates vary (£1.25M – £8M); script says "millions".

## Known weak spots
- The crane into the cutaway passes through the ground slab for ~3 frames (dark).
- Morning street: the police car is mostly off-frame.
