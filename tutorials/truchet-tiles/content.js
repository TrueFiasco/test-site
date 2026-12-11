/**
 * Truchet Tiles tutorial.
 * Written from the simplified project (truchet_tiles.toe). Section 1 to 12 use
 * shots net_01 to net_12, section 13 uses net_17_camera, sections 14 to 17 use net_13 to net_16.
 * How this file is laid out is in framework/README.md.
 */
const TruchetContent = {
  tutorial: {
    id: "truchet-tiles-tutorial",
    title: "Truchet Tiles",
    draft: false,
    sections: [
      {
        id: 1,
        title: "Overview: Truchet tiles in TouchDesigner",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>A Truchet tile is a square with a pattern that lines up with its neighbours whichever way you turn it. Lay hundreds of them down, each turned at random, and the pattern joins into winding paths.</p><p>This is a wall of those tiles that wakes up under the mouse. Where the mouse is, smaller and smaller tiles grow in. When it leaves, they shrink away again.</p><p>There are five layers of tiles. The biggest layer has 10 tiles across. Each layer after it has twice as many: 20, 40, 80 and 160.</p><p><strong>How to use this.</strong> Open the finished project and read along. Each section shows one part of the network. Hover the dots on a picture to see every parameter that was changed on that operator. Between the text and the dots there is enough to rebuild it from an empty project.</p><p>It is not for absolute beginners: you should know how to place, wire and rename operators. The free non-commercial version of <a href="https://derivative.ca/download" target="_blank" rel="noopener">TouchDesigner</a> is enough. There is no shader code.</p><p><strong>Where it came from.</strong> The idea is Christopher Carlson's <a href="https://christophercarlson.com/portfolio/multi-scale-truchet-patterns/" target="_blank" rel="noopener">multi-scale Truchet patterns</a>. In 2022 I made a very basic audio-reactive Truchet pattern for DATAMINE, which drew mazes. For my installation at Shambala in 2024 I wanted tiles that reacted to people. The black and white stripes kept to the theme of OTTER Produces. This is a cut-down version of that installation. There, the mask was the silhouette of a person from a Kinect. Here the mouse draws it.</p><p><strong>Download.</strong> The finished project: <a href="assets/downloads/truchet_tiles.toe" download>truchet_tiles.toe</a>.</p>` },
          right: { type: "html", content: `<p>The network reads left to right.</p><ul><li><strong>mouse to mask:</strong> a soft white blob that follows the mouse. White means "someone is here".</li><li><strong>Texture3D:</strong> draws one tile growing from nothing, and stores the whole animation as a stack of 64 pictures.</li><li><strong>layer10 to layer160:</strong> five copies of the same component. Each one lays out a grid of tiles and decides how grown each tile is.</li><li><strong>stack, crop, out_final:</strong> puts the five layers on top of each other and trims the result to 16:9.</li></ul><p>To see it work, look at <span class="highlight">out_final</span> at the far right and move the mouse around the screen.</p><p>The colours in the progress bar are three stages. <strong>Data</strong> is the numbers and the mask that everything reads. <strong>Programming</strong> is the logic: where each tile goes and how grown it is. <strong>Art</strong> is how it ends up looking.</p>` }
        },
        background: {
          image: "assets/images/net_01_overview.png?v=1",
          aspectRatio: "3187:1063",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 2,
        title: "The mouse as a person: Mouse In CHOP",
        stage: "data",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>Something has to say where the tiles should wake up. Here it is the mouse. A <span class="highlight">Mouse In CHOP</span>, renamed <span class="highlight">mouse</span>, gives two numbers: <span class="highlight">tx</span>, where the mouse is across the screen, and <span class="highlight">ty</span>, where it is up the screen. Each runs from -1 at one edge to 1 at the other.</p><p>A CHOP is an operator that holds numbers. Each named number in it is called a channel.</p><p>A second CHOP, <span class="highlight">clock</span>, is a Constant CHOP. A Constant CHOP is a list of names and values that you type in. This one has two: <span class="highlight">s</span> and <span class="highlight">c</span>. Both swing slowly and smoothly between -1 and 1 for ever. The layers use them later to keep the pattern moving.</p>` },
          right: { type: "html", content: `<p>The value of <span class="highlight">s</span> is not a typed number. It is an expression: <code>math.sin(absTime.seconds * 0.2)</code>. An expression is a small sum in a parameter that TouchDesigner works out again every frame. <code>absTime.seconds</code> is the number of seconds since the project opened. <code>math.sin</code> turns a number that keeps rising into one that swings between -1 and 1. The 0.2 is the speed: bigger swings faster.</p><p>The value of <span class="highlight">c</span> is <code>math.cos(absTime.seconds * 0.2)</code>. It is the same swing, a quarter of a cycle out of step. Section 7 says why there are two.</p><p><strong>To type an expression:</strong> in the parameter window, click the name next to the value, here the first Value field of <span class="highlight">clock</span>. The row opens out to show three small squares. Click the blue one and type in the field. It turns blue to show it holds an expression. You never need to write one yourself here: every expression is given in full.</p>` }
        },
        background: {
          image: "assets/images/net_02_mouse.png?v=1",
          aspectRatio: "2880:960",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 3,
        title: "A soft mask: Circle, Blur and Noise TOPs",
        stage: "data",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>The mouse position becomes a picture. A TOP is an operator that holds a picture.</p><p><strong>A picture is numbers.</strong> Every pixel holds four: red, green, blue and alpha. Each normally runs from 0 to 1. Black is 0, white is 1. Alpha is how solid the pixel is: 1 is solid, 0 is see-through. This tutorial uses pictures as tables of numbers as often as it uses them as pictures.</p><p><span class="highlight">mask_circle</span> is a Circle TOP, 320 by 320 pixels. It draws a white circle on black, with Radius 0.3 and Softness 0.2, and its centre follows the mouse. This picture is the <strong>mask</strong>: white where the tiles should wake up, black where they should sleep, grey in between.</p><p>The edge is then made softer and less regular: a Blur TOP, a Noise TOP, and a second Blur TOP. On the Noise TOP's Output page, RGB is set to Input + Noise, so it adds a faint moving cloud to the circle instead of replacing it.</p><p>A Null TOP called <span class="highlight">mask</span> ends the chain. A Null does nothing. It is a fixed name for the layers to read from, so you can change what is before it without breaking anything after it.</p>` },
          right: { type: "html", content: `<p><strong>The centre.</strong> Radius Unit on the Circle TOP is set to Fraction. In that unit, 0 is the middle of the picture and 0.5 is its edge. The mouse runs from -1 to 1, so it is halved. Center X is:</p><p><code>op('mouse')['tx'] * 0.5</code></p><p><code>op('mouse')</code> means "the operator called mouse", and <code>['tx']</code> picks its tx channel. Center Y is:</p><p><code>op('mouse')['ty'] * 0.5 * 9 / 16</code></p><p>The tiles are drawn as a square picture, and at the very end the top and bottom are cut off to make it 16:9. The <code>* 9 / 16</code> keeps the blob inside the part that survives.</p><p><strong>Why the fade matters.</strong> Later, each size of tile wakes up at a different brightness of the mask. The big tiles need only a little grey. The smallest need nearly white. So the fade from the middle of the blob to its edge is what makes the tiles get smaller towards the mouse.</p>` }
        },
        background: {
          image: "assets/images/net_03_mask.png?v=1",
          aspectRatio: "1920:320",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 4,
        title: "Five layers from one component",
        stage: "data",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>The five boxes in a column are <span class="highlight">layer10</span>, <span class="highlight">layer20</span>, <span class="highlight">layer40</span>, <span class="highlight">layer80</span> and <span class="highlight">layer160</span>. The number is how many tiles each has across.</p><p>Each is a Base COMP: a box with its own network inside. Press <strong>i</strong> with one selected to go in, <strong>u</strong> to come back out.</p><p>All five are the same inside. Build one, copy it four times, and give each copy different settings. Sections 5 to 7 and 14 to 16 are inside <span class="highlight">layer20</span>. Everything said about it is true of the other four. Sections 8 to 11 are inside the <span class="highlight">Texture3D</span> box, where the tile is drawn.</p><p>Each layer ends in an Out TOP. An Out TOP inside a box gives the box an output on its right side, which is how the layer hands its finished picture back to the top level.</p>` },
          right: { type: "html", content: `<p>Every layer reads four things from outside itself:</p><ul><li><span class="highlight">mask</span>: where the mouse is.</li><li><span class="highlight">clock</span>: the two slow numbers.</li><li><span class="highlight">tile_mat</span>: what a tile looks like (section 12).</li><li><span class="highlight">cam1</span>: the camera (section 13).</li></ul><p><strong>Reaching outside.</strong> <code>op('mouse')</code> only finds an operator in the same network. From inside a layer, the top level is one step up, written <code>../</code>. So a layer reaches the clock with <code>op('../clock')</code>, and a parameter that wants the mask is given <code>../mask</code>.</p><p>The thin grey lines in the picture are not wires. They show one operator reading another by name like this.</p>` }
        },
        background: {
          image: "assets/images/net_04_layers.png?v=1",
          aspectRatio: "3187:1063",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 5,
        title: "Six settings per layer: custom parameters",
        stage: "data",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>Each layer has six settings of its own, on a parameter page called Settings. These are custom parameters: ones you add to a component yourself.</p><ul><li><strong>Grid Size</strong> (Res): tiles across and down.</li><li><strong>Threshold</strong> (Thresh): how bright the mask must be before this layer's tiles wake up.</li><li><strong>Always On</strong> (Always): ignore the mask and show every tile fully grown.</li><li><strong>Invert</strong> (Invert): swap black and white in this layer's tiles. Section 16 says why.</li><li><strong>Growth Rate</strong> (Growth): how much a tile grows each frame under the mouse.</li><li><strong>Death Rate</strong> (Death): how much it shrinks each frame afterwards.</li></ul><p>The word in brackets is the parameter's short name, the one expressions use.</p><p><strong>To make them:</strong> right-click the layer and choose Customize Component. Type Settings and click Add Page. Then for each one, type its short name, pick a type (Int for Res, Toggle for Always and Invert, Float for the rest) and click Add Par. The label can be edited in the list afterwards.</p>` },
          right: { type: "html", content: `<p>Inside the layer, a Constant CHOP called <span class="highlight">settings</span> copies the six into channels called res, thresh, always, invert, growth and death. The value of res is the expression <code>parent().par.Res</code>: "the Res parameter of the box I am inside". The other five follow the same pattern: <code>parent().par.Thresh</code> and so on.</p><p>Everything else in the layer reads this CHOP, for example <code>op('settings')['res']</code>. Nothing inside has a size typed into it. That is why one network works for all five layers.</p><table class="tsv-table"><tr><th>Layer</th><th>Grid</th><th>Threshold</th><th>Invert</th><th>Growth</th><th>Death</th></tr><tr><td>layer10</td><td>10</td><td>0</td><td>off</td><td>0.1</td><td>0.02</td></tr><tr><td>layer20</td><td>20</td><td>0.1</td><td>on</td><td>0.1</td><td>0.05</td></tr><tr><td>layer40</td><td>40</td><td>0.3</td><td>off</td><td>0.1</td><td>0.04</td></tr><tr><td>layer80</td><td>80</td><td>0.55</td><td>on</td><td>0.08</td><td>0.03</td></tr><tr><td>layer160</td><td>160</td><td>0.8</td><td>off</td><td>0.05</td><td>0.02</td></tr></table><p>Only <span class="highlight">layer10</span> has Always On. It is the wall you see before the mouse arrives.</p>` }
        },
        background: {
          image: "assets/images/net_05_layer_settings.png?v=1",
          aspectRatio: "3151:1043",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 6,
        title: "A pixel per tile: Ramp and Reorder TOPs",
        stage: "programming",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>The main trick of this project: <strong>a tiny picture with one pixel for every tile</strong>. For layer20 that is a picture 20 by 20 pixels. The numbers in a pixel are instructions for its tile.</p><p>The first of these pictures says where each tile goes. <span class="highlight">ramp_x</span> is a Ramp TOP: black on the left, fading to white on the right. Black is 0 and white is 1, so each pixel holds a number that says how far across it is. <span class="highlight">ramp_y</span> is the same with Type set to Vertical, so it runs from 0 at the bottom to 1 at the top.</p><p>A Reorder TOP called <span class="highlight">grid</span> packs the two into one picture. A Reorder TOP lets you choose where each of the four numbers in a pixel comes from. <span class="highlight">ramp_x</span> goes into its first input and <span class="highlight">ramp_y</span> into its second. Output Red is left on Input 1. Output Green is set to Input 2.</p><p>Now every pixel holds its place across, in red, and its place up, in green. That is the square that fades from black to red, green and yellow.</p>` },
          right: { type: "html", content: `<p><strong>Resolution.</strong> On the Common page of both ramps, Output Resolution is Custom, and the width and height are both <code>op('settings')['res']</code>. The picture is always exactly one pixel per tile.</p><p><strong>Pixel Format</strong>, also on the Common page, is 32-bit float on the ramps and on <span class="highlight">grid</span>. A normal picture stores each number as one of 256 steps, which is too coarse for positions. Float stores a number with decimals, and it can go above 1 or below 0. The operators after these keep the same format.</p><p><strong>Viewer Smoothness</strong> on the ramps is Nearest Pixel, so each pixel shows as a hard square.</p><p>The small table docked under the ramps, <span class="highlight">ramp_keys</span>, holds the two ends of the ramp: black at 0, white at 1. A Ramp TOP comes with one. Here both ramps point at the same table, and it is never edited.</p>` }
        },
        background: {
          image: "assets/images/net_06_grid.png?v=1",
          aspectRatio: "3187:1063",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 7,
        title: "Random quarter turns: Noise, Limit and Math TOPs",
        stage: "programming",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>The second one-pixel-per-tile picture says which way each tile is turned.</p><p><span class="highlight">noise</span> is a Noise TOP. Noise is a picture of random-looking greys that change smoothly from place to place. Here it gives every pixel a value between 0 and 1.</p><p>It is wired after <span class="highlight">grid</span> for one reason: a Noise TOP with something wired in takes its size, and its number format, from that input. On its Output page, RGB is set to Noise, so the colours of <span class="highlight">grid</span> are thrown away.</p><p><span class="highlight">quant</span> is a Limit TOP. Quantize Value is Round and Value Step is 0.25, so every value snaps to the nearest of 0, 0.25, 0.5, 0.75 and 1.</p><p><span class="highlight">rot</span> is a Math TOP with Multiply set to 360. The values become 0, 90, 180, 270 and 360: quarter turns, in degrees. 360 is a full turn, which looks the same as 0.</p><p>The viewer of <span class="highlight">rot</span> looks almost all white, because anything over 1 shows as white. The numbers are still there.</p>` },
          right: { type: "html", content: `<p><strong>Why noise and not pure random.</strong> Because noise is smooth, you can move through it slowly. Two of the Noise TOP's Translate values are expressions:</p><p><code>op('../clock')['s'] * 0.1</code><br><code>op('../clock')['c'] * 0.1</code></p><p>This is what the two clock channels are for. One swinging number would slide the noise back and forth along a line. Two, a quarter cycle out of step, carry it round a small circle, so it never stops and never jumps. Now and then a tile's value crosses a step and the tile flips a quarter turn. The wall keeps rearranging itself.</p><p><strong>Seed</strong> is <code>op('settings')['res']</code>. The seed picks which random pattern you get. Using the grid size gives each layer a different one.</p><p><strong>Period</strong> is 0.07. A small period makes the noise change a lot from one pixel to the next, so neighbouring tiles do not all turn the same way.</p>` }
        },
        background: {
          image: "assets/images/net_07_turns.png?v=1",
          aspectRatio: "1670:320",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 8,
        title: "Drawing the tile: Circle TOPs",
        stage: "programming",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>Come out of the layer and go into <span class="highlight">Texture3D</span>, another Base COMP. This is where the tile is drawn, as a picture 256 by 256 pixels.</p><p><strong>The finished tile:</strong> a white square, with two thick black arcs curving around its bottom left and top right corners, and a white dot on each of its four corners. Everything outside that is see-through.</p><ul><li><span class="highlight">arc_a</span> and <span class="highlight">arc_b</span>: the two black arcs. These are the Truchet pattern.</li><li><span class="highlight">wing_a</span> (bottom left), <span class="highlight">wing_b</span> (bottom right), <span class="highlight">wing_c</span> (top left) and <span class="highlight">wing_d</span> (top right): the four white dots.</li><li><span class="highlight">body_cut</span>: the white square. Section 10 builds it.</li></ul><p>A Composite TOP called <span class="highlight">tile_comp</span> lays them on top of each other. A Composite TOP combines several pictures into one. Its Operation is Over, which puts its first input on top: the arcs go in first, then the dots, and the square last.</p><p>The tile is animated. One number, <span class="highlight">p</span>, runs from 0 to 1 and grows the tile from nothing. It comes from the <span class="highlight">bake</span> CHOP at the left of this network. Sections 9 to 11 follow it through.</p>` },
          right: { type: "html", content: `<p><strong>The tile is only the middle half of the picture.</strong> The square is about half the picture wide. The dots sit on its corners, so most of each dot hangs outside it. When the tiles are laid in a grid, that overhang lands on the neighbours, and the four tiles around a corner share one round dot.</p><p><strong>Positions.</strong> Every Circle TOP here has Radius Unit set to Fraction: 0 is the middle of the picture, 0.5 is its edge. The corners of the square are at 0.25 and -0.25, so <span class="highlight">wing_a</span> has Center -0.25, -0.25. A full-grown dot has a radius of one sixth of the picture.</p><p><strong>An arc is a circle with no middle.</strong> Fill Alpha is 0, so the inside is see-through, and the border is wide and black. The two Arc Angles keep only the quarter that lies inside the square. The exact numbers are on the dots.</p>` }
        },
        background: {
          image: "assets/images/net_08_tile.png?v=1",
          aspectRatio: "3187:1063",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 9,
        title: "Three stages from one number: Phaser CHOP",
        stage: "programming",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>The tile does not just appear. As <span class="highlight">p</span> goes from 0 to 1 it grows in three stages, one after another:</p><ol><li>Two dots grow, bottom right and top left.</li><li>The square fills in.</li><li>The other two dots grow.</li></ol><p>A Select CHOP picks p out of <span class="highlight">bake</span>, leaving the other channel behind. A <span class="highlight">Phaser CHOP</span> called <span class="highlight">stages</span> then turns p into three channels, <span class="highlight">chan1</span>, <span class="highlight">chan2</span> and <span class="highlight">chan3</span>. Each also runs from 0 to 1, but in turn: chan1 during the first third of p, chan2 during the second, chan3 during the last.</p><p>In the project p counts up and starts again for ever, so the tile in this network keeps replaying. That is expected.</p>` },
          right: { type: "html", content: `<p><strong>The order.</strong> The Phaser's second input is <span class="highlight">stage_order</span>, a Pattern CHOP. A channel does not have to be one number. It can be a short row of them, and a Pattern CHOP makes such a row. With Type set to Ramp, Length 3 and a range from 1 down to 0, its row is 1, 0.5, 0. The Phaser makes one stage for each number in the row, and the highest goes first. Its Output Format is Multi-Channel, which gives each stage its own channel.</p><p><strong>Edge</strong> on the Phaser is 0.5. With these three numbers, that makes each stage take a third of the run, one ending as the next begins. A bigger Edge makes them overlap.</p><p><strong>Using a stage.</strong> The Radius of <span class="highlight">wing_b</span> and <span class="highlight">wing_c</span> is <code>op('stages')['chan1'] / 6</code>: nothing at first, one sixth at the end of stage 1. <span class="highlight">wing_a</span> and <span class="highlight">wing_d</span> use <code>op('stages')['chan3'] / 6</code>, so they grow last.</p>` }
        },
        background: {
          image: "assets/images/net_09_stages.png?v=1",
          aspectRatio: "1920:640",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 10,
        title: "The body of the tile: Rectangle and Multiply TOPs",
        stage: "programming",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>Stage 2 is the square filling in. It is made by multiplying pictures. Multiplying two pictures multiplies their numbers, pixel by pixel. Times 1, white and solid, keeps a pixel. Times 0, black and see-through, removes it.</p><p><span class="highlight">tile_body1</span> is a Rectangle TOP: a plain white square, about half the picture wide.</p><p><span class="highlight">wing_b1</span> is a Circle TOP used as a hole. Its fill is black with Fill Alpha 0, and its border is white and wider than the picture. So it is white everywhere except a round hole in the middle. The hole's radius is:</p><p><code>0.37 * (1 - op('stages')['chan2'])</code></p><p>0.37 is just over the distance from the middle of the square to its corners. At the start of stage 2 the hole swallows the whole square. By the end it has shrunk to nothing.</p><p>A Multiply TOP, <span class="highlight">multiply1</span>, multiplies the square by the hole. The square appears at its corners first and closes in to the middle.</p>` },
          right: { type: "html", content: `<p>Two more Circle TOPs, <span class="highlight">cut_a</span> and <span class="highlight">cut_d</span>, are made the other way round: a white background, with a black see-through circle on the bottom left corner and on the top right.</p><p><span class="highlight">body_cut</span> is a Composite TOP with three inputs: <span class="highlight">multiply1</span>, <span class="highlight">cut_a</span> and <span class="highlight">cut_d</span>. Its Operation is left on Multiply, so each cut takes a round bite out of one corner of the square.</p><p>The bites are where the last two dots, <span class="highlight">wing_a</span> and <span class="highlight">wing_d</span>, grow in stage 3.</p>` }
        },
        background: {
          image: "assets/images/net_10_body.png?v=1",
          aspectRatio: "3187:1063",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 11,
        title: "Baking the animation: Texture 3D TOP",
        stage: "programming",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>There can be tens of thousands of tiles on screen, each at a different point in its growth. Drawing the circles again for every tile would be far too slow. So the animation is drawn <strong>once</strong>, and every frame of it is kept.</p><p>A <span class="highlight">Texture 3D TOP</span> is a stack of pictures, like a flip book. Each page is called a slice. This one, <span class="highlight">tile3d</span>, has 64 slices: slice 0 is the empty tile, slice 63 is the finished one.</p><p>The Constant CHOP <span class="highlight">bake</span> fills it. It has two channels:</p><p><span class="highlight">i</span> is <code>absTime.frame % 64</code><br><span class="highlight">p</span> is <code>(absTime.frame % 64) / 63</code></p><p><code>absTime.frame</code> counts frames since the project opened. <code>% 64</code> makes it wrap: 0, 1, 2 up to 63, then 0 again. So i is the slice number. Dividing by 63, the highest it reaches, squeezes the same count into 0 to 1. That is p. While p draws the tile at each point of its growth, i says which slice to store it in.</p>` },
          right: { type: "html", content: `<p><strong>On the Texture 3D TOP:</strong> Replace Single is on, Replace Index is <code>op('bake')['i']</code> and Cache Size is 64. Each frame it overwrites one slice with the picture coming in. At 60 frames a second the whole flip book is full in about a second.</p><p><strong>What goes in.</strong> Colour and alpha are made separately. The colour is <span class="highlight">tile_comp</span> from section 8. The alpha, how solid each pixel is, comes from <span class="highlight">alpha_src</span>: a second Composite TOP set to Over, with only the four dots and <span class="highlight">body_cut</span> wired in. A Reorder TOP joins them: <span class="highlight">tile_comp</span> in the first input, <span class="highlight">alpha_src</span> in the second, Output Alpha set to Input 2 and Output Alpha Channel set to Luminance, which means brightness.</p><p>So the tile is solid where a dot or the square has grown, and see-through everywhere else. The black arcs are drawn the whole time, but they only show where the square has grown under them.</p><p>An Out TOP after <span class="highlight">tile3d</span> hands the flip book to the top level.</p><p>In the project file, Active on the Texture 3D TOP is off: the flip book is full and does not need writing again. After changing the tile, switch Active on for a second or two to bake it again. Do the same if the tiles are blank when the project opens.</p>` }
        },
        background: {
          image: "assets/images/net_11_bake.png?v=1",
          aspectRatio: "3187:1063",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 12,
        title: "One material for every tile: Constant MAT",
        stage: "programming",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>Back at the top level. A Null TOP, <span class="highlight">null1</span>, is wired to the output of the <span class="highlight">Texture3D</span> box. A <span class="highlight">Constant MAT</span> called <span class="highlight">tile_mat</span> uses it as its Color Map.</p><p>A MAT is a material: it says what a 3D shape looks like when it is drawn. A Constant material is the simplest kind. It shows its picture exactly as it is, with no lighting, so the project needs no lights.</p><p>To paint a picture onto a shape, each point of the shape looks up a place in the picture with two numbers, across and up, called U and V. A 3D texture needs a third, <strong>W</strong>: which slice. W runs from 0, the first slice, to 1, the last.</p><p>So one material holds the whole animation, and each tile only has to bring its own W.</p>` },
          right: { type: "html", content: `<p>Four settings on the material matter. The first two are on its Constant page, the last two on its Common page.</p><ul><li><strong>Filter: Nearest.</strong> A tile shows one slice, not a blend of two.</li><li><strong>Extend W: Hold.</strong> A W past the end stays on the last slice.</li><li><strong>Blending (Transparency): on.</strong> The see-through parts of a tile really are see-through.</li><li><strong>Write Depth Values: off.</strong> Normally the graphics card remembers how near each thing it has drawn is, and refuses to draw anything behind it. A tile's see-through corners would then still block the neighbours they overlap. With this off, nothing blocks anything.</li></ul><p>All five layers use this one material.</p>` }
        },
        background: {
          image: "assets/images/net_12_material.png?v=1",
          aspectRatio: "1448:448",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 13,
        title: "A flat camera: Camera COMP",
        stage: "programming",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>The tiles are flat squares in 3D space, and something has to look at them. That is <span class="highlight">cam1</span>, a Camera COMP at the top level. One camera is shared by all five layers, so their pictures line up exactly.</p><p>A normal camera has perspective: things further away look smaller. That is no use for a flat wall. On the View page, Projection is set to Orthographic, which means no perspective at all. Every tile is seen straight on.</p>` },
          right: { type: "html", content: `<p><strong>Ortho Width</strong> is 1: the camera sees a strip 1 unit wide. <strong>Translate</strong> is 0.5, 0.5, 5: it sits in front of the point 0.5, 0.5, looking straight at it.</p><p>The tile positions made in section 6 run from 0 to 1 across and 0 to 1 up. A camera 1 unit wide, centred on 0.5, sees exactly that square and nothing else.</p><p>This is 3D space, a different ruler from the Fraction units inside a Circle TOP, where 0 was the middle.</p><p>The 5 is only how far back the camera stands. With no perspective it changes nothing you see.</p>` }
        },
        background: {
          image: "assets/images/net_17_camera.png?v=1",
          aspectRatio: "3187:1063",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 14,
        title: "Instancing the tiles: Geometry COMP",
        stage: "programming",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>Back inside <span class="highlight">layer20</span>. Instancing means drawing one shape many times, each copy with its own position, rotation and so on. The graphics card does it in one go, which is why 160 by 160 tiles is not a problem.</p><p>The shape is a flat square: a Rectangle SOP called <span class="highlight">rect</span>. A SOP is an operator that holds a 3D shape. It is wired into a Geometry COMP called <span class="highlight">geo</span>, the operator that gets shapes drawn. A new Geometry COMP has a torus inside. Here that is replaced by an In SOP, which gives <span class="highlight">geo</span> an input on its left side.</p><p>On the Render page of <span class="highlight">geo</span>, Material is <code>../tile_mat</code>.</p><p>On its Instance page, Instancing is on, and the one-pixel-per-tile pictures are plugged in. The Geometry COMP makes one copy of the square for each pixel:</p><ul><li><strong>Translate OP</strong> is <span class="highlight">grid</span>. Translate X is r, Translate Y is g.</li><li><strong>Rotate OP</strong> is <span class="highlight">rot</span>. Rotate Z is r.</li><li><strong>Texture Coord OP</strong>, on the Instance 2 page, is <span class="highlight">frame</span>. W is r.</li></ul><p>r and g mean the red and green numbers of the pixel. Z is the direction pointing out of the screen, so turning around Z spins a tile flat, like a clock hand.</p>` },
          right: { type: "html", content: `<p>So pixel 3 across and 5 up in each picture belongs to the same tile. One picture says where it is, one says how it is turned, one says which slice of the flip book it shows. <span class="highlight">frame</span> is made in the next section.</p><p><strong>The square is twice as big as its cell.</strong> Its Size is <code>2 / op('settings')['res']</code>, but the tiles are only 1 / res apart. That is the overhang from section 8: the tile is the middle half of its picture, and the rest lands on the neighbours.</p><p><strong>Rendering.</strong> A Render TOP turns the tiles into a picture, as seen by the camera from the last section. Its Geometry is <code>geo</code>, its Camera is <code>../cam1</code> and its resolution is 1920 by 1920: square, because the grid is square.</p>` }
        },
        background: {
          image: "assets/images/net_13_instancing.png?v=1",
          aspectRatio: "3187:1063",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 15,
        title: "Growing and dying: Feedback TOP",
        stage: "programming",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>The third picture, <span class="highlight">frame</span>, says how grown each tile is: 0 is nothing, 1 is finished. It starts from the mask.</p><p><strong>One answer per tile.</strong> <span class="highlight">sel_mask</span> is a Select TOP, which fetches a picture from somewhere else. Its TOP is <code>../mask</code>. A Fit TOP, <span class="highlight">sample</span>, shrinks it to half the grid, 10 by 10 for layer20. Its resolution is <code>int(op('settings')['res'] / 2)</code> both ways. A second Fit TOP, <span class="highlight">up</span>, has Output Resolution set to 2X, with both Smoothness settings on Nearest Pixel so nothing is blended. That brings it back to 20 by 20, in blocks of four pixels with the same value.</p><p>So tiles wake up four at a time, and those four cover exactly one tile of the next bigger layer. A big tile is replaced by four small ones, never by half of one.</p><p>A Threshold TOP, <span class="highlight">thresh</span>, then turns grey into yes or no. Its Threshold is <code>op('settings')['thresh']</code>. Brighter than that becomes white, 1. Anything else becomes black, 0.</p><p><strong>Memory.</strong> A tile should grow over time, not jump. So the layer remembers last frame's picture, and every frame each pixel does this:</p><p><code>new = old - death + growth * yes</code></p>` },
          right: { type: "html", content: `<p>A Feedback TOP is what remembers: it gives out the picture some other TOP made last frame. The wiring:</p><ul><li><span class="highlight">thresh</span> goes into <span class="highlight">add_new</span>, a Level TOP whose Opacity is <code>op('settings')['growth']</code>. A yes becomes 0.1.</li><li><span class="highlight">thresh</span> also goes into <span class="highlight">fb</span>, the Feedback TOP. That input only gives it something to start from.</li><li><span class="highlight">fb</span> goes into <span class="highlight">keep</span>, a Math TOP whose Post-Add is <code>-op('settings')['death']</code>. That is "old minus death".</li><li><span class="highlight">add_new</span> and <span class="highlight">keep</span> go into <span class="highlight">sum</span>, a Composite TOP set to Add.</li><li><span class="highlight">sum</span> goes into <span class="highlight">clamp</span>, a Level TOP with Clamp Input set to Clamp [0-1], so the value can never leave 0 to 1.</li><li>On <span class="highlight">fb</span>, Target TOP is <code>clamp</code>. That closes the loop.</li></ul><p>For layer20, growth is 0.1 and death is 0.05. Under the mouse a tile gains 0.05 a frame and is finished in 20 frames. When the mouse leaves it loses 0.05 a frame.</p><p><strong>From 0 to 1 to a slice.</strong> <span class="highlight">clamp</span> goes into a last Math TOP, <span class="highlight">frame</span>, the picture the instancing reads as W. Its Multiply and Post-Add are:</p><p><code>(63 / 64) * (1 - op('settings')['always'])</code><br><code>0.5 / 64 + (63 / 64) * op('settings')['always']</code></p><p>With Always On off, always is 0, and these come to 63/64 and 0.5/64: a small squeeze so that 0 lands inside the first slice and 1 inside the last. With it on, the multiply is 0 and the add is almost 1: every tile gets the last slice, whatever the mask says.</p>` }
        },
        background: {
          image: "assets/images/net_14_growth.png?v=1",
          aspectRatio: "3035:517",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 16,
        title: "Black on white, white on black: Level and Reorder TOPs",
        stage: "art",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>If every layer were white tiles with black arcs, small tiles on top of big ones would merge into a mess. So every other layer is inverted: in layer20 and layer80 the tiles are black with white arcs.</p><p>Inverting has a catch. Where there are no tiles, the render is empty: alpha 0, and colour 0 as well, which is black. Invert the colour and all that empty space turns white.</p><p>So after the Render TOP the layer handles two things separately, the <strong>shape</strong> of its tiles and their <strong>colour</strong>, and multiplies them back together.</p>` },
          right: { type: "html", content: `<p><strong>Shape.</strong> Two Reorder TOPs read <span class="highlight">render</span>. <span class="highlight">alpha1</span> copies its alpha into red, green and blue: white wherever there is a tile, black where there is none. <span class="highlight">alpha</span> copies its brightness into all four numbers. A Composite TOP, <span class="highlight">comp1</span>, set to Brightest, keeps the brighter of the two at every pixel.</p><p><strong>Colour.</strong> <span class="highlight">level1</span> is a Level TOP that also reads <span class="highlight">render</span>. Its Invert is <code>op('settings')['invert']</code>: 1 swaps black and white, 0 does nothing. A Reorder TOP, <span class="highlight">reorder1</span>, then has Output Alpha Channel set to One, making every pixel solid, so only the shape picture decides what is see-through.</p><p><span class="highlight">multiply1</span>, a Multiply TOP, multiplies shape by colour. The colour survives only inside the shape, and the empty space stays empty. That goes to the layer's Out TOP.</p>` }
        },
        background: {
          image: "assets/images/net_15_invert.png?v=1",
          aspectRatio: "2880:960",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 17,
        title: "Stacking the layers: Composite and Fit TOPs",
        stage: "art",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>At the top level, the five layers go into one Composite TOP called <span class="highlight">stack</span>, in order from layer10 to layer160. Its Operation is Under, the opposite of Over: each input goes under the one wired in after it. So the smallest tiles end up on top and the big always-on tiles are at the back.</p><p>A Fit TOP called <span class="highlight">crop</span> turns the square picture into 1920 by 1080. Its Fit is Fit Outside: fill the frame, and let the top and bottom fall off the edge. That is the cut section 3 allowed for.</p><p><span class="highlight">out_final</span> is an Out TOP: the finished picture.</p>` },
          right: { type: "html", content: `<p><strong>Things to change.</strong></p><ul><li>The Threshold of each layer: where each size of tile starts. Closer together gives a tighter spot around the mouse.</li><li>Growth Rate and Death Rate: a low Death Rate leaves a long trail behind the mouse.</li><li>The Radius and Softness of <span class="highlight">mask_circle</span>.</li><li>The tile. Draw anything in <span class="highlight">Texture3D</span> that meets the edges of the middle square in the same places, and every layer changes.</li><li>The mask. Anything that ends in a black and white picture can replace the mouse: a Video Device In TOP for a webcam, a Movie File In TOP for a film, a Kinect TOP for a depth sensor.</li></ul><p>The installation this came from is on the <a href="../../work/shambala-2024/">Shambala 2024 page</a>.</p>` }
        },
        background: {
          image: "assets/images/net_16_output.png?v=1",
          aspectRatio: "3187:1063",
          transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      }
    ]
  }
};

if (typeof window !== 'undefined') {
  window.TutorialContent = TruchetContent;
}
