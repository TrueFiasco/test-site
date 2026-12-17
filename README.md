# website
interactive website

Serves https://truefiasco.org from GitHub Pages (branch `main`, root). Hand-written HTML, CSS and JS. No build step.

## Layout

| Path | What it is |
| --- | --- |
| `index.html` | Homepage: shader hero, About, Work, Services, Tutorials, Contact. Its styles are inline. |
| `work/` | Work index, and one folder per project (`work/<slug>/index.html` plus `media/`). |
| `services/` | Services index, and one page per service: `interactive/`, `consulting/`, `teaching/`. |
| `work/media/` | The showreels. Homepage, 37 seconds: `showreel-short.mp4` (1080p), `showreel-short-small.mp4` (720p, for phones) and its poster. Work page, 90 seconds: `showreel.mp4`, `showreel-small.mp4` and its poster. |
| `shared/site.css`, `shared/site.js` | Styles and the loop helper for the Work and Services pages. |
| `tutorials/index.html` | The list of tutorials. |
| `tutorials/tesseract/` | The interactive tutorial, driven by `framework/`. |
| `tutorials/_template/` | The folder to copy for a new tutorial. Not published: its name starts with an underscore. |
| `framework/` | What runs every tutorial. `framework/README.md` says how to write one. |
| `booking/`, `admin/` | Booking flow and its admin page (Firebase). |
| `404.html` | Not-found page. Uses root-relative links. |
| `sitemap.xml`, `robots.txt` | The list of public pages for search engines, and the file that points to it. |

## Adding a project page

1. Copy `work/shambala-2024/` to `work/<slug>/` and edit `index.html`: title, description, one line saying what it was, then "What people saw" and "How it worked".
2. Put the media in `work/<slug>/media/`:
   - `loop.mp4`: 10 to 15 seconds, 1280 px wide, H.264, no audio, 6 MB or less, with `+faststart`. The Fiascode and VJing loops are the exceptions: 57 and 37 seconds, 11 and 9 MB, each with a 480p `loop-small.mp4` for phones.
   - `poster.jpg`: the loop's first frame.
   - `still-1.jpg` and so on: 1600 px wide JPEGs.
   - Keep the folder under about 10 MB.
3. Add a card to `work/index.html` and, if it should be on the homepage, to the Work section of `index.html`.

The phone footage is HDR (HLG). Tone-map it to SDR when cutting, or it comes out grey:

```
ffmpeg -nostdin -ss 36.5 -t 5 -i IN.MOV -an   -vf "libplacebo=tonemapping=bt.2390:colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv:format=yuv420p:w=1280:h=720,fps=30"   -c:v libx264 -profile:v high -pix_fmt yuv420p -preset slow -crf 25 -maxrate 3200k -bufsize 6400k   -movflags +faststart loop.mp4
```

## Adding a tutorial

Copy `tutorials/_template/` to `tutorials/<slug>/`, write `content.js`, and add a card to `tutorials/index.html` and to the Tutorials section of `index.html`. Every tutorial has the same shape: an overview, then Data, Programming and Art. The details are in `framework/README.md`.

## Every new page

1. Give it a `<link rel="canonical">` with its full address, under the description.
2. Add its address to `sitemap.xml`.

A page that should stay out of search results gets `<meta name="robots" content="noindex">` instead, and stays out of the sitemap.

## Preview

```
python -m http.server 8765
```

Then open http://localhost:8765/. Hard-refresh after editing the homepage. The Work and Services pages link the stylesheet as `site.css?v=3`: raise the number when you change it and browsers fetch the new one.

## Review markers

A decision or missing fact is written on the page as `[Jake: ...]` inside `<mark class="jake">`. Search for `[Jake:` to list them. None should be left on `main`.
