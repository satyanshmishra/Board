# Teaching board source

Source of `boards/full-syllabus-test-101/`. For a new test, copy this folder and change `data.js` (questions), `sol.js` (solution steps), the titles in `build.js`, and `KEY` in `board.js` (it keeps each board's saved writing separate).

```
npm install katex@0.16 @fontsource/poppins
pip install playwright
python3 fit.py   # picks question font sizes
python3 lay.py   # splits solutions into pages, writes the PDF and board.html
```

`fit.py` and `lay.py` open `print.html` by absolute path; change that path to this folder. Copy `board.html` to `boards/<id>/index.html`.
