---
name: svg-process-diagram
description: >-
  Guide for authoring, modifying, or debugging the scroll-scrubbed SVG process diagrams in the
  Experience section. Use whenever editing diagrams in js/data/experience.js, rendering SVG geometry
  in js/sections/experienceDiagramSvg.js, or adjusting scroll scrubbing, keyboard horizontal scroll,
  or reduced-motion behavior in js/sections/experienceDiagram.js and css/components/diagram.css.
---

# SVG Process Diagram Architecture

The Experience section renders its three Benchmark365 system architectures as data-driven SVG flow
diagrams (`js/data/experience.js`), drawn by `js/sections/experienceDiagramSvg.js`, and scrubbed on
scroll by `js/sections/experienceDiagram.js`. Neither code module knows what any specific diagram
represents.

## 1. Data Contract (`diagrams` in `js/data/experience.js`)

Every diagram entry is deeply frozen with `Object.freeze(...)` and linked from a system object via
`diagram: '<key>'` plus `diagramCaption`.

Shared visual grammar across all diagrams:

- A vertical spine centered on `x = 560` inside a `1120px`-wide `viewBox`.
- A circular hub (`shape: 'circle'`, `accent: true`) for the central artefact or flow everything
  reads and writes.
- Numbered step badges (`step: '1'`, `'2'`, ...) on built flows.
- Side branches for inputs and downstream consumers.

**Execution-order authoring rule:** Both `nodes` and `edges` (with index-matched `edgeLabels`) are
authored in execution order. Reordering either array changes the scroll-scrubbed animation sequence.

### Schema Reference

```js
Object.freeze({
  viewBox: '0 0 1120 780',
  title: 'Short diagram title',
  description: 'Complete screen-reader narration of the full flow in execution order.',
  scrollHint: 'Scroll sideways to see the whole diagram',
  edges: Object.freeze([
    Object.freeze({ type: 'line', x1: 560, y1: 150, x2: 560, y2: 90 }),
    Object.freeze({ type: 'polyline', points: '185,372 185,410 476,410' }),
  ]),
  edgeLabels: Object.freeze([
    Object.freeze({ x: 572, y: 124, text: 'duplicate from' }),
    Object.freeze({ x: 330, y: 398, text: 'writes data into', anchor: 'middle' }),
  ]),
  nodes: Object.freeze([
    Object.freeze({
      shape: 'rect', // or 'circle' (uses cx, cy, radius, optional accent: true)
      x: 420,
      y: 150,
      width: 280,
      height: 72,
      radius: 10, // optional; rect defaults to 8 when height > 50 else 6
      step: '1', // optional numbered corner badge
      lines: Object.freeze([
        Object.freeze({ text: 'New Month File Creator', role: 'title' }),
        Object.freeze({ text: 'Every 1st day of month · 12:00 AM', role: 'meta' }),
      ]),
    }),
  ]),
});
```

Supported text line `role` values (`css/components/diagram.css`): `title`, `meta`, `hub`, `mono`,
`mono-small`, `mono-tracked`. Keep hub captions short: SVG `<text>` does not wrap inside an `80px`
circle radius, and `LINE_OFFSETS` supports 1, 2, or 3 stacked lines per node.

## 2. SVG Renderer Invariants (`js/sections/experienceDiagramSvg.js`)

- **Namespaced DOM builder only:** Always create SVG elements with
  `document.createElementNS('http://www.w3.org/2000/svg', tag)`. Never use `el()` from
  `js/core/dom.js`, which creates HTML elements that the browser silently fails to paint inside
  `<svg>`.
- **Unique per-instance accessibility IDs:** Multiple diagrams live on the same page, so `<title>`
  and `<desc>` IDs use an incrementing instance prefix (`diagram-<n>-title`, `diagram-<n>-desc`)
  wired into `<svg role="img" aria-labelledby="...">`. Never hardcode static SVG IDs.
- **Standalone arrowhead `<path>`, NEVER SVG `<marker>`:**
  - Connectors reveal via `stroke-dashoffset`. An SVG `<marker>` paints immediately when its host
    line exists, leaving floating arrowheads hanging in empty space ahead of an undrawn line.
  - Instead, each edge builds a standalone `<path class="diagram__arrowhead">` using
    `M0 0 L-9.5 -5 L-9.5 5 z`, positioned at the endpoint of `finalSegment(edge)` (the final leg of
    a polyline or `(x2, y2)` of a line) and rotated to `atan2(toY - fromY, toX - fromX)` in degrees.
- **Index-aligned return parts:** `createDiagramSvg(spec)` returns
  `{ element, connectors, arrows, nodes, labels }` so the animator never re-queries the DOM.

## 3. Scroll Scrubbing & Keyboard Accessibility (`js/sections/experienceDiagram.js`)

- **One-frame rAF deferral before `getTotalLength()`:** Diagrams are built before `js/main.js`
  mounts their section into `#stage`. Calling `connector.getTotalLength()` on a detached SVG is
  unreliable, so `createDiagram()` arms `animateDiagram()` inside `window.requestAnimationFrame(...)`
  and cancels the frame handle + GSAP ScrollTrigger inside `destroy()`.
- **Scrub choreography (`scrubTimeline` from `js/core/animate.js`):**
  1. Nodes fade and scale in slightly ahead (`t = 0`, `stagger: 0.22`) so lines always reach a box.
  2. Each connector animates `strokeDashoffset` from `length` to `0` at `at = 0.18 + index * 0.22`
     (`duration: 0.45`, `ease: 'none'`).
  3. Its paired `arrows[index]` fades in right as the line arrives (`at + 0.4`, `duration: 0.12`).
  4. Edge labels stagger in (`t = 0.3`, `stagger: 0.22`).
- **Keyboard-focusable horizontal scroller:** On narrow screens the drawing scrolls horizontally
  inside `.diagram__scroll` with `tabindex="0"`, `role="group"`, and
  `aria-label="Diagram, scrolls sideways"` (from `experienceCopy.diagramScrollLabel`). Keep it
  focusable with a visible focus ring so keyboard users can pan the diagram.
- **Additive fallback:** With JavaScript disabled or `prefers-reduced-motion: reduce`, every node,
  connector, arrowhead, and label renders complete and visible at full opacity with zero
  ScrollTriggers created.

## 4. Testing Diagrams on Windows (Reduced-Motion Trap)

Windows animation settings propagate `prefers-reduced-motion: reduce` into Chrome and headless
Chrome, causing `js/core/animate.js` to skip scrubbing and show the finished static SVG.

1. Start the local server:
   `powershell -NoProfile -ExecutionPolicy Bypass -File tools/serve.ps1`
2. To verify **static / reduced-motion rendering**, inspect at `390px` and `1280px` and verify zero
   clipped text, accurate arrowhead angles on every polyline corner, and keyboard panning.
3. To verify **scroll-scrubbed draw-on**, force motion via Chrome DevTools Protocol:
   `Emulation.setEmulatedMedia` with `features: [{ name: "prefers-reduced-motion", value: "no-preference" }]`,
   then scroll slowly through each system tab and verify `refreshTriggers()` keeps trigger bounds
   accurate after switching systems.
4. Run `npm run lint`, `npm run format:check`, and
   `node .agents/skills/vanilla-esm-guard/scripts/check-layers.mjs`.
