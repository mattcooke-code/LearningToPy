ProgressGauge.jsx

1. High-Level Overview
*ProgressGauge* renders a semi-circular (270° arc, gap at 6 o'clock) progress gauge as a single inline SVG. It has *no state, no effects, no context* — it's a pure function of progress and size. The visual is:

/**A light-gray background track (270° arc).

A colored progress track painted with a 5-stop linear gradient (green → yellow → red as you go around).

A black needle that rotates to indicate the current percentage.

Center text showing {progress}% and the word "Complete".

"0%" and "100%" scale labels at the arc's endpoints.

A title heading ("Progress Status") above the gauge.

It's used by Dashboard.jsx (the "Your Python Progress" card) with progress={progressData.courseProgressPercentage} and size={280}. It has no other consumers currently.*/


2. Props - `{ progress = 0, size = 200 }`

- `progress` — number, 0–100. Passed straight to the needle rotation formula and the center `{safeProgress}%` text. Used for both the needle rotation and the center text. 

- `size` — number (px). Applied as `width`/`height` on the wrapping `<div>`. The SVG itself uses `viewBox="0 0 200 200"` with `w-full h-full`, so it scales to `size`. Passing a non-number or omitting it falls back to 200.

No `className` prop. Styling is fixed (light-gray card, dark rounded-2xl container). If a consumer wanted to remove the card wrapper or change the background, they can't without editing the component. 


3. Geometry 
The comments in the source already document this well, but the notes should capture the invariants because they're load-bearing:

- *Radius = 80* (fixed, in SVG units; `viewBox` is 200×200 so the center is at `(100, 100)`).

- *Circumference* = 2π·80 ≈ 502.65 units.

- *Arc length* = *75%* of circumference ≈ 376.99 units — this is the 270° arc. The remaining 25% (≈125.66 units) is the gap at the bottom.

- `strokeDasharray = ${arcLength} ${circumference - arcLength}` — draws 75% of the circle as a dash, leaves 25% empty. Applied to both the background track and the colored track.

- `strokeDashoffset = circumference * 0.125` — shifts the dash by 12.5% of the circumference so the gap centers at 6 o'clock. Combined with the SVG-level `transform: rotate(180deg)`, this places the arc opening at the bottom.

- *Needle rotation* = `135 - (progress × 270) / 100` degrees. At `progress=0`, rotation = 135° (needle points down-left). At `progress=100`, rotation = −135° (needle points down-right). The needle is drawn from `(100, 100)` to `(100, 30)` — i.e., pointing up at rotation 0 — so the rotation swings it from the 0% end to the 100% end through the top of the arc.

The whole SVG is rotated 180° at the `<svg>` level (`style={{ transform: "rotate(180deg)" }}`), and then a `<g transform="rotate(-180 100 100)">` counter-rotates the inner group so text and needle render upright. This is a two-rotation trick to place the gap at 6 o'clock while keeping the content readable. It works, but it's the kind of thing that's easy to break on a refactor — a reader who "simplifies" by removing the outer rotation will flip the whole gauge. Notes should call this out explicitly.

4. Gradient (the color scheme)
Five stops on a `linearGradient` with `x1="100%" y1="0%" x2="0%" y2="0%"` (horizontal, right-to-left):

| Offset	| Color 				| Meaning					|
| 0%		| `#22c55e` (green)		| 100% side (high progress) |
| 20%		| `#22c55e` (green)		| Hold green				|
| 30%		| `#FFD700` (yellow)	| Transition to yellow		|
| 70%		| `#FFD700` (yellow)	| Hold yellow longer		|
| 80%		| `#ef4444` (red)		| Transition to red 		|
| 100%		| `#ef4444` (red)		| 0% side (low progress)	|

Because `x1="100%" x2="0%"`, offset 0% is at the right of the gradient box and 100% is at the left. The SVG is rotated 180°, so visually: green appears at the 0% end of the arc and red at the 100% end — i.e., a user with high progress sees the needle near the green (good), and a user with low progress sees it near red (bad). This is deliberate and correct, but the double-reversal (gradient direction + SVG rotation) makes it non-obvious; a reader could easily "fix" the gradient direction and invert the meaning.

Important note for the notes: the gradient is a static full-arc gradient. The needle moves over it, but the gradient itself doesn't change with progress. So the visual semantics are "needle position on a fixed scale" (like a speedometer), not "colored bar that fills up." That's a design choice worth stating so no one tries to make the gradient track progress.

5. Animation
Two CSS transitions:

- Needle: `style={{ transition: "transform 0.5s ease-out" }}` — the needle's `transform: rotate(...)` animates over 0.5s when `progress` changes.

/**- Progress track: The progress track draws the whole gradient arc regardless of `progress` — so at `progress=0`, the gauge still shows the full red→yellow→green gradient; only the needle points to 0. That's the "speedometer" model, and it's consistent with the gradient being a static scale. Good — just note it, because someone might expect the track to fill.

6. Accessibility
- The `<svg>` has `role="img"` and `aria-label={Course progress: ${safeProgress}%}`, so screen readers announce the gauge as a single labelled image rather than reading every text node and the needle.

- Center text uses `{safeProgress}%` and *"Complete"* — consistent with the needle.

- The inner `<g>` is not `aria-hidden`, so some screen readers may still read the "0%" / "100%" scale labels and the needle as part of the accessible name. Adding `aria-hidden="true"` to the inner `<g>` would tighten this further, but `role="img"` already collapses the primary reading.

- Contrast: text colors (`#3776ab`, `#1f2937`) on the light-gray card/track meet WCAG AA for normal text. The 12px scale labels (`#ef4444` red, `#22c55e` green) are borderline for contrast — not urgent.

/**7. Known Limitations — prune the resolved ones
Before: listed six limitations, four of which are now resolved.

After: keep only the structural quirk and the gradient/geometry caveats (which are notes for future maintainers, not bugs). Replace with:

- Card chrome is owned by the component — renders a card inside the consumer's card, with two headings ("Your Python Progress" + "Progress Status"). Structural quirk, not a bug; splitting it is a future redesign task.

- Gradient direction is doubly reversed (gradient `x1="100%" x2="0%"` + SVG `rotate(180deg)`) — visually correct (green at 0%, red at 100%) but easy to "fix" incorrectly on a refactor and invert the colours.

- Two-rotation trick (SVG `rotate(180deg)` + inner `<g rotate(-180)>`) places the gap at 6 o'clock while keeping content upright — load-bearing, don't simplify without understanding.

- Progress track does not fill — it draws the full static gradient regardless of `progress`; only the needle moves. This is by design (speedometer model), not a bug, and no transition is needed because nothing on the track changes.

- Inner `<g>` is not `aria-hidden` — `role="img"` on the SVG collapses the primary announcement, but some screen readers may still read scale labels. Adding `aria-hidden="true"` to the inner `<g>` would tighten it further (optional).*/

8. One-Sentence Summary — needs a small edit
*ProgressGauge* is a stateless, context-free SVG gauge that renders a 270° arc with a static green→yellow→red gradient and an animated needle on a speedometer-style scale, displaying `{safeProgress}`% in the center with `role="img"` + `aria-label` for screen readers — with `safeProgress` clamped to 0–100 and used consistently for both the needle and the text.