# Gift Page

Single-page interactive gift website with English/Arabic flow, calm minimal design, and no external dependencies.

## Run

Option 1 (Python):

```bash
python -m http.server 8000
```

Option 2 (VSCode):

- Use the Live Server extension and open `index.html`.

Then open `http://localhost:8000` in your browser.

## Assets

Place real images inside `assets/` with these expected filenames:

- `assets/flower.png`
- `assets/ascii.png`
- `assets/her-built.png`
- `assets/real.png`
- `assets/her-holding-flower.jpg`
- `assets/starmap.png`

If the files are missing, the site will show a graceful placeholder box with the filename.

## Customize

- Update message text and placeholders in `script.js`.
- Set the graduation date/city/coords in `CONSTELLATION` inside `script.js`.
- ASCII flower settings are in `script.js` under `ASCII_OPTIONS` (cols, invert, aspect).
