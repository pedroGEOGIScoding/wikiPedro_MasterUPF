# pedroprofe.cat

Source of [pedroprofe.cat](https://pedroprofe.cat/): Pedro Martínez Duran's portfolio of the Master's Degree in Secondary Education Teaching (Universitat Pompeu Fabra) and interactive maths resources for Secondary and Baccalaureate students.

## Languages

Each language is an independent [Quarto](https://quarto.org/) website.

| Folder | Language | Published at |
|--------|----------|--------------|
| `ca/`  | Catalan (default) | `/` |
| `es/`  | Spanish | `/es/` |
| `en/`  | English | `/en/` |

All three render into `docs/`, which is generated and not committed. Spanish has some pages that the other two do not; the language menu marks those as not available.

## Build locally

You need Quarto and Python 3.

```bash
(cd es && quarto render)
(cd ca && quarto render)
(cd en && quarto render)
python3 scripts/una_copia_documentos.py docs
python3 scripts/selector_idiomas.py docs
python3 scripts/comprobar_sitio.py docs
```

To preview one language while editing: `cd ca && quarto preview`.

## Scripts

- `scripts/una_copia_documentos.py`: keeps a single published copy of the documents shared by the three languages.
- `scripts/selector_idiomas.py`: writes the language menu of every page (only existing versions, keeping the current section) and the `hreflang` tags.
- `scripts/comprobar_sitio.py`: checks the built site.
- `python_codes/`: optional machine-translation helpers, see `python_codes/notes-of-use.qmd`. They need `pip install -r requirements.txt`. Review their output before publishing.

## Publishing

Every push to `master` runs `.github/workflows/deploy-quarto.yml` and publishes to GitHub Pages (about 25 minutes). The publication **stops, and the previous version stays online**, if the check finds:

- a broken internal link, image, document, style or script,
- an image without alternative text,
- a missing home page in any language.

It does not test external links or the behaviour of the interactive tools.

## Editing content

- Add alternative text to every image: `![](/images/x.webp){fig-alt="Description" loading="lazy"}`.
- Prefer WebP images no wider than 1600 px.
- Unfinished pages carry `draft: true` in their header, which leaves them out of menus and search. Remove the line to publish them.

## License

Content under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Copyright Pedro Martínez Duran.

*Per aspera, ad astra*
