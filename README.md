# The Night Has Come For Us: official website

Website for *The Night Has Come For Us*, an independent Hindi dark comedy / crime drama from Edge of Madnesss Entertainment, written and directed by Saurabh Sudhir Doke.

This is currently a **draft with two design directions** for review:

| Path | What it is |
|---|---|
| `/` (`index.html`) | Review page linking to both versions (marked `noindex`). Replace it at launch. |
| `/classic/` | **Version A, Classic.** The director's deck as a clean, fast page, in the deck's own look and order. |
| `/one-night/` | **Version B, One Night.** The same deck sequence with more atmosphere: the colour grade follows the film's palettes as you scroll, a Valentine's heart in the header fills blood red as you scroll, and the faces of the night are polaroids that turn over to show the actor. |

Both versions are plain static HTML, CSS and JS, with no build step and no framework. They share `assets/` (images, fonts, the press kit and `assets/js/common.js`).

## Preview locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Folder layout

```
index.html              review page (both directions)
classic/                Version A: index.html, style.css, main.js
one-night/              Version B: index.html, style.css, main.js
assets/img/             web-optimised images (generated, see below)
assets/press/           press kit ZIP: full-resolution stills, posters, logos
assets/fonts/           self-hosted fonts (Oswald, Lato, Instrument Serif, JetBrains Mono; SIL OFL)
assets/js/common.js     trailer (click to play), lightbox, gallery filters
scripts/build_images.py regenerates assets/img and the press kit from the original files
```

## Updating images

The originals (from the production's Google Drive) are not committed because they are about 60 MB. To regenerate the web images and press kit after any change:

```bash
python3 scripts/build_images.py "/path/to/website" --bts /path/to/bts --deck /path/to/deck-images
```

`/path/to/website` is the unzipped Drive folder. The script needs Pillow and NumPy. It writes responsive WebP renditions (640/1280/1920 px for stills), transparent logos, the social share image (`og-image.jpg`), favicons and the press kit ZIP. `--bts` and `--deck` are folders of images extracted from the pitch deck PDF with `pdfimages -j`: the behind-the-scenes photos (page 14) and the slide images that are not in the Drive folder (listed in `DECK_ONLY` in the script). These are lower resolution. Stills 20 to 22 are deliberately left out (`EXCLUDED_STILLS`) because they give away the ending.

Image tags in the HTML list every rendition in `srcset`. When adding a new still, copy an existing `<img>` and change the file names.

## Placeholders

Details not yet confirmed show as "to be announced" or "TBA" in the HTML; search for those to fill them in.

## Launching on GitHub Pages

1. Pick a version and move its files to the repository root:
   - Copy `classic/index.html` (or `one-night/index.html`) to `/index.html`, and its `style.css` and `main.js` alongside it.
   - In the moved HTML, change `../assets/` to `assets/`.
   - Delete the other version and the review page.
   - Remove the `<meta name="robots" content="noindex, nofollow">` tag from the chosen page (it keeps the review drafts out of search engines).
2. In the repository, go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, and select the branch with `/ (root)`. The `.nojekyll` file makes GitHub serve the files as they are.
3. For a custom domain, follow GitHub's guide to [managing a custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site): verify the domain, set it in Pages, add the DNS records, then **Enforce HTTPS**.
4. Once the domain is live, make the `og:image` URL in the HTML absolute (`https://<domain>/assets/img/og-image.jpg`) so link previews work on WhatsApp, LinkedIn and X.
