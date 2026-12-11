import { generateSentence } from "./../../lib/text";
import {
  expectTextIncludesOrderedLines,
  getIdContent,
} from "test/support/commands";

describe("RichEditor", () => {
  beforeEach(() => {
    cy.visit(getIdContent("input-elements-richeditor--default"));
  });

  const sentences = generateSentence({
    minLen: 30,
    maxLen: 40,
    seed: 12345,
  });

  context("toolbar position", () => {
    context("when given top", () => {
      it("renders toolbar on the top", () => {
        cy.findByLabelText("toolbar-content").should("have.css", "top", "0px");
        cy.findByRole("textbox")
          .should("have.css", "min-height", "200px")
          .and("have.css", "padding-top", "8px");
      });
    });

    context("when given bottom", () => {
      it("renders toolbar on the bottom", () => {
        cy.visit(
          getIdContent("input-elements-richeditor--toolbar-position-bottom")
        );
        cy.findByLabelText("toolbar-content").should(
          "have.css",
          "bottom",
          "0px"
        );
        cy.findByRole("textbox")
          .should("have.css", "min-height", "200px")
          .and("have.css", "padding-bottom", "8px");
      });
    });
  });

  context("ref", () => {
    context(".insertMarkdownContent", () => {
      it("renders content on editor", () => {
        cy.findByText("Markdown Example").click();
        const contentHTML = `<p><h3>Hello there!</h3><p>${sentences}</p>
<p>This is ordered list</p>
<ol>
<li><input type="checkbox" class="coneto-checkbox-wrapper" contenteditable="false" data-checked="false" style="cursor: pointer;"> test</li>
<li><input type="checkbox" class="coneto-checkbox-wrapper" contenteditable="false" data-checked="true" style="cursor: pointer;"> test</li>
</ol>
<p>This is unordered list</p>
<ul>
<li>test</li>
<li>test</li>
</ul>
</p>`;
        cy.findAllByRole("textbox").eq(0).should("contain.html", contentHTML);
        cy.findByLabelText("toolbar-print").click();

        cy.get("pre")
          .invoke("text")
          .then((text) => {
            expectTextIncludesOrderedLines(text, [
              "### Hello there!",
              `${sentences}`,
              "",
              "This is ordered list",
              "1. [ ] test",
              "2. [x] test",
              "",
              "This is unordered list",
              "* test",
              "* test",
            ]);
          });
      });
    });

    context(".insertPlainText", () => {
      it("renders content on editor", () => {
        cy.findByText("Sender Name").dblclick();
        cy.findByText("Sender Email").dblclick();

        cy.findByRole("textbox")
          .invoke("text")
          .then((txt) => {
            expect(txt.replace(/\u00A0/g, " ")).to.contain(
              "Sender Name Sender Name Sender Email Sender Email"
            );
          });

        cy.findByLabelText("toolbar-print").click();

        cy.get("pre")
          .invoke("text")
          .then((text) => {
            expectTextIncludesOrderedLines(text, [
              "Sender Name Sender Name Sender Email Sender Email",
            ]);
          });
      });
    });

    context("when pressing character", () => {
      context("when clicking", () => {
        it("renders content on editor", () => {
          cy.findByRole("textbox").type("Hello, my name is ");
          cy.findByText("Sender Name").click();
          cy.findByRole("textbox").type(
            ", May I confirm if this is your email address?"
          );

          cy.findByRole("textbox")
            .invoke("text")
            .then((txt) => {
              expect(txt.replace(/\u00A0/g, " ")).to.contain(
                "Hello, my name is Sender Name, May I confirm if this is your email address?"
              );
            });
        });
      });
    });
  });

  context("search", () => {
    it("finds text and code with ctrl+f, stepping on enter", () => {
      cy.visit(getIdContent("input-elements-richeditor--search"));
      cy.findAllByLabelText("rich-editor-code").should("have.length", 1);
      cy.findByLabelText("rich-editor-content").realClick();
      cy.realPress(["Control", "f"]);
      cy.findByLabelText("rich-editor-search-input")
        .should("be.focused")
        .type("apple");
      cy.findByLabelText("rich-editor-search-count").should(
        "have.text",
        "0 / 6"
      );

      cy.realPress("Enter");
      cy.findByLabelText("rich-editor-search-count").should(
        "have.text",
        "1 / 6"
      );
      cy.realPress("Escape");
      cy.findByLabelText("rich-editor-search").should("not.exist");
    });
  });

  context("heading menu", () => {
    context("when picking a heading", () => {
      it("keeps the caret in the editor, so typing goes on in the heading", () => {
        cy.findByRole("textbox").click().type("{moveToEnd}{enter}Hello");
        // real presses, so focus moves to the menu as a mouse moves it
        cy.findByLabelText("rich-editor-toolbar-heading-menu").realClick();
        cy.findByText("Heading 1").realClick();

        cy.findByRole("textbox").should("be.focused");
        cy.window().then((win) => {
          const anchor = win.getSelection()?.anchorNode;
          const at = anchor instanceof Element ? anchor : anchor?.parentElement;
          expect(at?.closest("h1"), "caret inside the new heading").to.exist;
        });
        cy.realType(" world");
        cy.get("h1").last().should("have.text", "Hello world");
      });
    });
  });

  context("mode", () => {
    context("when given default (text-editor)", () => {
      it("renders normal component", () => {
        cy.visit(getIdContent("input-elements-richeditor--default"));
        cy.findByLabelText("toolbar-content").should("have.css", "top", "0px");
        cy.findByRole("textbox")
          .should("have.css", "min-height", "200px")
          .and("have.css", "padding-top", "8px");
      });
    });

    context("when given page-editor", () => {
      it("renders toolbar on the top", () => {
        // ensure the viewport is consistent with the page editor mode
        cy.viewport(1280, 800);
        cy.visit(getIdContent("input-elements-richeditor--page-editor"));
        cy.findByLabelText("toolbar-content").should("have.css", "top", "0px");
        cy.findByLabelText("rich-editor-wrapper")
          .should("not.have.css", "border", "1px solid #ececec")
          .and("not.have.css", "box-shadow", "0 1px 4px -3px #5b5b5b");
        cy.findByRole("textbox")
          .should("have.css", "min-height", "800px")
          .and("have.css", "padding-top", "45px");
        cy.findByRole("textbox")
          .should("have.css", "max-height", "800px")
          .and("have.css", "padding-top", "45px");
      });
    });

    context("when given view-only", () => {
      beforeEach(() => {
        cy.visit(getIdContent("input-elements-richeditor--view-only"));
      });

      it("should not render the toolbar", () => {
        cy.findByLabelText("toolbar-content").should("not.exist");
      });

      it("should render same value in the editor and <pre> element", () => {
        cy.findByLabelText("rich-editor-content")
          .should("have.css", "padding", "12px")
          .and("have.css", "user-select", "text");
        cy.findByLabelText("rich-editor-content").should(
          "have.css",
          "caret-color",
          "rgba(0, 0, 0, 0)"
        );

        // On this element same state value between text editor and element pre without print
        cy.get("pre")
          .invoke("text")
          .then((text) => {
            expectTextIncludesOrderedLines(text, [
              "### Hello there!",
              `${sentences}`,
              "",
              "This is ordered list",
              "1. [ ] test",
              "2. [x] test",
              "",
              "This is unordered list",
              "* test",
              "* test",
            ]);
          });
      });

      context("when drag content", () => {
        beforeEach(() => {
          cy.visit(getIdContent("input-elements-richeditor--view-only"));
        });
        context("when pressing any character", () => {
          it("renders without change value", () => {
            cy.findByLabelText("rich-editor-content").type(
              "{selectall}{backspace}test 123"
            );

            // On this element value same from editor without print
            cy.get("pre")
              .invoke("text")
              .then((text) => {
                expectTextIncludesOrderedLines(text, [
                  "### Hello there!",
                  `${sentences}`,
                  "",
                  "This is ordered list",
                  "1. [ ] test",
                  "2. [x] test",
                  "",
                  "This is unordered list",
                  "* test",
                  "* test",
                ]);
              });
          });
        });
      });

      context("when have checkboxes", () => {
        it("renders with correct state and can't be clicked", () => {
          cy.get("input[type='checkbox']")
            .eq(0)
            .should("have.css", "pointer-events", "none")
            .and("have.prop", "checked", false);
          cy.get("input[type='checkbox']")
            .eq(1)
            .should("have.css", "pointer-events", "none")
            .and("have.prop", "checked", true);
        });
      });
    });
  });

  context("bold", () => {
    context("when pressed after selecting the whole word", () => {
      it("renders the text in bold", () => {
        cy.findByRole("textbox").should("exist").click().type("Hello World");
        cy.findByRole("textbox").should("contain.text", "Hello World");

        cy.findByRole("textbox").type("{selectall}");

        cy.findByLabelText("rich-editor-toolbar-bold")
          .click()
          .should("have.css", "background-color", "rgb(207, 207, 207)")
          .and(
            "have.css",
            "box-shadow",
            "rgba(0, 0, 0, 0.2) 0px 0.5px 4px 0px inset, rgb(207, 207, 207) 0px -0.5px 0.5px 0px inset"
          );
      });
    });

    context("when caret inside a word and given", () => {
      it("renders text with bold style (only on 1 word)", () => {
        cy.findByRole("textbox")
          .should("exist")
          .click()
          .type("Hello World{leftarrow}{leftarrow}");
        cy.findByRole("textbox").should("contain.text", "Hello World");

        cy.findByLabelText("rich-editor-toolbar-bold")
          .click()
          .should("have.css", "background-color", "rgb(207, 207, 207)")
          .and(
            "have.css",
            "box-shadow",
            "rgba(0, 0, 0, 0.2) 0px 0.5px 4px 0px inset, rgb(207, 207, 207) 0px -0.5px 0.5px 0px inset"
          );
        cy.findByLabelText("toolbar-print").click();

        cy.findByRole("textbox").then(($el) => {
          const sel = $el[0].ownerDocument.getSelection();
          const node = sel?.anchorNode;
          const offset = sel?.anchorOffset;

          expect(node?.nodeType).to.eq(Node.TEXT_NODE);
          expect(node?.textContent).to.eq("World");

          expect(offset).to.eq(3);
        });

        cy.get("pre")
          .invoke("text")
          .then((text) => {
            expectTextIncludesOrderedLines(text, ["Hello **World**"]);
          });
      });
    });

    context("when pressed while cursor is within a word", () => {
      it("renders the word in bold", () => {
        cy.findByRole("textbox")
          .should("exist")
          .click()
          .type("Hello World{leftarrow}{leftarrow}");
        cy.findByRole("textbox").should("contain.text", "Hello World");

        cy.findByLabelText("rich-editor-toolbar-bold").click();
        cy.findByLabelText("toolbar-print").click();

        cy.findByRole("textbox").then(($el) => {
          const sel = $el[0].ownerDocument.getSelection();
          const node = sel?.anchorNode;
          const offset = sel?.anchorOffset;

          expect(node?.nodeType).to.eq(Node.TEXT_NODE);
          expect(node?.textContent).to.eq("World");

          expect(offset).to.eq(3);
        });

        cy.get("pre")
          .invoke("text")
          .then((text) => {
            expectTextIncludesOrderedLines(text, ["Hello **World**"]);
          });
      });
    });
  });

  context("when pressing enter at the end of bold text", () => {
    it("opens a full height line", () => {
      cy.findByRole("textbox").click().type("Plain{enter}{ctrl}b");
      cy.findByRole("textbox").type("Bold{enter}");

      cy.findByRole("textbox")
        .find("p")
        .then(($paragraphs) => {
          const plainLine = $paragraphs[0].getBoundingClientRect().height;
          const newLine = $paragraphs[2].getBoundingClientRect().height;

          expect(newLine).to.eq(plainLine);
        });
    });
  });

  context("when pressing enter in a centered paragraph", () => {
    beforeEach(() => {
      cy.findByRole("textbox").click().type("Centered");
      cy.findByLabelText("rich-editor-toolbar-align-center").click();
    });

    it("centers the new paragraph", () => {
      cy.findByRole("textbox").type("{moveToEnd}{enter}Next");

      cy.findByText("Next").should("have.css", "text-align", "center");
    });

    it("centers both halves of a split paragraph", () => {
      cy.findByRole("textbox").type("{moveToEnd}{leftArrow}{leftArrow}{enter}");

      cy.findByText("Center").should("have.css", "text-align", "center");
      cy.findByText("ed").should("have.css", "text-align", "center");
    });
  });

  context("italic", () => {
    context("when pressed after selecting the whole word", () => {
      it("renders the text in italic", () => {
        cy.findByRole("textbox").should("exist").click().type("Hello World");
        cy.findByRole("textbox").should("contain.text", "Hello World");

        cy.findByRole("textbox").type("{selectall}");

        cy.findByLabelText("rich-editor-toolbar-italic")
          .click()
          .should("have.css", "background-color", "rgb(207, 207, 207)")
          .and(
            "have.css",
            "box-shadow",
            "rgba(0, 0, 0, 0.2) 0px 0.5px 4px 0px inset, rgb(207, 207, 207) 0px -0.5px 0.5px 0px inset"
          );
      });
    });

    context("when between word and given", () => {
      it("renders text with italic style (only on 1 word)", () => {
        cy.findByRole("textbox")
          .should("exist")
          .click()
          .type("Hello World{leftarrow}");
        cy.findByRole("textbox").should("contain.text", "Hello World");

        cy.findByLabelText("rich-editor-toolbar-italic")
          .click()
          .should("have.css", "background-color", "rgb(207, 207, 207)")
          .and(
            "have.css",
            "box-shadow",
            "rgba(0, 0, 0, 0.2) 0px 0.5px 4px 0px inset, rgb(207, 207, 207) 0px -0.5px 0.5px 0px inset"
          );
        cy.findByLabelText("toolbar-print").click();

        cy.findByRole("textbox").then(($el) => {
          const sel = $el[0].ownerDocument.getSelection();
          const node = sel?.anchorNode;
          const offset = sel?.anchorOffset;

          expect(node?.nodeType).to.eq(Node.TEXT_NODE);
          expect(node?.textContent).to.eq("World");

          expect(offset).to.eq(4);
        });

        cy.get("pre")
          .invoke("text")
          .then((text) => {
            expectTextIncludesOrderedLines(text, ["Hello _World_"]);
          });
      });
    });

    context("when pressed while cursor is within a word", () => {
      it("renders the text in italic", () => {
        cy.findByRole("textbox")
          .should("exist")
          .click()
          .type("Hello World{leftarrow}");
        cy.findByRole("textbox").should("contain.text", "Hello World");

        cy.findByLabelText("rich-editor-toolbar-italic").click();
        cy.findByLabelText("toolbar-print").click();

        cy.findByRole("textbox").then(($el) => {
          const sel = $el[0].ownerDocument.getSelection();
          const node = sel?.anchorNode;
          const offset = sel?.anchorOffset;

          expect(node?.nodeType).to.eq(Node.TEXT_NODE);
          expect(node?.textContent).to.eq("World");

          expect(offset).to.eq(4);
        });

        cy.get("pre")
          .invoke("text")
          .then((text) => {
            expectTextIncludesOrderedLines(text, ["Hello _World_"]);
          });
      });
    });
  });

  context("ordered list", () => {
    context("when type and given", () => {
      it("render text with ordered list", () => {
        cy.findByRole("textbox").click().type("Item 1");
        cy.findByRole("textbox").type("{selectall}");

        cy.findByLabelText("rich-editor-toolbar-ordered-list").click();
        cy.findByRole("textbox").find("ol").should("exist");
      });
    });

    context("when type and delete on centered text", () => {
      it("render merge ordered list", () => {
        cy.findByRole("textbox")
          .click()
          .type("1. Test 1{enter}")
          .type("Test 2{enter}")
          .type("Test 3");

        cy.findByText("Test 2").type(
          "{backspace}{backspace}{backspace}{backspace}{backspace}{backspace}{backspace}"
        );

        cy.findByText("Test 2").should("not.exist");
        cy.findByLabelText("toolbar-print").click();

        cy.get("pre")
          .invoke("text")
          .then((text) => {
            expectTextIncludesOrderedLines(text, ["1. Test 1", "2. Test 3"]);
          });
      });
    });
  });

  context("unordered list", () => {
    context("when type and given", () => {
      it("render text with unordered list", () => {
        cy.findByRole("textbox").click().type("Bullet Point");
        cy.findByRole("textbox").type("{selectall}");

        cy.findByLabelText("rich-editor-toolbar-unordered-list").click();
        cy.findByRole("textbox").find("ul").should("exist");
      });
    });

    context(
      "when type, press enter (not using unordered) and ensure the structure",
      () => {
        it("render text with unordered list and normal text", () => {
          cy.findByRole("textbox").click().type("- Bullet Point{enter}{enter}");
          cy.findByRole("textbox").click().type("Normal Point");
          cy.findByLabelText("toolbar-print").click();

          cy.get("pre")
            .invoke("text")
            .then((text) => {
              expectTextIncludesOrderedLines(text, [
                "* Bullet Point",
                "Normal Point",
              ]);
            });
        });
      }
    );

    context("when type and delete on centered text", () => {
      it("render merge unordered list", () => {
        cy.findByRole("textbox")
          .click()
          .type("- Test 1{enter}")
          .type("Test 2{enter}")
          .type("Test 3");

        cy.findByText("Test 2").type(
          "{backspace}{backspace}{backspace}{backspace}{backspace}{backspace}{backspace}"
        );

        cy.findByText("Test 2").should("not.exist");
      });
    });
  });

  context("checkbox", () => {
    context("when given and click with toolbar", () => {
      it("render checked value", () => {
        cy.findByLabelText("rich-editor-toolbar-checkbox").click();
        cy.findByRole("textbox").click().type("Task 1 ");
        cy.get("input[type='checkbox']").check().should("be.checked");
      });

      it("render unchecked value", () => {
        cy.findByLabelText("rich-editor-toolbar-checkbox").click();
        cy.findByRole("textbox").click().type("Task 2 ");
        cy.get("input[type='checkbox']").uncheck().should("not.be.checked");
      });
    });

    context("when type [ ]", () => {
      it("render unchecked value", () => {
        cy.findByRole("textbox").click().type("[ ] checkbox value");
        cy.findByLabelText("toolbar-print").click();

        cy.get("pre")
          .invoke("text")
          .then((text) => {
            expectTextIncludesOrderedLines(text, ["[ ] checkbox value"]);
          });
        cy.get("input[type='checkbox']").should("not.be.checked");
      });
    });

    context("when type [x]", () => {
      it("render checked value", () => {
        cy.findByRole("textbox").click().type("[x] checkbox value checked");
        cy.findByLabelText("toolbar-print").click();

        cy.get("pre")
          .invoke("text")
          .then((text) => {
            expectTextIncludesOrderedLines(text, [
              "[x] checkbox value checked",
            ]);
          });
        cy.get("input[type='checkbox']").should("be.checked");
      });
    });

    context("when type with strip, space, [x], and text", () => {
      it("render text with unordered with checked checkbox and text", () => {
        cy.findByRole("textbox")
          .click()
          .type("- [x] checkbox value checked{enter}");
        cy.get("input[type='checkbox']").should("be.checked");
      });
    });

    context("when type [x ]", () => {
      it("not rendered", () => {
        cy.findByRole("textbox").click().type("[x ] checkbox value checked");
        cy.get("input[type='checkbox']").should("not.exist");
      });
    });
  });

  context("print markdown", () => {
    context("when type and print content", () => {
      it("should show content on screen", () => {
        cy.findByRole("textbox").click().type("Print content Test");

        cy.findByRole("textbox").type("{selectall}");
        cy.findByLabelText("rich-editor-toolbar-bold").click();
        cy.findByRole("textbox").type("{moveToEnd}{enter}");

        cy.findByRole("textbox").type("The{ctrl}b");
        cy.findByRole("textbox").type(
          " quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs.{enter}"
        );

        cy.findByRole("textbox")
          .click()
          .type("- The quick brown fox jumps over the lazy dog.{enter}")
          .type("Pack my box with five dozen liquor jugs.{enter}")
          .type("Typing skills improve with daily practice.{enter}")
          .type("Accuracy is more important than speed.{enter}")
          .type("Stay consistent and avoid looking at the keyboard.");

        cy.findByLabelText("toolbar-print").click();

        cy.get("pre")
          .invoke("text")
          .then((text) => {
            expectTextIncludesOrderedLines(text, [
              "**Print content Test**",
              "The quick brown fox jumps over the lazy dog.",
              "* Pack my box with five dozen liquor jugs.",
              "* Typing skills improve with daily practice.",
              "* Accuracy is more important than speed.",
              "* Stay consistent and avoid looking at the keyboard.",
            ]);
          });
      });
    });
  });

  context("tip menu heading", () => {
    const headings = [
      { label: "Heading 1", text: "#" },
      { label: "Heading 2", text: "#" },
      { label: "Heading 3", text: "#" },
    ];
    headings.forEach((data) => {
      context(`when click tip ${data.label}`, () => {
        context(`when typing`, () => {
          it(`should focus and render text with ${data.label}`, () => {
            cy.findByLabelText("rich-editor-toolbar-heading-menu").click();
            cy.findByText(data.label).click();
            cy.focused().type(`${data.label} Text`);
            cy.findByLabelText("toolbar-print").click();
            cy.get("pre")
              .invoke("text")
              .then((text) => {
                expectTextIncludesOrderedLines(text, [
                  `${data.text} ${data.label} Text`,
                ]);
              });
          });
        });

        context(`when part of a word is selected in a sentence`, () => {
          it(`render one line with ${data.label}`, () => {
            cy.findByRole("textbox").type(
              `${data.label} Text{enter}Paragraph Text`
            );
            cy.findByRole("textbox").then(($el) => {
              const el = $el[0];
              const doc = el.ownerDocument!;
              const sel = doc.getSelection()!;
              const range = doc.createRange();

              let textNode: Text | null = null;

              const walker = doc.createTreeWalker(
                el,
                NodeFilter.SHOW_TEXT,
                null
              );
              textNode = walker.nextNode() as Text | null;

              if (!textNode) return;

              const textLength = textNode.textContent?.length ?? 0;

              range.setStart(textNode, Math.max(0, textLength - 2));
              range.setEnd(textNode, textLength);

              sel.removeAllRanges();
              sel.addRange(range);
            });

            cy.findByLabelText("rich-editor-toolbar-heading-menu").click();
            cy.findByText(data.label).click();
            cy.findByLabelText("toolbar-print").click();

            cy.findByRole("textbox").then(($el) => {
              const sel = $el[0].ownerDocument.getSelection();
              const node = sel?.anchorNode;
              const offset = sel?.anchorOffset;

              expect(node?.nodeType).to.eq(Node.TEXT_NODE);
              expect(node?.textContent).to.eq(`${data.label} Text`);

              expect(offset).to.eq(12);
            });

            cy.get("pre")
              .invoke("text")
              .then((text) => {
                expectTextIncludesOrderedLines(text, [
                  `${data.text} ${data.label} Text`,
                  `Paragraph Text`,
                ]);
              });
          });
        });
      });

      context(`when typing`, () => {
        context(`when click tip`, () => {
          it(`should apply ${data.label}`, () => {
            cy.findByRole("textbox").type(
              `${data.label} Text{leftarrow}{leftarrow}`
            );
            cy.findByLabelText("rich-editor-toolbar-heading-menu").click();
            cy.findByText(data.label).click();
            cy.findByLabelText("toolbar-print").click();

            cy.findByRole("textbox").then(($el) => {
              const sel = $el[0].ownerDocument.getSelection();
              const node = sel?.anchorNode;
              const offset = sel?.anchorOffset;

              expect(node?.nodeType).to.eq(Node.TEXT_NODE);
              expect(node?.textContent).to.eq(`${data.label} Text`);

              expect(offset).to.eq(12);
            });

            cy.get("pre")
              .invoke("text")
              .then((text) => {
                expectTextIncludesOrderedLines(text, [
                  `${data.text} ${data.label} Text`,
                ]);
              });
          });

          context(`when typing paragraph`, () => {
            it(`should apply ${data.label} and on the bottom render paragraph`, () => {
              cy.findByRole("textbox")
                .click()
                .type(`${data.label} Text{selectall}`);
              cy.findByLabelText("rich-editor-toolbar-heading-menu").click();
              cy.findByText(data.label).click();
              cy.findByRole("textbox").click().type("{enter}Paragraph text");
              cy.findByLabelText("toolbar-print").click();

              cy.get("pre")
                .invoke("text")
                .then((text) => {
                  expectTextIncludesOrderedLines(text, [
                    `${data.text} ${data.label} Text`,
                    "Paragraph text",
                  ]);
                });
            });
          });
        });

        context(`when double click`, () => {
          it(`should not apply ${data.label}`, () => {
            cy.findByRole("textbox").type(`${data.label} Text{selectall}`);
            cy.findByLabelText("rich-editor-toolbar-heading-menu").click();
            cy.findByText(data.label).click();
            cy.findByLabelText("rich-editor-toolbar-heading-menu").click();
            cy.findByText(data.label).click();
            cy.findByLabelText("toolbar-print").click();

            cy.get("pre")
              .invoke("text")
              .then((text) => {
                expectTextIncludesOrderedLines(text, [`${data.label} Text`]);
              });
          });
        });
      });
    });
  });

  context("attach file", () => {
    beforeEach(() => {
      cy.visit(getIdContent("input-elements-richeditor--with-file"));
    });

    const UPLOADER_EXAMPLE = 0;
    const TOKEN_EXAMPLE = 2;

    const photo = {
      contents: Cypress.Buffer.from("image"),
      fileName: "photo.png",
      mimeType: "image/png",
    };

    // Attaches the photo at the end of the story example's paragraph.
    function attachPhoto(example: number) {
      cy.findAllByLabelText("rich-editor-content").eq(example).as("editor");
      cy.get("@editor").click();
      cy.findAllByLabelText("rich-editor-toolbar-attach-file")
        .eq(example)
        .click();
      cy.findByLabelText("file-drop-box-area").selectFile(photo, {
        action: "drag-drop",
      });
      cy.findByLabelText("file-drop-box-area").should("not.exist");
    }

    // Puts the caret right after "button." in the story's sample sentence.
    function placeCaretAfterSentence() {
      cy.get("@editor").then(($editor) => {
        const editor = $editor[0];
        const doc = editor.ownerDocument;
        const text = editor.querySelector("p")!.firstChild as Text;
        const range = doc.createRange();

        range.setStart(text, text.textContent!.indexOf("button.") + 7);
        range.collapse(true);
        doc.getSelection()!.removeAllRanges();
        doc.getSelection()!.addRange(range);
      });
    }

    function savedValue(example: number) {
      return cy.findAllByLabelText("saved-value").eq(example).invoke("text");
    }

    // Puts the caret right after the attached image.
    function placeCaretAfterImage() {
      cy.get("@editor").then(($editor) => {
        const image = $editor[0].querySelector("img")!;
        const doc = image.ownerDocument;
        const range = doc.createRange();

        range.setStartAfter(image);
        range.collapse(true);
        doc.getSelection()!.removeAllRanges();
        doc.getSelection()!.addRange(range);
      });
    }

    context("with an attached image", () => {
      beforeEach(() => {
        attachPhoto(UPLOADER_EXAMPLE);
        cy.get("@editor").find("img").should("exist");
      });

      it("puts the image on its own line", () => {
        cy.get("@editor").find("p").eq(0).find("img").should("not.exist");
        cy.get("@editor").find("p").eq(1).find("img").should("exist");
      });

      it("opens a blank line above the image when pressing enter after the text", () => {
        placeCaretAfterSentence();
        cy.get("@editor").type("{enter}");

        cy.get("@editor").find("p").eq(1).should("have.html", "<br>");
        cy.get("@editor").find("p").eq(2).find("img").should("exist");
      });

      it("keeps the image line when pressing enter after the image", () => {
        placeCaretAfterImage();
        cy.get("@editor").type("{enter}");

        cy.get("@editor").find("p").eq(1).find("img").should("exist");
      });

      it("removes only the image when pressing backspace after it", () => {
        placeCaretAfterImage();
        cy.get("@editor").type("{backspace}");

        cy.get("@editor").find("img").should("not.exist");
        cy.get("@editor").should("contain.text", "paperclip button.");
      });

      it("saves the text typed below the image on its own line", () => {
        cy.get("@editor").type("Done");

        savedValue(UPLOADER_EXAMPLE).should(
          "match",
          /button\.\n<img src="blob:[^"]+" alt="photo\.png" width="240">\nDone$/
        );
      });
    });

    context("with an attached file token", () => {
      beforeEach(() => {
        attachPhoto(TOKEN_EXAMPLE);
        cy.get("@editor").find("[data-token-start]").should("exist");
      });

      it("saves the text typed after the token", () => {
        cy.get("@editor").type("{moveToEnd}Done");

        savedValue(TOKEN_EXAMPLE).should(
          "eq",
          "Attach a file with the paperclip button.<{file:photo.png}>Done"
        );
      });

      it("moves the token to a new line when pressing enter before it", () => {
        placeCaretAfterSentence();
        cy.get("@editor").type("{enter}");

        cy.get("@editor")
          .find("p")
          .eq(1)
          .find("[data-token-start]")
          .should("exist");
      });
    });
  });
});
