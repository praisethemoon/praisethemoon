---
name: post-diagrams
description: Draw, change or check the diagrams ("graphs") in this site's blog posts. They are inline SVG React components that follow the dark and light theme. Use this whenever a post under posts/ needs a graph, diagram, figure, chart or illustration; whenever the author wants to show an architecture, a lifecycle, a state machine, a memory layout, a data flow or a before/after visually; and whenever an existing post diagram needs fixing, restyling or re-checking, even if nobody says "SVG" or "component". Also use it before calling any such diagram finished, to run the bundled check.
---

# Post diagrams

A diagram in a post on this site is a small React component that draws inline SVG. It takes its
colours and its font from the site's theme, so it turns from ink-on-paper to cream-on-black with the
rest of the page. It lives beside the post it belongs to and is used in the post's `.mdx` by name:

```mdx
Some paragraph.

<GcArchitecture />

The next paragraph.
```

Read one or two finished ones before you draw. They are the best guide to the look:
`src/components/posts/tc-techpost-1/`.

| Shape of the idea | A finished example |
|---|---|
| Layers, what contains what | `GcArchitecture.tsx` |
| A storyboard, step 1, 2, 3 | `PruneAndGraft.tsx` |
| States and the moves between them | `QuadColor.tsx`, `ProcessLifecycle.tsx` |
| A strip of cells with data above it, before and after | `BitmapSweep.tsx` |
| The same things followed through stages | `Generations.tsx` |
| A few actors and what passes between them | `DataCrossing.tsx`, `ChannelMessages.tsx` |

## How to work

### 1. Read the source before you draw

A diagram states facts: names, numbers, what happens in what order. Take every one of them from the
real source, not from memory and not only from the post's own text. The post is a draft, and it can
be out of date or loosely worded. More than once on this site the prose said one thing and the code
another.

- Find where the thing is actually defined: the code, a design guide, a spec. For Type-C and Type-V
  that is `~/code/typec` (`documentation/docs/guide/*.md`, `project/src/`) and
  `~/code/typec-spec/spec.md`.
- Write down the facts you will show, each with where it came from.
- If the source disagrees with the author's text, draw what the source says and tell the author
  plainly. Do not quietly "fix" their prose, and do not draw something you know is wrong.
- Use the source's own words. If the collector never moves objects, an arrow must not be labelled
  "move"; say "handed over" or "adopted". A loose verb in a diagram reads as a claim.
- If the post shows code next to the diagram, run it. Type-C samples compile with
  `~/code/typec/project/build/bin/typec --no-style-warnings file.tc`.

Only add what was asked for. A diagram is not the place to bring in material the author did not
mention.

### 2. Decide what the one picture is for

One diagram, one idea. If you need a second idea, that is a second diagram. Pick the shape from the
table above, then decide what the reader should be able to say after looking at it. That sentence is
the caption.

### 3. Lay it out with numbers

Work in a drawing 760 units wide; the post column shows it at about that many pixels, so a unit is a
pixel. Choose the height to fit. Then place everything by arithmetic before writing JSX, because
text does not wrap or push anything aside in SVG.

- The font is monospaced, so widths are predictable: about 7.8 units per character for 13px labels,
  6.9 for 11.5px ones, and 9 for the spaced capitals. Check that every label fits its box and clears
  its neighbours.
- Keep labels at 11.5px or more. Smaller is unreadable.
- Leave a line or an arrow its own corridor. A label sitting on a line is the most common fault.
- Things should clearly overlap or clearly stand apart. Two shapes that just touch look like a
  mistake.
- Put outer boxes on a `.75` coordinate (`x={0.75}`) so their 1.25px stroke is not cut off at the edge.

### 4. Write the component

Put it in `src/components/posts/<post-file-name>/`, where the folder is named after the post's file
in `posts/` without the extension. Start from `assets/DiagramTemplate.tsx` in this skill.

```
src/components/posts/
  index.ts                 which post gets which components
  <post-file-name>/
    index.ts               lists this post's components
    MyDiagram.tsx
```

- Add the component to the folder's `index.ts`. For a post's first diagram, create that `index.ts`
  (copy the existing one) and add one line for the post in `src/components/posts/index.ts`.
- A post can only use its own components. Anything two posts share belongs in
  `src/components/diagrams/parts.tsx`, the drawing kit.
- In the `.mdx`, put the tag on a line of its own with a blank line above and below.

The kit (`src/components/diagrams/parts.tsx`) gives you:

- `Diagram`: the frame. It takes `height`, `title`, `desc`, `caption` and a function that receives
  the arrowhead to use as `markerEnd={arrow}`. `title` and `desc` are for readers who cannot see the
  picture: `desc` should say in words what the picture shows.
- `Box`: a rectangle with a centred title and an optional smaller second line.
- `Label`: a first line in ink and further lines smaller and muted.

Style everything with the `dg-` classes, never with colours of your own. A hex colour will be right
in one theme and wrong in the other.

| Class | Use |
|---|---|
| `dg-box` | an outlined shape; add `dg-thin` for a finer line, `dg-dashed` for something absent or elsewhere, `dg-paper` to fill it with the page colour |
| `dg-kept` | a shape filled with ink, the emphasised thing |
| `dg-used` | a shape filled with the quiet divider tone, the ordinary thing |
| `dg-line` | a quiet divider line |
| `dg-arrow` | a line with weight; give it `markerEnd={arrow}` |
| `dg-text`, `dg-small` | a label in ink at 13px; a smaller muted one at 11.5px |
| `dg-cap` | spaced capitals, for naming a region |
| `dg-ink`, `dg-on-ink`, `dg-strong` | make a muted label ink; a label that sits on a `dg-kept` fill; bold |

Two things follow from the theme and catch people out:

- A filled shape is drawn in the text colour, so it is dark on paper and light on black. Never rely
  on "the dark one" to carry meaning; label it.
- Text on a `dg-kept` fill needs `dg-on-ink`, or it is drawn in the same colour as its background.

If you compute a coordinate with `Math.sin` and the like, round it (`toFixed(2)`). The page is drawn
once on the server and once in the browser, and the two must print the same numbers.

### 5. Check it, then look at it

With the dev server running (`yarn dev`), run:

```bash
node .claude/skills/post-diagrams/scripts/check-diagrams.mjs http://localhost:3000/blog/<post-file-name>
```

It checks every diagram on the page for text sticking out of the drawing, overlapping labels, a line
running through a label, text too small to read, colours that will not follow the theme, a missing
title, description or caption, sideways overflow on a phone, and console errors. It also saves a
screenshot of each diagram in both themes and at phone width, and prints where.

Fix what it reports and run it again. Then open the screenshots and look at them, every time. The
script finds mechanical faults. It cannot tell you that the picture is crowded, that an arrow points
at the wrong box, or that the eye lands in the wrong place, and those are the faults readers notice.

Also run `npx tsc --noEmit` and `npx next lint`.

### 6. Tell the author what you made

Keep it short and say:

- what the diagram shows and where in the post it sits
- where the facts came from
- anything in their text that disagrees with the source, quoted, with what the source says
- anything you could not verify, and any judgement call (a caption you wrote, a detail you left out)

## Things that went wrong before

These are real faults from this site's first set of diagrams. Check for them.

- **An arrow through a label.** Move one of them; do not shrink the text.
- **A label invisible on a filled shape.** It needs `dg-on-ink`.
- **Shapes that just touch.** Change a size so they clearly cross or clearly clear.
- **A sentence that broke the post.** In `.mdx` prose, a bare `<` or `{` is read as code. Put things
  like `process<T>` and `{ ... }` in backticks.
- **Pseudo-code that highlighted as nonsense.** An apostrophe (`block'`) starts a character literal
  in C. Rename it, or mark the block as `text`.
- **A long unbroken string that widened the page on phones.** The diagram itself scrolls sideways on
  a phone by design; it is the surrounding text that must not.
- **A number from memory.** It was wrong. Look it up.
- **A flat picture where depth was the point.** Faint for what is behind, bright for what is in
  front, and let the near thing cross the far one.
