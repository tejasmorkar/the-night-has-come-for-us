# The Night Has Come For Us: official website

Website for *The Night Has Come For Us*, an independent Hindi dark comedy from Edge of Madnesss Entertainment, written and directed by Saurabh Sudhir Doke.

The site follows the director's pitch deck section by section. As you scroll, the page's colour grade follows the film's own palettes: the warmth of a gathering, the night outside, the unsettling details and the red of the criminal world. A small icon in the header changes with each section.

It is plain static HTML, CSS and JavaScript: no build step, no framework.

## Preview locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Folder layout

```
index.html              the website
assets/css/style.css    styles
assets/js/main.js       colour grade, section icon, reveals, polaroids, index
assets/js/common.js     trailer (click to play), lightbox
assets/img/             web-optimised images (generated, see below)
assets/press/           press kit ZIP: full-resolution stills, posters, logos
assets/fonts/           self-hosted fonts (Oswald, Lato, Instrument Serif, JetBrains Mono; SIL OFL)
scripts/build_images.py regenerates assets/img and the press kit from the original files
```

## Updating images

The originals (from the production's Google Drive) are not committed because they are about 60 MB. To regenerate the web images and press kit after any change:

```bash
python3 scripts/build_images.py "/path/to/website" --bts /path/to/bts --deck /path/to/deck-images
```

`/path/to/website` is the unzipped Drive folder, plus `kabir 2.jpg` and `arrivals.jpg`, which the production sent separately. The script needs Pillow and NumPy. It writes responsive WebP renditions (640/1280/1920 px for stills), transparent logos, the social share image (`og-image.jpg`), favicons and the press kit ZIP. `--bts` and `--deck` are folders of images extracted from the pitch deck PDF with `pdfimages -j`: the behind-the-scenes photos (page 14) and the slide images that are not in the Drive folder (listed in `DECK_ONLY` in the script). These are lower resolution. Stills 20 to 22 are deliberately left out (`EXCLUDED_STILLS`) because they give away the ending.

Image tags in the HTML list every rendition in `srcset`. When adding a new still, copy an existing `<img>` and change the file names.

## Before launch

1. Remove the `<meta name="robots" content="noindex, nofollow">` tag from `index.html` so search engines can list the site.
2. For a custom domain, follow GitHub's guide to [managing a custom domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site): verify the domain, set it in **Settings → Pages**, add the DNS records, then **Enforce HTTPS**.
3. Once the domain is live, make the `og:image` URL absolute (`https://<domain>/assets/img/og-image.jpg`) so link previews work on WhatsApp, LinkedIn and X.

The site is served by GitHub Pages from this branch's root; the `.nojekyll` file makes GitHub serve the files as they are.
