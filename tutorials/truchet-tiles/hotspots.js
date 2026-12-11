/**
 * Clickable points on the section pictures. Each one opens a parameter
 * dialog (changed parameters only). Positions run 0 to 1 across and down the
 * picture, and were computed from each node's place in the network.
 */
const TutorialHotspots = {
  imageDimensions: {
    1: { width: 3187, height: 1063 },
    2: { width: 2880, height: 960 },
    3: { width: 1920, height: 320 },
    4: { width: 3187, height: 1063 },
    5: { width: 3151, height: 1043 },
    6: { width: 3187, height: 1063 },
    7: { width: 1670, height: 320 },
    8: { width: 3187, height: 1063 },
    9: { width: 1920, height: 640 },
    10: { width: 3187, height: 1063 },
    11: { width: 3187, height: 1063 },
    12: { width: 1448, height: 448 },
    13: { width: 3187, height: 1063 },
    14: { width: 3187, height: 1063 },
    15: { width: 3035, height: 517 },
    16: { width: 2880, height: 960 },
    17: { width: 3187, height: 1063 }
  },

  sections: [
    {
      sectionId: 2,
      title: "The mouse as a person",
      hotspots: [
        {
          id: "s2-mouse",
          position: { x: 0.370, y: 0.122 },
          content: { type: "image", source: "assets/parameters/par_mouse.png?v=1", title: "mouse: Mouse In CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s2-mask_circle",
          position: { x: 0.500, y: 0.188 },
          content: { type: "image", source: "assets/parameters/par_mask_circle.png?v=1", title: "mask_circle: Circle TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s2-clock",
          position: { x: 0.370, y: 0.643 },
          content: { type: "image", source: "assets/parameters/par_clock.png?v=1", title: "clock: Constant CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 3,
      title: "A soft mask",
      hotspots: [
        {
          id: "s3-mask_blur1",
          position: { x: 0.305, y: 0.148 },
          content: { type: "image", source: "assets/parameters/par_mask_blur1.png?v=1", title: "mask_blur1: Blur TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s3-noise1",
          position: { x: 0.500, y: 0.148 },
          content: { type: "image", source: "assets/parameters/par_noise1.png?v=1", title: "noise1: Noise TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s3-mask_blur",
          position: { x: 0.695, y: 0.148 },
          content: { type: "image", source: "assets/parameters/par_mask_blur.png?v=1", title: "mask_blur: Blur TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 4,
      title: "Five layers from one component",
      hotspots: [
        {
          id: "s4-layer20",
          position: { x: 0.499, y: 0.376 },
          content: { type: "image", source: "assets/parameters/par_layer20.png?v=1", title: "layer20: Base COMP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 5,
      title: "Six settings per layer",
      hotspots: [
        {
          id: "s5-settings",
          position: { x: 0.300, y: 0.122 },
          content: { type: "image", source: "assets/parameters/par_layer20_settings.png?v=1", title: "settings: Constant CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 6,
      title: "A pixel per tile",
      hotspots: [
        {
          id: "s6-ramp_x",
          position: { x: 0.450, y: 0.380 },
          content: { type: "image", source: "assets/parameters/par_layer20_ramp_x.png?v=1", title: "ramp_x: Ramp TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s6-ramp_y",
          position: { x: 0.450, y: 0.552 },
          content: { type: "image", source: "assets/parameters/par_layer20_ramp_y.png?v=1", title: "ramp_y: Ramp TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s6-grid",
          position: { x: 0.550, y: 0.466 },
          content: { type: "image", source: "assets/parameters/par_layer20_grid.png?v=1", title: "grid: Reorder TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 7,
      title: "Random quarter turns",
      hotspots: [
        {
          id: "s7-noise",
          position: { x: 0.350, y: 0.148 },
          content: { type: "image", source: "assets/parameters/par_layer20_noise.png?v=1", title: "noise: Noise TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s7-quant",
          position: { x: 0.575, y: 0.148 },
          content: { type: "image", source: "assets/parameters/par_layer20_quant.png?v=1", title: "quant: Limit TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s7-rot",
          position: { x: 0.874, y: 0.148 },
          content: { type: "image", source: "assets/parameters/par_layer20_rot.png?v=1", title: "rot: Math TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 8,
      title: "Drawing the tile",
      hotspots: [
        {
          id: "s8-wing_a",
          position: { x: 0.457, y: 0.379 },
          content: { type: "image", source: "assets/parameters/par_Texture3D_wing_a.png?v=1", title: "wing_a: Circle TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s8-wing_b",
          position: { x: 0.457, y: 0.507 },
          content: { type: "image", source: "assets/parameters/par_Texture3D_wing_b.png?v=1", title: "wing_b: Circle TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s8-wing_c",
          position: { x: 0.457, y: 0.635 },
          content: { type: "image", source: "assets/parameters/par_Texture3D_wing_c.png?v=1", title: "wing_c: Circle TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s8-wing_d",
          position: { x: 0.457, y: 0.764 },
          content: { type: "image", source: "assets/parameters/par_Texture3D_wing_d.png?v=1", title: "wing_d: Circle TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s8-arc_a",
          position: { x: 0.457, y: 0.122 },
          content: { type: "image", source: "assets/parameters/par_Texture3D_arc_a.png?v=1", title: "arc_a: Circle TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s8-arc_b",
          position: { x: 0.457, y: 0.250 },
          content: { type: "image", source: "assets/parameters/par_Texture3D_arc_b.png?v=1", title: "arc_b: Circle TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s8-tile_comp",
          position: { x: 0.543, y: 0.250 },
          content: { type: "image", source: "assets/parameters/par_Texture3D_tile_comp.png?v=1", title: "tile_comp: Composite TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 9,
      title: "Three stages from one number",
      hotspots: [
        {
          id: "s9-bake",
          position: { x: 0.288, y: 0.129 },
          content: { type: "image", source: "assets/parameters/par_Texture3D_bake.png?v=1", title: "bake: Constant CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s9-select1",
          position: { x: 0.484, y: 0.129 },
          content: { type: "image", source: "assets/parameters/par_Texture3D_select1.png?v=1", title: "select1: Select CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s9-stage_order",
          position: { x: 0.484, y: 0.519 },
          content: { type: "image", source: "assets/parameters/par_Texture3D_stage_order.png?v=1", title: "stage_order: Pattern CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s9-stages",
          position: { x: 0.712, y: 0.519 },
          content: { type: "image", source: "assets/parameters/par_Texture3D_stages.png?v=1", title: "stages: Phaser CHOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 10,
      title: "The body of the tile",
      hotspots: [
        {
          id: "s10-tile_body1",
          position: { x: 0.371, y: 0.332 },
          content: { type: "image", source: "assets/parameters/par_Texture3D_tile_body1.png?v=1", title: "tile_body1: Rectangle TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s10-wing_b1",
          position: { x: 0.371, y: 0.472 },
          content: { type: "image", source: "assets/parameters/par_Texture3D_wing_b1.png?v=1", title: "wing_b1: Circle TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s10-cut_a",
          position: { x: 0.371, y: 0.613 },
          content: { type: "image", source: "assets/parameters/par_Texture3D_cut_a.png?v=1", title: "cut_a: Circle TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s10-cut_d",
          position: { x: 0.371, y: 0.753 },
          content: { type: "image", source: "assets/parameters/par_Texture3D_cut_d.png?v=1", title: "cut_d: Circle TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s10-alpha_src",
          position: { x: 0.629, y: 0.122 },
          content: { type: "image", source: "assets/parameters/par_Texture3D_alpha_src.png?v=1", title: "alpha_src: Composite TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 11,
      title: "Baking the animation",
      hotspots: [
        {
          id: "s11-reorder1",
          position: { x: 0.416, y: 0.431 },
          content: { type: "image", source: "assets/parameters/par_Texture3D_reorder1.png?v=1", title: "reorder1: Reorder TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s11-tile3d",
          position: { x: 0.566, y: 0.432 },
          content: { type: "image", source: "assets/parameters/par_Texture3D_tile3d.png?v=1", title: "tile3d: Texture 3D TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 12,
      title: "One material for every tile",
      hotspots: [
        {
          id: "s12-tile_mat",
          position: { x: 0.845, y: 0.360 },
          content: { type: "image", source: "assets/parameters/par_tile_mat.png?v=1", title: "tile_mat: Constant MAT" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 13,
      title: "A flat camera",
      hotspots: [
        {
          id: "s13-cam1",
          position: { x: 0.509, y: 0.122 },
          content: { type: "image", source: "assets/parameters/par_cam1.png?v=1", title: "cam1: Camera COMP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 14,
      title: "Instancing the tiles",
      hotspots: [
        {
          id: "s14-rect",
          position: { x: 0.450, y: 0.466 },
          content: { type: "image", source: "assets/parameters/par_layer20_rect.png?v=1", title: "rect: Rectangle SOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s14-geo",
          position: { x: 0.571, y: 0.363 },
          content: { type: "image", source: "assets/parameters/par_layer20_geo.png?v=1", title: "geo: Geometry COMP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s14-render",
          position: { x: 0.723, y: 0.466 },
          content: { type: "image", source: "assets/parameters/par_layer20_render.png?v=1", title: "render: Render TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 15,
      title: "Growing and dying",
      hotspots: [
        {
          id: "s15-sel_mask",
          position: { x: 0.066, y: 0.135 },
          content: { type: "image", source: "assets/parameters/par_layer20_sel_mask.png?v=1", title: "sel_mask: Select TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s15-sample",
          position: { x: 0.164, y: 0.135 },
          content: { type: "image", source: "assets/parameters/par_layer20_sample.png?v=1", title: "sample: Fit TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s15-up",
          position: { x: 0.262, y: 0.135 },
          content: { type: "image", source: "assets/parameters/par_layer20_up.png?v=1", title: "up: Fit TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s15-thresh",
          position: { x: 0.361, y: 0.135 },
          content: { type: "image", source: "assets/parameters/par_layer20_thresh.png?v=1", title: "thresh: Threshold TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s15-fb",
          position: { x: 0.476, y: 0.520 },
          content: { type: "image", source: "assets/parameters/par_layer20_fb.png?v=1", title: "fb: Feedback TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s15-keep",
          position: { x: 0.574, y: 0.520 },
          content: { type: "image", source: "assets/parameters/par_layer20_keep.png?v=1", title: "keep: Math TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s15-add_new",
          position: { x: 0.574, y: 0.135 },
          content: { type: "image", source: "assets/parameters/par_layer20_add_new.png?v=1", title: "add_new: Level TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s15-sum",
          position: { x: 0.705, y: 0.328 },
          content: { type: "image", source: "assets/parameters/par_layer20_sum.png?v=1", title: "sum: Composite TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s15-clamp",
          position: { x: 0.804, y: 0.328 },
          content: { type: "image", source: "assets/parameters/par_layer20_clamp.png?v=1", title: "clamp: Level TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s15-frame",
          position: { x: 0.935, y: 0.328 },
          content: { type: "image", source: "assets/parameters/par_layer20_frame.png?v=1", title: "frame: Math TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 16,
      title: "Black on white, white on black",
      hotspots: [
        {
          id: "s16-alpha",
          position: { x: 0.305, y: 0.122 },
          content: { type: "image", source: "assets/parameters/par_layer20_alpha.png?v=1", title: "alpha: Reorder TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s16-alpha1",
          position: { x: 0.305, y: 0.383 },
          content: { type: "image", source: "assets/parameters/par_layer20_alpha1.png?v=1", title: "alpha1: Reorder TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s16-comp1",
          position: { x: 0.457, y: 0.383 },
          content: { type: "image", source: "assets/parameters/par_layer20_comp1.png?v=1", title: "comp1: Composite TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s16-level1",
          position: { x: 0.457, y: 0.643 },
          content: { type: "image", source: "assets/parameters/par_layer20_level1.png?v=1", title: "level1: Level TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s16-reorder1",
          position: { x: 0.587, y: 0.643 },
          content: { type: "image", source: "assets/parameters/par_layer20_reorder1.png?v=1", title: "reorder1: Reorder TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    },
    {
      sectionId: 17,
      title: "Stacking the layers",
      hotspots: [
        {
          id: "s17-stack",
          position: { x: 0.495, y: 0.667 },
          content: { type: "image", source: "assets/parameters/par_stack.png?v=1", title: "stack: Composite TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        },
        {
          id: "s17-crop",
          position: { x: 0.571, y: 0.667 },
          content: { type: "image", source: "assets/parameters/par_crop.png?v=1", title: "crop: Fit TOP" },
          behavior: { trigger: "hover", sticky: true, mobileHidden: true }
        }
      ]
    }
  ]
};

if (typeof window !== 'undefined') {
  window.TutorialHotspots = TutorialHotspots;
}
