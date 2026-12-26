# SignMyWord alphabet assets

The generator, practice cards, share images and classroom sheets use the colour SVGs. Keep the original files for comparison and fallback.

## Production files

- `bsl-colour/` and `asl-colour/` each contain A–Z at 420 × 320. Keep the hands group, title, description and metadata in every file.
- `hands.js` applies the selected colour, orientation and contact markers to a copy of each SVG. The single-letter viewer supports both alphabets via `bsl-colour.html?lang=asl#J` or `bsl-colour.html?lang=bsl#J`.

## Reference artwork

- `bsl/A.svg` through `bsl/Z.svg` are local copies of Wikimedia Commons files named `BSL_letter_A.svg` through `BSL_letter_Z.svg`.
- `asl/A.svg` through `asl/Z.svg` are local copies of Wikimedia Commons files named `Sign_language_A.svg` through `Sign_language_Z.svg`.
- The app loads these local copies first and falls back to Wikimedia Commons only if a local asset is unavailable.
- Keep reference files separate from the edited colour artwork.

## Source and licence

### BSL

Source pattern:
`https://commons.wikimedia.org/wiki/File:BSL_letter_A.svg`

The BSL artwork is credited on Wikimedia Commons to **Coloringbuddymike** and is licensed under **Creative Commons Attribution-ShareAlike 3.0 (CC BY-SA 3.0)**.

Licence:
`https://creativecommons.org/licenses/by-sa/3.0/`

The BSL colour drawings adapt the outlines and add shading, movement and contact cues. They are shared under CC BY-SA 3.0. Keep attribution, the licence link, and a note that presentation changes may be made.

### ASL

Source pattern:
`https://commons.wikimedia.org/wiki/File:Sign_language_A.svg`

The checked ASL alphabet files credit **wpclipart.com** and are released into the **public domain**.

The ASL colour files adapt the contours, shading and movement arrows. Always retain the per-letter Wikimedia source link in the UI so file-specific source and licence information remains available.
