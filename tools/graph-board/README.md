# Teaching board with graph tools

Source of `boards/graphs-inc-dec-maxima-minima/`. For a new board, copy this folder and change `data.json` (questions, answers, solution steps, ready graphs), `conf.json` (id, titles, sections) and `figs.py` (solution graphs). The `id` keeps each board's saved writing separate.

```
npm install katex@0.16 @fontsource/poppins
pip install playwright matplotlib numpy scipy
python3 figs.py        # solution graphs in figs/
node expr.test.js      # checks the equation parser and the max/min finder
python3 lay.py         # board.html and the two iPad PDFs
```

`NM` sets the node_modules folder and `OUT` the output folder. Copy `board.html` to `boards/<id>/index.html`.

| File | What it does |
| --- | --- |
| `expr.js` | Reads equations, finds maxima, minima, breaks and intersections |
| `graph.js` | Graph layer, panel, zoom, y = k line, tangent, smooth curve |
| `board.js` | Pages, pen and other tools, saving |

Equation examples: `x^3-3x`, `|x^2-4|`, `sin(2x)`, `[x]`, `max(x,x^2)`, `x^2, x<=1 ; 3-x, x>1`. In `data.json`, `gr.l` lists the ready graphs and `gr.v` is the view `[x0, x1, y0, y1]`.
