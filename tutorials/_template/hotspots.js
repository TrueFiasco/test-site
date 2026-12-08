/**
 * Clickable points on the section pictures. Each one opens a parameter
 * dialog. Positions run 0 to 1 across and down the picture.
 * Copy an entry from tutorials/tesseract/hotspots.js for a full example.
 */
const TutorialHotspots = {
  // The pixel size of each section's picture, by section id
  imageDimensions: {
    // 2: { width: 1920, height: 571 }
  },

  sections: [
    // {
    //   sectionId: 2,
    //   title: "A data section",
    //   hotspots: [
    //     {
    //       id: "mousein1-params",
    //       position: { x: 0.25, y: 0.40 },
    //       content: {
    //         type: "image",
    //         source: "assets/parameters/mousein1.png",
    //         title: "Mouse In CHOP parameters"
    //       },
    //       behavior: { trigger: "hover", sticky: true, mobileHidden: true }
    //     }
    //   ]
    // }
  ]
};

if (typeof window !== 'undefined') {
  window.TutorialHotspots = TutorialHotspots;
}
