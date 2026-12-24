# Satyansh's Smart Board

Open a PowerPoint (or PDF) in Google Chrome and write on it, on a digital board, laptop or tablet. Everything is in one file, `index.html`. It works without internet and files stay on the device.

## Use

1. Download `index.html` and open it in Chrome.
2. Press **Open PPT or PDF** and choose a `.pptx`, `.ppsx`, `.pptm`, `.pdf` or image.
3. Press **Full screen** and write.

- Pen, highlighter, eraser, shapes, laser, select, undo and redo
- Two-finger zoom, and writing space outside the slide
- PowerPoint click animations (fade, wipe, zoom, fly-in, triggers)
- Blank pages: white, black, green, graph
- Save as PDF, PNG or an editable `.board` file, with autosave in the browser

Not supported: old `.ppt` files, motion paths, 3D models and slide transitions.

## Teaching boards

Ready-made boards show as tiles on the start page of the site. To add one:

1. Put the board in `boards/<id>/index.html`, with a 640×360 `thumb.webp` beside it.
2. Add `{ "id", "title", "note" }` at the top of `boards/boards.json`.

No rebuild is needed. The source of these boards is in `tools/teaching-board/` and, for boards with graph tools, `tools/graph-board/`.

## Change the code

Needs Node.js and Python 3.

```
npm install
npm run build
```

This rebuilds `index.html` from `src/`. Do not edit the root `index.html` by hand.

| File | What it does |
| --- | --- |
| `src/app.js` | Board, tools, pointer input, saving |
| `src/ink.js` | Strokes, shapes, eraser geometry |
| `src/anim.js` | PowerPoint animations |
| `src/out.js` | PDF and image export, browser storage |
| `src/home.js` | Moving maths graphics on the start screen |
| `src/index.html` | Layout and styles |
| `src/renderer.js` | PPTX renderer (modified copy, see below) |

## Third-party code

`src/renderer.js` is [@aiden0z/pptx-renderer](https://github.com/aiden0z/pptx-renderer) 1.4.0 (Apache-2.0), changed to add more equation types, animation markers and still charts. The changes are in `tools/patch_renderer.py`. The built file also contains PDF.js, JSZip, ECharts, and the STIX Two Math and Permanent Marker fonts. The 3D geometry board contains three.js and KaTeX (both MIT). Licences are in `third_party/`.
