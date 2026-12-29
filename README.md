# Learning from Dry Borewells

A phone app that learns from old drilling bills and helps a farmer decide how deep to drill.

Try the app: https://tharun99856.github.io/NeuraViz-AI/

Watch the demo: https://youtu.be/0qtyMa719s4

## Run it

Needs Node.js. From this folder:

    npm start

Then open http://localhost:4173. The sample village opens with made-up records.

## Put it online

On GitHub Pages, publish the `main` branch from the root folder. The first page opens the app.

`app/` is the whole website. Upload that folder to any static host that uses https. `vercel.json` holds the security settings for Vercel. Another host needs the same headers.

## Test it

    npm install
    npm test
    npm start                 # leave running, then in a second window:
    node research/flow.js     # walks through the app in a real browser

## Rebuild the figures and documents

    python research/fetch_maine.py   # downloads the public Maine well records
    node research/backtest.js        # tests the method on them
    node research/publish.js         # puts the results in the app
    node documents/report.js         # writes the report
    node documents/slides.cjs        # writes the slides
    node documents/walkthrough.js    # writes the app walkthrough

`slides.cjs` also needs a separate theme helper that is not in this repository. The finished slides are in `submission/`.
The Maine well records (about 30 MB) and the government PDFs are not in this repository. The first command downloads the well records. The PDFs are named in the report's sources.

## Folders

- `app/`: the app
- `tests/`: checks for the water estimate, the bill sum and saving records
- `research/`: the test on real wells and the sample bills
- `documents/`: the scripts that write the report and slides
- `submission/`: the files to hand in

## Made with

The bill reader is [Tesseract.js](https://github.com/naptha/tesseract.js) and the font is Anek Telugu. Their licences are in `app/vendor/`.

## Limits

- The method was tested on wells in Maine, USA, not in Andhra Pradesh.
- The bill reader was tested on sample bills in English, not on real handwriting.
- The Telugu wording needs a check by native readers.
- No farmer should rely on the advice until a village pilot passes.
