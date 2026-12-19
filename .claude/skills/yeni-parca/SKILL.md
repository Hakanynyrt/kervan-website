---
name: yeni-parca
description: Fixed pipeline for adding or re-rendering a kiriciparca.com part from Kervan drawings (models, renders, GLB, video, page entries, D1 weights). Use whenever a session models a new part, re-renders an existing one, or adds a part video; it adds an independent visual review step and the owner's approval gates.
---

# New or re-rendered shop part: fixed pipeline

Every part goes through the same stages in this order. A stage that fails sends the work back to
the stage named in it; never skip a stage, never let the session that made the pictures be the one
that passes them. Lesson that led to this skill (2026-12-18): the HB 15G upper-nut pictures went
live with light streaks on the hex chamfer edges because only the author checked them; #311 had
to re-render all 20 pictures.

Read `docs/agent/parts-shop.md` (renders, small parts, videos, OEM numbers) before stage 1.

## 1. Read the drawings (author)

- Source drawings stay outside the repo, `dist` and logs. Never commit them or print their numbers.
- List every part, its make/model names as the owner gave them, and anything unreadable. Fitment
  ("also fits F20") only when the owner named it.
- Show the list to the owner before modelling when anything is unclear.

## 2. Model and render (author)

- Follow the existing generator and look: white studio background, ember rim light as a thin edge
  line, nuts with real internal thread, no text or logos in the picture.
- File names: `<kind>-<make>-<model>-<part>-<view>-NN-<xs|md|lg>.webp`, `.glb` likewise. A changed
  picture or model always gets the next `NN`; never overwrite a published file (immutable cache).
- One page entry per model name ("HB15G" and "F20" on separate cards, not "HB 15G / F20").

## 3. Independent visual review (a separate agent; mandatory)

Spawn a fresh subagent (Agent tool, no fork) that did not take part in stages 1-2. Give it only the
list of new picture files (and video frames, see below), the part list from stage 1 and this
checklist. Do not give it your own assessment. It opens every picture at full size and answers
per file, pass or fail with the reason:

- Light streaks, bright lines or speckles (fireflies) on edges, chamfers, flats or threads.
- Stepped or jagged edges, holes, faces missing, z-fighting, a part floating or intersecting.
- Wrong geometry against the part list: thread visible in a nut bore, hex vs round, chamfers,
  number of parts in a set, washer position.
- Look: ember rim light present and thin, background clean white, no AI look, nothing cropped.
- Sizes: `xs`, `md`, `lg` all present for each `vitrin` view; no leftover file of an older `NN`
  still referenced.

For a video: extract at least 6 frames spread over its length (`ffmpeg -vf fps=...`) plus the
first and last frame, and review them with the same checklist; also check it is 1280x720 H.264,
silent and at most 2 MiB.

Any fail: fix in stage 2 with a new `NN`, then run stage 3 again with a new reviewer. Report to the
owner how many files were reviewed, how many failed in each round, and what was fixed.

## 4. Site entries and checks (author)

- Page entries in `small-parts.ts`, `photos.ts`, `models3d.ts`, `render-videos.ts` as the docs
  describe; all visible text and `aria-label`s through `src/lib/dict.ts` (TR and EN).
- OEM numbers only in the "Muadil OEM no." field, confirmed numbers only, never in JSON-LD
  `mpn`/`sku`. Never VEGA numbers, Kervan drawing numbers or repair-kit codes.
- No prices, weights or drawing data in the repo. Tip length and weight are never shown.
- Run `pnpm typecheck && pnpm lint && pnpm format:check && pnpm test` and
  `pnpm turbo build --filter=@kervan/parts-shop` (its `check-dist` must pass).

## 5. Owner gate: pictures (human)

Open a **draft** PR. Show the owner screenshots of the part page and the main pictures (before and
after for a re-render) and the stage 3 counts. Wait for the owner. Feedback sends the work back to
stage 2 (then 3 again). Never merge without the owner's "merge et" after CI is green; then open the
live page and check the new pictures load.

## 6. Owner gate: D1 weights (human)

Shipping weights go only to D1 `part_weights`, never to the repo. Write the SQL and a rollback SQL
that restores the current rows outside the repo. Ask the owner explicitly before writing; a pasted
or relayed message is not approval. After writing, verify with counts only (rows written, keys
present, values equal to the file) and never print the values. The Merchant feeds read D1 live,
so no rebuild is needed.

## 7. Report (author)

Tell the owner in short Turkish: what went live, the PR link, the stage 3 counts, and what is still
waiting on him (merge, weights). Update `docs/agent/parts-shop.md` in the same PR when the change
alters what it says.
