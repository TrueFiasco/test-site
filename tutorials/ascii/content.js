/**
 * ASCII Tiles tutorial.
 * How this file is laid out is in framework/README.md.
 */
const AsciiContent = {
  tutorial: {
    id: "ascii-tutorial",
    title: "ASCII Tiles",
    draft: false,
    sections: [
      {
        id: 1,
        title: "Overview: ASCII art in TouchDesigner",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>You are building a live image made of letters. Type any text, and a moving pattern decides which letter shows in each spot. It runs in real time: use it as a visual on a screen, an interactive texture or a projection.</p><p>The image is a grid, 60 cells across and 33 down. Each letter is drawn once and kept in a stack of pictures, one letter per picture. Every cell picks one picture from the stack.</p><p>The free non-commercial version of <a href="https://derivative.ca/download" target="_blank" rel="noopener">TouchDesigner</a> is enough. It is not for absolute beginners: you should already know your way around the TouchDesigner interface. There is one short script, and it is given. Allow about an hour.</p><p><strong>Downloads.</strong> The finished project: <a href="assets/downloads/ASCII_TILES.toe" download>ASCII_TILES.toe</a>. The same thing as a component to drop into your own project: <a href="assets/downloads/ASCII_TILES.tox" download>ASCII_TILES.tox</a>.</p>` },
          right: { type: "html", content: `<p>The project has four boxes. Data flows left to right.</p><ul><li><strong>DATA:</strong> the numbers everything else is sized from.</li><li><strong>TEXT3D:</strong> turns the text you type into the stack of letter pictures.</li><li><strong>PROGRAMMING:</strong> decides which letter goes in which spot.</li><li><strong>RENDER:</strong> draws the grid of letters.</li></ul><p>The tutorial has three stages, shown as colours in the progress bar: Data, Programming and Art. TEXT3D is covered across the first two. RENDER is the Art stage.</p>` }
        },
        background: {
          image: "assets/images/network_overview.png?v=14",
          aspectRatio: "3614:1077",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 2,
        title: "The grid in four numbers: a Constant CHOP",
        stage: "data",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>Several parts of the project need to know how many cells there are and how big the output is. So every size lives in one place: a Constant CHOP, which simply holds named numbers. <span class="highlight">gridResX</span> 60 and <span class="highlight">gridResY</span> 33 are the grid. <span class="highlight">resx</span> 1280 and <span class="highlight">resy</span> 720 are the output, a 16:9 picture.</p><p>It is a single point of truth: every operator agrees there are 60 by 33 cells, rendered at 16:9. Change a number here and everything downstream follows.</p>` },
          right: { type: "html", content: `<p>The numbers are not special. Any grid that looks right will work; I used 60 by 33.</p><p>Two Select CHOPs then split the four numbers into pairs, the grid size and the output size, ready for the next step.</p><p>Hover the dots on the picture to see each operator's changed parameters.</p>` }
        },
        background: {
          image: "assets/images/data_constants.png?v=14",
          aspectRatio: "2624:782",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 3,
        title: "Scale and aspect with Math CHOPs",
        stage: "data",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>Three Math CHOPs turn the four numbers into the ones the rest of the project needs.</p><p><span class="highlight">math1</span> divides resx by resy and names the result <span class="highlight">aspect</span>: 1.778.</p><p><span class="highlight">math2</span> is set to Inverse, which turns the grid size into the size of one cell: 1/60 across and 1/33 down. Two Select CHOPs rename those to gridScaleX and gridScaleY.</p><p>We rename channels as we change what they represent. Once gridResX has been inverted it is no longer a number of cells, it is the size of one, so it gets a name that says so.</p><p><span class="highlight">math3</span> divides gridScaleY by the aspect, giving 0.01705.</p>` },
          right: { type: "html", content: `<p><strong>Why only the height?</strong> The picture is one unit wide but only 1/1.778 of a unit tall, because it is 16:9. So 33 rows have to fit into that shorter height. Dividing by the aspect makes each cell the right height to fill the frame exactly.</p><p>Everything is merged into one Out CHOP. The other containers read that and nothing else.</p>` }
        },
        background: {
          image: "assets/images/data_scale.png?v=14",
          aspectRatio: "3321:990",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 4,
        title: "A parameter of your own: custom parameters",
        stage: "data",
        layout: "full",
        content: {
          full: { type: "html", content: `<p><strong>A new idea: custom parameters.</strong> Parameters are the settings you see when you click a box. The built-in ones control the box itself. A custom one is a setting you invent. Here it is a place to type your text, so you can change what the project shows from the outside without digging into the network.</p><div style="display:flex;gap:18px;align-items:flex-start;margin:14px 0"><figure style="margin:0;flex:1 1 0;min-width:0;text-align:center"><img src="assets/images/custompar_1_menu.png" alt="1. Right-click the container and choose Customize Component." style="max-width:100%;max-height:46vh;border-radius:6px"><figcaption style="font-size:0.85em;opacity:0.8;margin-top:6px">1. Right-click the container and choose Customize Component.</figcaption></figure><figure style="margin:0;flex:1 1 0;min-width:0;text-align:center"><img src="assets/images/custompar_2_editor.png" alt="2. Name a page and click Add Page. Name the parameter, pick Str, click Add Par." style="max-width:100%;max-height:46vh;border-radius:6px"><figcaption style="font-size:0.85em;opacity:0.8;margin-top:6px">2. Name a page (I called it text) and click Add Page. Name the parameter Yourtext, pick Str, click Add Par.</figcaption></figure><figure style="margin:0;flex:1 1 0;min-width:0;text-align:center"><img src="assets/images/custompar_3_result.png" alt="3. The new page and parameter appear on the container." style="max-width:100%;max-height:46vh;border-radius:6px"><figcaption style="font-size:0.85em;opacity:0.8;margin-top:6px">3. The new page and parameter appear on the container.</figcaption></figure></div><p><strong>Why Str?</strong> Str is short for string, which just means text. We want to type words, so the parameter has to be a text one. The other types are for numbers, colours, menus and so on.</p><p>Inside the container, <code>parent().par.Yourtext</code> reads whatever is typed there. Read it right to left: <code>Yourtext</code> is the parameter you just made, <code>par</code> means one of the parameters of, and <code>parent()</code> means the box I am sitting inside. You do not need to write it yourself; it is given in the next step.</p>` }
        }
      },
      {
        id: 5,
        title: "Your text as a table: CHOP Execute DAT",
        stage: "data",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>Every letter becomes its own picture in the next step. To draw them one at a time, the project needs them as a list it can count through: row 0 is T, row 1 is R, and so on. The number of rows is also how the project knows how many letters there are.</p><p>A Table DAT holds the expression <code>parent().par.Yourtext</code>, and an Evaluate DAT turns it into the text itself. An Info CHOP watches the Evaluate DAT: its <span class="highlight">total_cooks</span> channel is a counter that goes up each time new text arrives.</p><p>When the counter changes, a CHOP Execute DAT runs the short script on the right. It clears a second table and writes the text into it, one character per row.</p><p><strong>Why watch a counter?</strong> Running the script all the time would rebuild the table 60 times a second for nothing. A button would mean remembering to press it. This way the table is rebuilt once, automatically, each time you change the text and at no other time.</p>` },
          right: {
            type: "widget",
            widget: {
              type: "code-viewer",
              title: "chopexec1: CHOP Execute DAT",
              language: "python",
              controls: ["fullscreen", "copy", "download"],
              source: "assets/code/chopexec1_annotated.py"
            }
          }
        },
        background: {
          image: "assets/images/text3d_table.png?v=18",
          aspectRatio: "2050:630",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 6,
        title: "One character per slice: the Texture 3D TOP",
        stage: "programming",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>The grid is made of 1,980 copies of one rectangle. Each copy can be told a number, and that number picks a layer from a stack of pictures. The stack is what lets every rectangle show a different letter. Here we build it.</p><p>The Text TOP is a pen: it only ever draws one letter at a time, the table row picked by an index. The Texture 3D TOP is the stack: each time the pen draws a letter, the stack keeps a copy in its own layer, called a slice. After one pass through the text it holds every letter. Its viewer shows the slices laid out side by side, which is why you can read the phrase.</p><p>When the text changes, a Trigger CHOP counts the index from the first row to the last, two frames a row, so each character is drawn once and stored.</p>` },
          right: { type: "html", content: `<details class="py-copy"><summary>Python to copy (1)</summary><pre><code># text1, Text
op('null4')[int(op('null1')['cach3DTex']),0]</code></pre></details><p>The index is built along the top row: the cook count goes through a Slope CHOP and a two-frame Delay into the Trigger, and the Trigger's ramp is multiplied by the number of rows minus one.</p><p><strong>Active off, Replace Single on.</strong> With Active on and Replace Single off, the Texture 3D TOP writes its input into the next slice every frame. We only want each slice written once, and the first character has to land in slice 0. So Active stays off and Replace Single stays on: whatever comes in replaces the slice at the Replace Index. The first character goes to index 0 and the last to the number of characters minus one.</p>` }
        },
        background: {
          image: "assets/images/text3d_texture.png?v=19",
          aspectRatio: "3622:1220",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 7,
        title: "A pixel per cell: a texture as instance data",
        stage: "programming",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>UV_grid is a small component of its own, one I use in a lot of projects. Its output looks like a smear of green and red. It is not a picture.</p><p>A pixel is just three numbers: red, green and blue. We normally read them as a colour, but nothing stops us storing other things in them. This texture is 60 pixels wide and 33 tall, one pixel per cell. Each pixel's red number says how far across that cell is, and its green says how far up.</p><p>So it is a table of positions that happens to be viewable. It is what lets us line the tiles up later on.</p>` },
          right: { type: "html", content: `<p>It takes its size from the Res parameter on the container, which reads gridResX and gridResY. Hover the dots if you want to see how it is built.</p><p><strong>See it for yourself.</strong> Make the viewer active, then move the mouse over the image. The readout shows that pixel's red and green values: that cell's column and row.</p><div style="display:flex;gap:14px;align-items:flex-start;margin:10px 0"><figure style="margin:0;flex:1 1 0;min-width:0;text-align:center"><img src="assets/images/uvgrid_pixel_values.png" alt="Right-click the active viewer and tick Display Pixel Values." style="max-width:100%;max-height:30vh;border-radius:6px"><figcaption style="font-size:0.85em;opacity:0.8;margin-top:6px">Right-click the active viewer and tick Display Pixel Values.</figcaption></figure><figure style="margin:0;flex:1 1 0;min-width:0;text-align:center"><img src="assets/images/uvgrid_points.png" alt="View as Points shows the same pixels as a grid of points." style="max-width:100%;max-height:30vh;border-radius:6px"><figcaption style="font-size:0.85em;opacity:0.8;margin-top:6px">View as Points shows the same pixels as a grid of points.</figcaption></figure></div>` }
        },
        background: {
          image: "assets/images/uv_grid.png?v=14",
          aspectRatio: "3614:1077",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 8,
        title: "Patterns that pick a character: Ramp TOPs",
        stage: "programming",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>Just as we can store an XY position in a pixel, we can also store which slice of the 3D texture that tile should display. In a Texture 3D the slices are normalised: the first slice is 0 and the last is 1. So any picture can be the pattern. Where it is darker you get earlier letters, where it is brighter you get later ones.</p><p>A horizontal Ramp TOP is numbers that count up from left to right, so along a row the letters come out in order. But a plain ramp goes from 0 to 1 across the whole row, which would stretch the 12 letters over 60 cells, five cells each. A Math TOP multiplies it by the grid width over the number of characters, 60 / 12 = 5. After the last letter it starts again from the first, so the text repeats five times across the row, one letter per cell. A vertical ramp does the same down each column.</p><p>A Composite TOP set to <span class="highlight">Add</span> puts the two together, and the text runs diagonally. A Noise TOP is a second pattern, and a Switch TOP chooses between them.</p>` },
          right: { type: "html", content: `<details class="py-copy"><summary>Python to copy (2)</summary><pre><code># math2, Multiply
(op('null2')['gridResX'])/op('null2')['num_char']

# math3, Multiply
(op('null2')['gridResY'])/op('null2')['num_char']</code></pre></details><p>Both ramps use Combine with Input: Set Resolution Only, so they take the 60 by 33 size from UV_grid.</p><p>At the top of PROGRAMMING, two Select CHOPs bring the numbers in from DATA and TEXT3D. select2 renames num_rows to num_char. They are merged into null2, which the expressions here read.</p><p><strong>Try it.</strong> The project opens on the plain diagonal text, standing still. Switch on the Phase expression on the ramps to make the text scroll, and slide the Switch TOP to blend in the noise.</p>` }
        },
        background: {
          image: "assets/images/programming_patterns.png?v=14",
          aspectRatio: "3614:1077",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 9,
        title: "Position and character in one texture",
        stage: "programming",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>A ramp or noise gives in-between numbers, like 0.37, which falls between two slices. The Texture 3D would then show a blend of two letters. Blending between slices is possible, but it is an effect I wanted to avoid. A Limit TOP snaps every number to an exact slice, in steps of one over the number of characters, so each cell shows one clean letter. The half-step offset aims at the middle of a slice instead of its edge.</p><p>A Math TOP, <span class="highlight">math1</span>, moves the grid positions to where the rectangles need to sit. A Reorder TOP then puts the pattern into blue.</p><p>The result is one small texture that says everything about every cell: red is x, green is y, blue is which character.</p>` },
          right: { type: "html", content: `<details class="py-copy"><summary>Python to copy (3)</summary><pre><code># limit1, Value Step
1/parent(2).op('TEXT3D/info2')['num_rows']

# limit1, Value Offset
.5/parent(2).op('TEXT3D/info2')['num_rows']

# math1, From Range G (high)
op('null2')['aspect']*op('null2')['gridResY']</code></pre></details><p><strong>What math1 does.</strong> UV_grid gives positions from 0 to 1. Pre-Add -0.5 centres the grid on zero, so they run from -0.5 to 0.5. The red range then scales x by 59/60, so the outer columns sit half a cell in from the edge, not on it. The green range does the same for the rows, 32/33, and divides by the aspect for the same reason as before: the picture is shorter than it is wide.</p>` }
        },
        background: {
          image: "assets/images/programming_output.png?v=14",
          aspectRatio: "3403:1014",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 10,
        title: "Instancing rectangles with a Geometry COMP",
        stage: "art",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>You do not make 1,980 rectangles by hand. You make one. Instancing tells the graphics card to draw that same rectangle many times, each copy in a different place. It gets the places from the texture we just built: one copy per pixel, 1,980 pixels, 1,980 copies.</p><p>In RENDER, one Rectangle SOP is scaled to the size of a cell: <code>1/gridResX</code> wide and <code>(1/gridResY)/aspect</code> high. A Geometry COMP instances it. On its Instance page, Translate X and Y read red and green, so each copy goes to its cell.</p><p><strong>What is W?</strong> A flat picture needs two numbers to find a spot on it: across and up, called U and V. Our stack of letters has a third direction, how deep into the stack, and that one is called W. Blue holds it, and the Instance page passes it to each rectangle as its texture coordinate W. That is which letter the copy wears.</p>` },
          right: { type: "html", content: `<details class="py-copy"><summary>Python to copy (1)</summary><pre><code># transform1, Scale Y
(1/op('null2')['gridResY'])/op('null2')['aspect']</code></pre></details><p>Select operators bring in the numbers from DATA and the texture from PROGRAMMING.</p>` }
        },
        background: {
          image: "assets/images/render_instancing.png?v=14",
          aspectRatio: "3614:1077",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 11,
        title: "The material and the camera: Constant MAT",
        stage: "art",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>The material is a Constant MAT whose colour map is the 3D texture of characters, with blending on. Each instance's W picks its slice, so each rectangle shows its own character.</p><p>The camera is orthographic with a width of 1. A normal camera makes far things smaller, like your eye does. We do not want that: this is a flat grid and every cell should be the same size. An orthographic camera has no perspective, so it sees the grid straight on. Width 1 matches the grid, which we built to be exactly one unit wide, so it fills the frame edge to edge.</p><p>The Render TOP takes its resolution from resx and resy in the DATA container.</p>` },
          right: { type: "html", content: `<p><strong>Where to take it.</strong> That is the build. From here I would explore:</p><ul><li>changing the grid size in DATA</li><li>different fonts on the Text TOP</li><li>post effects after the render: a feedback loop, bloom, or some grain to match the glitch look</li></ul>` }
        },
        background: {
          image: "assets/images/render_material.png?v=14",
          aspectRatio: "2931:873",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 12,
        title: "Explore: instancing letters on a sphere",
        stage: "art",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>The same trick in 3D, left in the file for you to explore. A Sprinkle SOP scatters points on a sphere. Their positions go through a SOP to CHOP and a CHOP to TOP into a 32-bit float texture, which instances the rectangle, with Rotate to Vector reading the same texture. A Noise TOP picks the characters.</p>` },
          right: { type: "html", content: `<p>It is the proof that the idea is not only for flat grids. Nothing about instancing cares where the positions come from. Swap the tidy grid texture for a texture of points on a sphere and the same letters wrap around a ball.</p><p>Open it, see that it is the same idea, and try your own shape.</p>` }
        },
        background: {
          image: "assets/images/sphere_network.png?v=14",
          aspectRatio: "3614:1077",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 13,
        title: "Explore: the glitch effect",
        stage: "art",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>Inside PROGRAMMING there is one more container, glitch, wired to the third input of the Switch TOP. It shuffles the characters, glitch style, using noise and feedback. It has three main parts.</p><p><strong>Top left:</strong> noise based on the horizontal ramp makes very small values that are added to each row, so the text appears to move from right to left.</p><p><strong>Top right:</strong> the difference between a value and its floored version goes through a Threshold TOP, which selects specific characters to glitch.</p><p><strong>Bottom left:</strong> peaks in vertical noise displace the characters' vertical positions.</p>` },
          right: { type: "html", content: `<details class="py-copy"><summary>Python to copy (1)</summary><pre><code># math6, Multiply
parent(2).op('null2')['gridResX']/parent(2).op('null2')['num_char']</code></pre></details><p>It is not part of the steps above. Open it and follow the wires.</p><p><strong>What to change.</strong></p><ul><li><span class="highlight">noise2</span> Amplitude: the sideways speed.</li><li><span class="highlight">noise3</span> Translate Z: the vertical frequency.</li><li><span class="highlight">noise1</span> Amplitude and Period: offsets when each character changes, so a whole row does not change on the same frame. Each pixel is offset a little.</li><li><span class="highlight">math3</span> Multiply: how much is added to a tile that has just changed.</li><li><span class="highlight">math8</span> Multiply: how long a tile takes to settle back to the character it should be. Because it multiplies, it eases out as it settles.</li><li>The Math TOP that corrects by a fixed amount per frame: at 0.015 it takes about 66 frames for 1 to go back to 0, in a straight line.</li></ul>` }
        },
        background: {
          image: "assets/images/glitch_network.png?v=14",
          aspectRatio: "3614:1077",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      }
    ]
  }
};

if (typeof window !== 'undefined') {
  window.TutorialContent = AsciiContent;
}
