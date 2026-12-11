/**
 * Clickable points on the section pictures. Each one opens a parameter
 * dialog (changed parameters only). Positions run 0 to 1 across and down the
 * picture, and were computed from each node's place in the network.
 */
const TutorialHotspots = {
  imageDimensions: {
    1: { width: 3614, height: 1077 },
    2: { width: 2624, height: 782 },
    3: { width: 3321, height: 990 },
    5: { width: 2050, height: 630 },
    6: { width: 3622, height: 1220 },
    7: { width: 3614, height: 1077 },
    8: { width: 3614, height: 1077 },
    9: { width: 3403, height: 1014 },
    10: { width: 3614, height: 1077 },
    11: { width: 2931, height: 873 },
    12: { width: 3614, height: 1077 },
    13: { width: 3614, height: 1077 }
  },

  sections: [
    {
      sectionId: 2,
      title: "The grid in four numbers",
      hotspots: [
        {
          id: "s2-constant1",
          position: { x: 0.263, y: 0.646 },
          content: { type: "image", source: "assets/parameters/data_constant1.png?v=9", title: "constant1: Constant CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s2-select1",
          position: { x: 0.402, y: 0.114 },
          content: { type: "image", source: "assets/parameters/data_select1.png?v=9", title: "select1: Select CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s2-select2",
          position: { x: 0.402, y: 0.380 },
          content: { type: "image", source: "assets/parameters/data_select2.png?v=9", title: "select2: Select CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 3,
      title: "Scale and aspect",
      hotspots: [
        {
          id: "s3-math1",
          position: { x: 0.323, y: 0.510 },
          content: { type: "image", source: "assets/parameters/data_math1.png?v=9", title: "math1: Math CHOP: aspect" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s3-math2",
          position: { x: 0.323, y: 0.300 },
          content: { type: "image", source: "assets/parameters/data_math2.png?v=9", title: "math2: Math CHOP: inverse" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s3-select3",
          position: { x: 0.417, y: 0.090 },
          content: { type: "image", source: "assets/parameters/data_select3.png?v=9", title: "select3: Select CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s3-select4",
          position: { x: 0.417, y: 0.300 },
          content: { type: "image", source: "assets/parameters/data_select4.png?v=9", title: "select4: Select CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s3-math3",
          position: { x: 0.542, y: 0.510 },
          content: { type: "image", source: "assets/parameters/data_math3.png?v=9", title: "math3: Math CHOP: divide" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 5,
      title: "Your text as a table",
      hotspots: [
        {
          id: "s5-table1",
          position: { x: 0.151, y: 0.666 },
          content: { type: "image", source: "assets/parameters/text3d_table1.png?v=21", title: "table1: Table DAT" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s5-info1",
          position: { x: 0.386, y: 0.129 },
          content: { type: "image", source: "assets/parameters/text3d_info1.png?v=9", title: "info1: Info CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s5-chopexec1",
          position: { x: 0.715, y: 0.527 },
          content: { type: "image", source: "assets/parameters/text3d_chopexec1.png?v=9", title: "chopexec1: CHOP Execute DAT" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s5-rename1",
          position: { x: 0.554, y: 0.129 },
          content: { type: "image", source: "assets/parameters/text3d_rename1.png?v=9", title: "rename1: Rename CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 6,
      title: "One character per slice",
      hotspots: [
        {
          id: "s6-text1",
          position: { x: 0.786, y: 0.670 },
          content: { type: "image", source: "assets/parameters/text3d_text1.png?v=9", title: "text1: Text TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s6-tex3d1",
          position: { x: 0.913, y: 0.698 },
          content: { type: "image", source: "assets/parameters/text3d_tex3d1.png?v=9", title: "tex3d1: Texture 3D TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s6-trigger2",
          position: { x: 0.722, y: 0.132 },
          content: { type: "image", source: "assets/parameters/text3d_trigger2.png?v=9", title: "trigger2: Trigger CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s6-delay1",
          position: { x: 0.627, y: 0.132 },
          content: { type: "image", source: "assets/parameters/text3d_delay1.png?v=9", title: "delay1: Delay CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s6-info2",
          position: { x: 0.627, y: 0.321 },
          content: { type: "image", source: "assets/parameters/text3d_info2.png?v=9", title: "info2: Info CHOP: number of rows" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s6-math1",
          position: { x: 0.722, y: 0.321 },
          content: { type: "image", source: "assets/parameters/text3d_math1.png?v=9", title: "math1: Math CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s6-math4",
          position: { x: 0.818, y: 0.227 },
          content: { type: "image", source: "assets/parameters/text3d_math4.png?v=9", title: "math4: Math CHOP: multiply" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 7,
      title: "A pixel per cell",
      hotspots: [
        {
          id: "s7-constant1",
          position: { x: 0.150, y: 0.106 },
          content: { type: "image", source: "assets/parameters/programming_uv_grid_constant1.png?v=9", title: "constant1: Constant CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s7-ramp1",
          position: { x: 0.299, y: 0.376 },
          content: { type: "image", source: "assets/parameters/programming_uv_grid_ramp1.png?v=9", title: "ramp1: Ramp TOP: horizontal" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s7-ramp2",
          position: { x: 0.299, y: 0.640 },
          content: { type: "image", source: "assets/parameters/programming_uv_grid_ramp2.png?v=9", title: "ramp2: Ramp TOP: vertical" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s7-math1",
          position: { x: 0.403, y: 0.326 },
          content: { type: "image", source: "assets/parameters/programming_uv_grid_math1.png?v=9", title: "math1: Math TOP: floor" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s7-math2",
          position: { x: 0.493, y: 0.340 },
          content: { type: "image", source: "assets/parameters/programming_uv_grid_math2.png?v=9", title: "math2: Math TOP: divide" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s7-math3",
          position: { x: 0.403, y: 0.590 },
          content: { type: "image", source: "assets/parameters/programming_uv_grid_math3.png?v=9", title: "math3: Math TOP: floor" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s7-math4",
          position: { x: 0.493, y: 0.590 },
          content: { type: "image", source: "assets/parameters/programming_uv_grid_math4.png?v=9", title: "math4: Math TOP: divide" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s7-reorder1",
          position: { x: 0.582, y: 0.490 },
          content: { type: "image", source: "assets/parameters/programming_uv_grid_reorder1.png?v=9", title: "reorder1: Reorder TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 8,
      title: "Patterns that pick a character",
      hotspots: [
        {
          id: "s8-uv_grid",
          position: { x: 0.276, y: 0.651 },
          content: { type: "image", source: "assets/parameters/programming_uv_grid.png?v=9", title: "UV_grid: UV_grid: the Res parameter" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s8-ramp1",
          position: { x: 0.389, y: 0.693 },
          content: { type: "image", source: "assets/parameters/programming_ramp1.png?v=9", title: "ramp1: Ramp TOP: horizontal" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s8-ramp2",
          position: { x: 0.389, y: 0.825 },
          content: { type: "image", source: "assets/parameters/programming_ramp2.png?v=9", title: "ramp2: Ramp TOP: vertical" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s8-math2",
          position: { x: 0.437, y: 0.693 },
          content: { type: "image", source: "assets/parameters/programming_math2.png?v=9", title: "math2: Math TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s8-math3",
          position: { x: 0.437, y: 0.825 },
          content: { type: "image", source: "assets/parameters/programming_math3.png?v=9", title: "math3: Math TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s8-comp3",
          position: { x: 0.484, y: 0.798 },
          content: { type: "image", source: "assets/parameters/programming_comp3.png?v=9", title: "comp3: Composite TOP: Add" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s8-pointtransform1",
          position: { x: 0.389, y: 0.533 },
          content: { type: "image", source: "assets/parameters/programming_pointtransform1.png?v=9", title: "pointtransform1: Point Transform TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s8-noise1",
          position: { x: 0.437, y: 0.533 },
          content: { type: "image", source: "assets/parameters/programming_noise1.png?v=9", title: "noise1: Noise TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s8-switch1",
          position: { x: 0.547, y: 0.798 },
          content: { type: "image", source: "assets/parameters/programming_switch1.png?v=9", title: "switch1: Switch TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s8-select1",
          position: { x: 0.263, y: 0.056 },
          content: { type: "image", source: "assets/parameters/programming_select1.png?v=9", title: "select1: Select CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s8-select2",
          position: { x: 0.263, y: 0.162 },
          content: { type: "image", source: "assets/parameters/programming_select2.png?v=9", title: "select2: Select CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 9,
      title: "Position and character in one texture",
      hotspots: [
        {
          id: "s9-limit1",
          position: { x: 0.586, y: 0.788 },
          content: { type: "image", source: "assets/parameters/programming_limit1.png?v=9", title: "limit1: Limit TOP: quantize" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s9-math1",
          position: { x: 0.352, y: 0.337 },
          content: { type: "image", source: "assets/parameters/programming_math1.png?v=9", title: "math1: Math TOP: range" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s9-reorder1",
          position: { x: 0.670, y: 0.788 },
          content: { type: "image", source: "assets/parameters/programming_reorder1.png?v=9", title: "reorder1: Reorder TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 10,
      title: "Instancing the rectangles",
      hotspots: [
        {
          id: "s10-transform1",
          position: { x: 0.358, y: 0.366 },
          content: { type: "image", source: "assets/parameters/render_transform1.png?v=9", title: "transform1: Transform SOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s10-geo1",
          position: { x: 0.506, y: 0.311 },
          content: { type: "image", source: "assets/parameters/render_geo1.png?v=9", title: "geo1: Geometry COMP: instancing" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s10-select3",
          position: { x: 0.429, y: 0.775 },
          content: { type: "image", source: "assets/parameters/render_select3.png?v=9", title: "select3: Select TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s10-select2",
          position: { x: 0.297, y: 0.093 },
          content: { type: "image", source: "assets/parameters/render_select2.png?v=9", title: "select2: Select CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 11,
      title: "The material and the camera",
      hotspots: [
        {
          id: "s11-constant2",
          position: { x: 0.462, y: 0.704 },
          content: { type: "image", source: "assets/parameters/render_constant2.png?v=9", title: "constant2: Constant MAT" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s11-select1",
          position: { x: 0.287, y: 0.704 },
          content: { type: "image", source: "assets/parameters/render_select1.png?v=9", title: "select1: Select TOP: the 3D texture" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s11-cam1",
          position: { x: 0.470, y: 0.089 },
          content: { type: "image", source: "assets/parameters/render_cam1.png?v=9", title: "cam1: Camera COMP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s11-render1",
          position: { x: 0.613, y: 0.451 },
          content: { type: "image", source: "assets/parameters/render_render1.png?v=9", title: "render1: Render TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 12,
      title: "Explore: a sphere of letters",
      hotspots: [
        {
          id: "s12-sprinkle1",
          position: { x: 0.338, y: 0.838 },
          content: { type: "image", source: "assets/parameters/base1_sprinkle1.png?v=9", title: "sprinkle1: Sprinkle SOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s12-sopto1",
          position: { x: 0.443, y: 0.489 },
          content: { type: "image", source: "assets/parameters/base1_sopto1.png?v=9", title: "sopto1: SOP to CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s12-chopto1",
          position: { x: 0.491, y: 0.486 },
          content: { type: "image", source: "assets/parameters/base1_chopto1.png?v=9", title: "chopto1: CHOP to TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s12-noise1",
          position: { x: 0.542, y: 0.584 },
          content: { type: "image", source: "assets/parameters/base1_noise1.png?v=9", title: "noise1: Noise TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s12-reorder1",
          position: { x: 0.604, y: 0.481 },
          content: { type: "image", source: "assets/parameters/base1_reorder1.png?v=9", title: "reorder1: Reorder TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s12-geo1",
          position: { x: 0.649, y: 0.283 },
          content: { type: "image", source: "assets/parameters/base1_geo1.png?v=9", title: "geo1: Geometry COMP: instancing" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s12-constant2",
          position: { x: 0.645, y: 0.740 },
          content: { type: "image", source: "assets/parameters/base1_constant2.png?v=9", title: "constant2: Constant MAT" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 13,
      title: "Explore: the glitch",
      hotspots: [
        {
          id: "s13-math6",
          position: { x: 0.166, y: 0.282 },
          content: { type: "image", source: "assets/parameters/programming_glitch_math6.png?v=9", title: "math6: Math TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s13-limit1",
          position: { x: 0.448, y: 0.382 },
          content: { type: "image", source: "assets/parameters/programming_glitch_limit1.png?v=9", title: "limit1: Limit TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s13-noise2",
          position: { x: 0.263, y: 0.432 },
          content: { type: "image", source: "assets/parameters/programming_glitch_noise2.png?v=9", title: "noise2: Noise TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s13-noise3",
          position: { x: 0.211, y: 0.681 },
          content: { type: "image", source: "assets/parameters/programming_glitch_noise3.png?v=9", title: "noise3: Noise TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    }
  ]
};

if (typeof window !== 'undefined') {
  window.TutorialHotspots = TutorialHotspots;
}
