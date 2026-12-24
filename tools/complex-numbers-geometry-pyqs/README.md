# Complex Numbers: Geometry PYQs

Source of `boards/complex-numbers-geometry-pyqs/`. Questions, solution steps and figures are in `data.js`; `fig.js` draws the Argand diagrams.

```
npm install katex@0.16 @fontsource/poppins
pip install playwright
rm -f lay.json && python3 fit.py   # question font sizes
python3 lay.py                     # board.html and the PDF with solutions
node build_qa.js && python3 qa.py  # PDF with questions and answers only
```

`fit.py` and `lay.py` open `print.html` by absolute path; change that path to this folder.
