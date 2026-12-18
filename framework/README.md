# The tutorial framework

A tutorial is a folder in `tutorials/` with a content file, an optional
hotspots file, its pictures and a short `index.html`. The framework does the
rest: the header, the text area, the picture panel under the text, the
progress dots, the mouse wheel, the keyboard, swipes on a phone.

`tutorials/tesseract/` is the finished example. `tutorials/_template/` is the
one to copy.

## The shape of a tutorial: data, programming, art

Every tutorial follows the same three stages, the ones in the Tesseract
overview network:

1. **Data.** Where the numbers come from and how they are cleaned up: a
   mouse, a sensor, audio, a table. Mostly CHOPs and DATs.
2. **Programming.** What turns the data into a picture: GLSL, instancing,
   feedback, the logic.
3. **Art.** The look: colour, post-processing, the output.

Section 1 is an overview of the whole network with the three stages marked.
Every other section says which stage it belongs to. The header shows the
stage of the section on screen, and the progress dots are grouped and
labelled by stage.

## Files

```
tutorials/my-tutorial/
  index.html        copy of tutorials/_template/index.html
  content.js        the text of every section
  hotspots.js       optional: clickable points on the pictures
  assets/
    images/         one network screenshot per section
    parameters/     parameter dialogs, shown by the hotspots
    code/           shader and table files a section can show or link to
```

## content.js

```js
const MyContent = {
  tutorial: {
    id: "my-tutorial",
    title: "My tutorial",          // shown on the opening screen
    draft: true,                    // optional: shows a Draft flag, asks search engines to stay away
    sections: [
      {
        id: 1,                      // ids run 1, 2, 3 ... in order
        title: "Overview",
        layout: "split",            // "split" (2 columns), "full" (1) or "triple" (3)
        content: {
          left:  { type: "html", content: `<p>...</p>` },
          right: { type: "html", content: `<p>...</p>` }
        },
        background: {
          image: "assets/images/overview.png",
          aspectRatio: "3615:1097",                         // the picture's width:height
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 2,
        title: "Mouse in",
        stage: "data",              // "data", "programming" or "art"
        layout: "split",
        content: { ... },
        background: { ... }
      }
    ]
  }
};
window.TutorialContent = MyContent;
```

Things to know:

- **Columns.** `split` takes `left` and `right`, `full` takes `full`, `triple`
  takes `left`, `center` and `right`. Each column is one block. Give a column
  two blocks with the same name and the first is silently lost.
- **Blocks.** `html` is the usual one. `widget` shows a file: `code-viewer`
  for a shader, `tsv-table` for a table, `image-gallery` for pictures. See
  the Tesseract content for each.
- **Headings.** The header shows the section title. Headings written inside a
  section (`<h1>` to `<h6>`) are hidden, so lead with bold text instead. To
  show `<h3>` and `<h4>` as small labels, set `showSubheadings: true` on the
  tutorial.
- **Pictures.** A section with a `background.image` gets the picture panel
  under its text. A section without one gets the whole height for text.
  A draft section can say what picture it is waiting for:
  `background: { needed: "Screenshot: the Kinect network" }`.
- **Length.** Text that is taller than the window scrolls with the wheel, and
  the wheel moves to the next section at the end of it. Shorter is still
  better: at 1920 x 950 a section has about 500 px of height for text.
- **The ending.** The last section ends with a short block linking to
  lessons and the other tutorials. Replace it with `ending: "<p>...</p>"` or
  switch it off with `ending: false`.

## hotspots.js

A hotspot is a dot on a section's picture that opens a parameter dialog.

```js
const MyHotspots = {
  imageDimensions: { 2: { width: 1920, height: 571 } },   // per section id, the picture's size in pixels
  sections: [
    {
      sectionId: 2,
      hotspots: [
        {
          id: "mousein1-params",
          position: { x: 0.23, y: 0.61 },                 // 0 to 1 across and down the picture
          content: {
            type: "image",
            source: "assets/parameters/mousein1.png",
            title: "Mouse In CHOP parameters"
          },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    }
  ]
};
window.TutorialHotspots = MyHotspots;
```

On a phone, and on windows narrower than 1024 px, hotspots become a list of
the parameter pictures at the end of the section.

## Styles

A tutorial links one stylesheet, `framework/styles/tutorial.css`, which loads
the framework, the theme and the hotspot styles in the right order. A tutorial
with styles of its own (the Tesseract page has a shader and a control panel)
imports the same three and then its own file.

## index.html

The template has two kinds of opening screen.

- **A still.** A title, a line of text and a start button over a picture.
  This is what the template ships with. It needs nothing but the content.
- **A shader.** The Tesseract page draws its opening screen with a WebGL
  shader and gives it a settings panel. To do the same, include the shader
  and its control config and pass them in:

```js
new TutorialPage({
  content: window.MyContent,
  hotspots: window.MyHotspots,
  shader: {
    create: hooks => new MyShader('hypercube-canvas', hooks),
    controlConfig: window.MyControlConfig
  }
}).start();
```

## Capturing the pictures

- **Network screenshots.** One per section, wide and short: the picture panel
  is about 2.5 to 5 times wider than it is tall. Zoom so the node names can
  be read. Note the pixel size for `aspectRatio` and `imageDimensions`.
- **Parameter dialogs.** One per operator worth explaining, cropped to the
  dialog.
- **Code and tables.** Export shaders as text files and tables as `.tsv` into
  `assets/code/`.
- **The overview.** The whole network with the three stages boxed and
  labelled Data, Programming and Art.

## The text in the page

The words of a tutorial live in `content.js` and JavaScript puts them on
screen one section at a time. A program that reads the page without running
JavaScript would find none of them. So the same words are also written into
`index.html`, between two pairs of `tutorial-text` comments.

After every change to a `content.js`, run this from the top of the site:

```
python _tools/tutorial_text.py
```

Then commit `index.html` along with `content.js`. To see whether any page is
out of date without changing it:

```
python _tools/tutorial_text.py --check
```

- With JavaScript, nothing is different: the copy is hidden from the first
  moment, its pictures are never fetched, and the tutorial runs as before.
- Without JavaScript, the reader gets the whole tutorial as one plain page.
- Do not edit between the comments. The next run replaces it.
- Headings written inside a section are left out of the copy, because the
  page hides them too (unless `showSubheadings` is on).
- A section that shows a file from another site (the Tesseract shaders on
  GitHub) has that file copied in when the script runs, so it needs the
  internet. If the file changes on GitHub, run the script again.
- A tutorial with `draft: true` is skipped.
- The script reads `content.js` as plain values only: text, numbers, lists
  and `{ }`. It stops and says which line if it meets anything else.
- If the closing words in `buildEnding()` in `tutorialPage.js` change, change
  `DEFAULT_ENDING` in the script to match.

## Checking a tutorial

Open it from the local preview and walk through every section with the wheel,
the arrow keys and the dots. `#section-5` on the end of the address opens
section 5 directly.

Run `python _tools/tutorial_text.py --check` before publishing.
