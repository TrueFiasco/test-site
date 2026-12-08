/**
 * The text of every section. How this file is laid out is in framework/README.md.
 * Section 1 is the overview. Every other section belongs to a stage:
 * "data", "programming" or "art".
 */
const TutorialContent = {
  tutorial: {
    id: "tutorial-id",
    title: "Tutorial title",
    draft: true, // remove when it is finished
    sections: [
      {
        id: 1,
        title: "Overview",
        layout: "split",
        content: {
          left: {
            type: "html",
            content: `
              <p>What this tutorial builds, in two or three sentences.</p>
              <p>What the reader needs to know before starting.</p>
            `
          },
          right: {
            type: "html",
            content: `
              <p><strong>Data:</strong> where the numbers come from.</p>
              <p><strong>Programming:</strong> what turns them into a picture.</p>
              <p><strong>Art:</strong> the look.</p>
            `
          }
        },
        background: {
          needed: "Screenshot: the whole network, with the three stages boxed and labelled Data, Programming and Art."
        }
      },
      {
        id: 2,
        title: "A data section",
        stage: "data",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>One idea per section.</p>` },
          right: { type: "html", content: `<p>Why it is done this way.</p>` }
        },
        background: {
          needed: "Screenshot: the operators this section is about."
          // When the picture exists:
          // image: "assets/images/data_in.png",
          // aspectRatio: "1920:571",
          // transition: { type: "slideRight", offset: { x: 1.0, y: 0 } }
        }
      },
      {
        id: 3,
        title: "A programming section",
        stage: "programming",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>What the code or the network does.</p>` },
          right: { type: "html", content: `<p>The lines that matter.</p>` }
        },
        background: { needed: "Screenshot: the operators this section is about." }
      },
      {
        id: 4,
        title: "An art section",
        stage: "art",
        layout: "split",
        content: {
          left: { type: "html", content: `<p>How the look is finished.</p>` },
          right: { type: "html", content: `<p>What to change to make it your own.</p>` }
        },
        background: { needed: "Screenshot: the operators this section is about." }
      }
    ]
  }
};

if (typeof window !== 'undefined') {
  window.TutorialContent = TutorialContent;
}
