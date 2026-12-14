import marked from "./../../lib/marked/marked";
import {
  RichEditor,
  RichEditorCodeAction,
  RichEditorFileDroppedArgs,
  RichEditorMode,
  RichEditorProps,
  RichEditorRef,
} from "./../../components/rich-editor";
import { useEffect, useRef, useState } from "react";
import { css } from "styled-components";
import {
  RiArrowRightSLine,
  RiImageAddLine,
  RiPrinterFill,
} from "@remixicon/react";
import { generateSentence } from "./../../lib/text";
import { Badge } from "./../../components/badge";
import { PaperDialog } from "./../../components/paper-dialog";

describe("RichEditor", () => {
  function ProductRichEditor(props: RichEditorProps) {
    const [value, setValue] = useState(props?.value ?? "test");

    const CODE_EDITOR_ACTIONS: RichEditorCodeAction[] = [
      {
        icon: {
          image: RiArrowRightSLine,
        },
        children: "Run",
        onClick: ({ code }) => console.log(`compile the content: ${code}`),
      },
    ];

    const TOOLBAR_RIGHT_PANEL_ACTIONS = (
      <RichEditor.ToolbarButton
        ariaLabel="toolbar-print"
        icon={{ image: RiPrinterFill }}
        onClick={() => {
          console.log(value);
        }}
      >
        Print
      </RichEditor.ToolbarButton>
    );

    return (
      <RichEditor
        value={value}
        onChange={(val) => setValue(val)}
        toolbarRightPanel={TOOLBAR_RIGHT_PANEL_ACTIONS}
        codeEditor={{ actions: CODE_EDITOR_ACTIONS }}
        {...props}
      />
    );
  }

  context("markdown autoformat", () => {
    it("converts a typed heading prefix into a real heading", () => {
      cy.mount(
        <ProductRichEditor mode={RichEditorMode.MarkdownEditor} value="" />
      );

      cy.findByRole("textbox").click();
      cy.findByRole("textbox").type("## ");
      cy.get("h2").should("exist");

      cy.findByRole("textbox").type("Hehe");
      cy.get("h2").should("have.text", "Hehe");
    });

    it("converts a typed list prefix into a real list", () => {
      cy.mount(
        <ProductRichEditor mode={RichEditorMode.MarkdownEditor} value="" />
      );

      cy.findByRole("textbox").click();
      cy.findByRole("textbox").type("- ");
      cy.get("ul li").should("exist");

      cy.findByRole("textbox").type("Item");
      cy.get("ul li").should("have.text", "Item");
    });
  });

  context("table insertion", () => {
    it("inserts a table using the hovered grid size", () => {
      cy.mount(
        <ProductRichEditor mode={RichEditorMode.MarkdownEditor} value="" />
      );

      cy.findByRole("textbox").click();
      cy.findByLabelText("rich-editor-toolbar-table").click();
      cy.get('[aria-label^="Insert "]').should("have.length", 50);
      cy.findByLabelText("Insert 1 by 1 table").then(($cell) => {
        const cell = $cell[0].getBoundingClientRect();
        expect(Math.round(cell.width)).to.equal(Math.round(cell.height));
      });
      cy.findByLabelText("Insert 2 by 3 table").realHover();
      cy.findByLabelText("rich-editor-table-grid").should(
        "contain.text",
        "2 × 3"
      );
      cy.findByLabelText("Insert 2 by 3 table").click();

      cy.get("table").should("exist");
      cy.get("table thead th").should("have.length", 3);
      cy.get("table tbody tr").should("have.length", 1);
      cy.get("table tbody td").should("have.length", 3);
    });

    it("serializes table content as HTML and keeps cell styles", () => {
      function TableMount() {
        const [value, setValue] = useState("");

        return (
          <div>
            <RichEditor
              mode={RichEditorMode.MarkdownEditor}
              value={value}
              onChange={(next) => setValue(next)}
            />
            <pre data-testid="serialized-value">{value}</pre>
          </div>
        );
      }

      cy.mount(<TableMount />);

      cy.findByRole("textbox").click();
      cy.findByLabelText("rich-editor-toolbar-table").click();
      cy.findByLabelText("Insert 2 by 2 table").click();
      cy.get("th").first().invoke("css", "background-color", "rgb(255, 0, 0)");
      cy.get("th").first().type("Name");

      cy.findByTestId("serialized-value").should("contain.text", "<table");
      cy.findByTestId("serialized-value").should("contain.text", "<th");
      cy.findByTestId("serialized-value").should(
        "contain.text",
        "border-collapse: collapse"
      );
      cy.findByTestId("serialized-value").should(
        "contain.text",
        "table-layout: fixed"
      );
      cy.findByTestId("serialized-value").should(
        "contain.text",
        "border: 1px solid rgb(209, 213, 219)"
      );
      cy.findByTestId("serialized-value").should(
        "contain.text",
        "background-color: rgb(255, 0, 0)"
      );
      cy.findByTestId("serialized-value").should("contain.text", "Name");
    });

    it("adds inline presentation styles to existing tables", () => {
      cy.mount(
        <ProductRichEditor
          mode={RichEditorMode.MarkdownEditor}
          value={"<table><tr><th>Name</th></tr></table>"}
        />
      );

      cy.get("table")
        .should("have.attr", "style")
        .and("contain", "border-collapse: collapse")
        .and("contain", "table-layout: fixed");
      cy.get("th")
        .should("have.attr", "style")
        .and("contain", "background-color: rgb(226, 226, 226)")
        .and("contain", "font-weight: 600");
    });

    it("applies background colors to header and body cells", () => {
      function TableMount() {
        const [value, setValue] = useState("");

        return (
          <div>
            <RichEditor
              mode={RichEditorMode.MarkdownEditor}
              value={value}
              onChange={(next) => setValue(next)}
            />
            <pre data-testid="serialized-value">{value}</pre>
          </div>
        );
      }

      cy.mount(<TableMount />);

      cy.findByLabelText("rich-editor-toolbar-cell-color").should("not.exist");

      cy.findByRole("textbox").click();
      cy.findByLabelText("rich-editor-toolbar-table").click();
      cy.findByLabelText("Insert 2 by 2 table").click();

      cy.get("th").first().click();
      cy.findByLabelText("rich-editor-toolbar-cell-color").click();
      cy.get('[aria-label^="Set cell background color"]').should(
        "have.length",
        80
      );
      cy.findByLabelText("Set cell background color #d02020").click();
      cy.get("th")
        .first()
        .should("have.css", "background-color", "rgb(208, 32, 32)");
      cy.findByLabelText("rich-editor-cell-color-palette").should("exist");
      cy.findByLabelText("Custom colors used in this table").should(
        "not.exist"
      );
      cy.findByLabelText("rich-editor-toolbar-cell-color").click();

      cy.get("td").first().click();
      cy.findByLabelText("rich-editor-toolbar-cell-color").click();
      cy.findByLabelText("Set cell background color #2f7de1").click();
      cy.get("td")
        .first()
        .should("have.css", "background-color", "rgb(47, 125, 225)");

      cy.findByTestId("serialized-value").should(
        "contain.text",
        "background-color: rgb(208, 32, 32)"
      );
      cy.findByTestId("serialized-value").should(
        "contain.text",
        "background-color: rgb(47, 125, 225)"
      );
    });

    it("applies a custom color and keeps the picker mounted", () => {
      function TableMount() {
        const [value, setValue] = useState("");

        return (
          <div>
            <RichEditor
              height={600}
              mode={RichEditorMode.MarkdownEditor}
              value={value}
              onChange={(next) => setValue(next)}
            />
            <pre data-testid="serialized-value">{value}</pre>
          </div>
        );
      }

      cy.mount(<TableMount />);

      cy.findByRole("textbox").click();
      cy.findByLabelText("rich-editor-toolbar-table").click();
      cy.findByLabelText("Insert 2 by 2 table").click();
      cy.get("td").first().click();
      cy.findByLabelText("rich-editor-toolbar-cell-color").click();

      const custom = cy.findByLabelText("Custom cell background color");
      custom.should("be.visible").focus().should("be.visible");
      custom.then(($input) => {
        const style = getComputedStyle($input[0]);
        expect(style.width).to.equal("18px");
        expect(style.height).to.equal("18px");
        expect(style.borderRadius).to.equal("50%");
      });

      custom.then(($input) => {
        const input = $input[0] as HTMLInputElement;
        const setValue = Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          "value"
        )?.set;

        setValue?.call(input, "#123456");
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("change", { bubbles: true }));
      });

      cy.get("td")
        .first()
        .should("have.css", "background-color", "rgb(18, 52, 86)");
      cy.findByLabelText("rich-editor-cell-color-palette").should("exist");
      cy.findByLabelText("Custom colors used in this table").within(() => {
        cy.findByLabelText("Set cell background color #123456").should("exist");
      });

      cy.findByLabelText("rich-editor-toolbar-cell-color").click();
      cy.findByLabelText("rich-editor-toolbar-cell-color").click();
      cy.findByLabelText("Custom colors used in this table").within(() => {
        cy.findByLabelText("Set cell background color #123456").should("exist");
      });

      cy.findByTestId("serialized-value").should(
        "contain.text",
        "background-color: rgb(18, 52, 86)"
      );
    });

    it("renders an existing markdown table", () => {
      cy.mount(
        <ProductRichEditor
          mode={RichEditorMode.MarkdownEditor}
          value={"| Name | Score |\n| --- | --- |\n| Ada | 10 |"}
        />
      );

      cy.get("table thead th").should("have.length", 2);
      cy.get("table tbody td").should("have.length", 2);
      cy.get("table tbody tr").should("contain.text", "Ada");
    });
  });

  context("undo after markdown autoformat", () => {
    function UndoMount() {
      const [value, setValue] = useState("");
      const [printValue, setPrintValue] = useState("");

      return (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <RichEditor
            mode={RichEditorMode.MarkdownEditor}
            value={value}
            onChange={(next) => setValue(next)}
          />
          <RichEditor.ToolbarButton
            ariaLabel="print-value"
            icon={{ image: RiPrinterFill }}
            onClick={() => setPrintValue(value)}
          >
            Print
          </RichEditor.ToolbarButton>
          <pre>{printValue}</pre>
        </div>
      );
    }

    it("keeps typing sane after undoing the conversion", () => {
      cy.mount(<UndoMount />);

      cy.findByRole("textbox").click();
      cy.findByRole("textbox").type("## ");
      cy.findByRole("textbox").type("Hehe");
      cy.findByRole("textbox").type("{ctrl+z}");
      cy.findByRole("textbox").type("Yo");

      cy.findByLabelText("print-value").click();
      cy.get("pre").should("contain.text", "Yo");
      cy.get("h2").should("contain.text", "Yo");
    });
  });

  context("deleting a selection across blocks", () => {
    // selects from `from` (a block and text offset) back to the start of "Sometext"
    function selectBackFrom(fromSelector: string, fromOffset: number) {
      cy.findByLabelText("rich-editor-content").realClick();
      cy.window().then((win) => {
        const doc = win.document;
        const heading = doc.querySelector(fromSelector)!.firstChild!;
        const paragraph = [...doc.querySelectorAll("p")].find(
          (p) => p.textContent === "Sometext"
        )!.firstChild!;
        win.getSelection()!.setBaseAndExtent(paragraph, 0, heading, fromOffset);
      });
    }

    function mountHeadingAndText() {
      cy.mount(
        <RichEditor
          mode={RichEditorMode.MarkdownEditor}
          value={"### ABC\n\nSometext"}
          onChange={cy.stub().as("change")}
        />
      );
      cy.get("h3").should("have.text", "ABC");
    }

    ["Backspace", "Delete"].forEach((key) => {
      context(`when pressing ${key} over a whole heading`, () => {
        it("removes the heading and keeps the text a paragraph", () => {
          mountHeadingAndText();
          selectBackFrom("h3", 0);
          cy.realPress(key as "Backspace" | "Delete");

          cy.get("h3").should("not.exist");
          cy.get("p").first().should("have.text", "Sometext");
          cy.get("@change")
            .its("lastCall.args.0")
            .should("match", /^\s*Sometext\s*$/);
        });
      });
    });

    context("when the whole block is a list's only item", () => {
      it("removes the emptied list too", () => {
        cy.mount(
          <RichEditor
            mode={RichEditorMode.MarkdownEditor}
            value={"- ABC\n\nSometext"}
            onChange={cy.stub().as("change")}
          />
        );
        cy.get("li").should("have.text", "ABC");
        selectBackFrom("li", 0);
        cy.realPress("Backspace");

        cy.get("ul").should("not.exist");
        cy.get("p").first().should("have.text", "Sometext");
      });
    });

    context("when the selection starts inside the heading", () => {
      it("joins the rest of the text into the heading", () => {
        mountHeadingAndText();
        selectBackFrom("h3", 1);
        cy.realPress("Backspace");

        cy.get("h3").should("have.text", "ASometext");
      });
    });
  });

  context("search", () => {
    function openSearch(modifier: "ctrlKey" | "metaKey" = "ctrlKey") {
      cy.findByLabelText("rich-editor-content").realClick();
      cy.findByLabelText("rich-editor-content").trigger("keydown", {
        key: "f",
        [modifier]: true,
      });
    }

    context("when not enabled", () => {
      [undefined, { enabled: false }].forEach((search) => {
        it(`shows no find bar with search ${JSON.stringify(search)}`, () => {
          cy.mount(<RichEditor value="abc" search={search} />);
          openSearch();
          cy.findByLabelText("rich-editor-search").should("not.exist");
        });
      });
    });

    context("when enabled", () => {
      ["ctrlKey", "metaKey"].forEach((modifier) => {
        it(`opens the find bar on ${modifier}+F, focused`, () => {
          cy.mount(<RichEditor value="abc" search={{ enabled: true }} />);
          openSearch(modifier as "ctrlKey" | "metaKey");
          cy.findByLabelText("rich-editor-search").should("be.visible");
          cy.findByLabelText("rich-editor-search-input").should("be.focused");
        });
      });

      it("counts the matches, then steps through them on enter", () => {
        cy.mount(
          <RichEditor
            mode="markdown-editor"
            value={"Apple pie\n\nan apple\n\nAPPLE"}
            search={{ enabled: true }}
          />
        );
        openSearch();
        cy.findByLabelText("rich-editor-search-input").type("apple");
        cy.findByLabelText("rich-editor-search-count").should(
          "have.text",
          "0 / 3"
        );

        cy.findByLabelText("rich-editor-search-input").type("{enter}");
        cy.findByLabelText("rich-editor-search-count").should(
          "have.text",
          "1 / 3"
        );
        cy.findByLabelText("rich-editor-search-input").type(
          "{enter}{enter}{enter}"
        );
        cy.findByLabelText("rich-editor-search-count").should(
          "have.text",
          "1 / 3"
        );
        cy.findByLabelText("rich-editor-search-input").type("{shift}{enter}");
        cy.findByLabelText("rich-editor-search-count").should(
          "have.text",
          "3 / 3"
        );
      });

      it("finds text split by formatting", () => {
        cy.mount(
          <RichEditor
            mode="markdown-editor"
            value={"Hel**lo** there, hello"}
            search={{ enabled: true }}
          />
        );
        openSearch();
        cy.findByLabelText("rich-editor-search-input").type("hello");
        cy.findByLabelText("rich-editor-search-count").should(
          "have.text",
          "0 / 2"
        );
      });

      it("scrolls the current match into view", () => {
        const lines = Array.from({ length: 60 }, (_, i) => `Line ${i}`);
        cy.mount(
          <RichEditor
            mode="markdown-editor"
            height={200}
            value={[...lines, "needle"].join("\n\n")}
            search={{ enabled: true }}
          />
        );
        openSearch();
        cy.findByLabelText("rich-editor-search-input").type("needle{enter}");

        cy.findByLabelText("rich-editor-content").then(($editor) => {
          const editor = $editor[0].getBoundingClientRect();
          const needle = [...$editor[0].querySelectorAll("p")]
            .find((p) => p.textContent === "needle")!
            .getBoundingClientRect();
          expect(needle.top).to.be.within(editor.top, editor.bottom);
        });
      });

      context("highlighting", () => {
        // the editor's highlights, as CSS.highlights holds them
        function highlights(win: Window) {
          const { CSS } = win as Window & typeof globalThis;
          return [...CSS.highlights.entries()].filter(([name]) =>
            name.startsWith("rich-editor-search")
          );
        }

        it("marks every match, and the current one apart", () => {
          cy.mount(
            <RichEditor
              mode="markdown-editor"
              value={"Apple pie\n\nan apple\n\nAPPLE"}
              search={{ enabled: true }}
            />
          );
          openSearch();
          cy.findByLabelText("rich-editor-search-input").type("apple");

          cy.window().should((win) => {
            const sizes = highlights(win).map(([, h]) => h.size);
            expect(sizes).to.deep.equal([3]);
          });

          cy.findByLabelText("rich-editor-search-input").type("{enter}{enter}");
          cy.window().should((win) => {
            const [all, current] = highlights(win);
            expect(all[1].size).to.equal(3);
            expect(current[0]).to.match(/-current$/);
            const [range] = [...current[1]] as Range[];
            expect(range.toString()).to.equal("apple");
          });
        });

        it("leaves the content as it is", () => {
          cy.mount(
            <RichEditor
              mode="markdown-editor"
              value={"Apple pie\n\nan apple"}
              search={{ enabled: true }}
              onChange={cy.stub().as("change")}
            />
          );
          cy.findByLabelText("rich-editor-content").then(($editor) => {
            const before = $editor[0].innerHTML;
            openSearch();
            cy.findByLabelText("rich-editor-search-input").type("apple{enter}");
            cy.findByLabelText("rich-editor-content").should(($after) => {
              expect($after[0].innerHTML).to.equal(before);
            });
          });
          cy.get("@change").should("not.have.been.called");
        });

        it("clears them on close", () => {
          cy.mount(<RichEditor value="abc abc" search={{ enabled: true }} />);
          openSearch();
          cy.findByLabelText("rich-editor-search-input").type(
            "abc{enter}{esc}"
          );
          cy.window().should((win) => {
            expect(highlights(win)).to.have.length(0);
          });
        });
      });

      context("inside code blocks", () => {
        const value =
          "An apple\n\n```python\napple = 1\nprint(apple)\n```\n\nLast apple";

        it("counts code matches with the text's, in page order", () => {
          cy.mount(
            <RichEditor
              mode="markdown-editor"
              value={value}
              search={{ enabled: true }}
            />
          );
          cy.findAllByLabelText("rich-editor-code").should("have.length", 1);
          openSearch();
          cy.findByLabelText("rich-editor-search-input").type("apple");
          cy.findByLabelText("rich-editor-search-count").should(
            "have.text",
            "0 / 4"
          );
          cy.get(".cm-search-match").should("have.length", 2);

          // the second match is the code's first
          cy.findByLabelText("rich-editor-search-input").type("{enter}{enter}");
          cy.findByLabelText("rich-editor-search-count").should(
            "have.text",
            "2 / 4"
          );
          cy.get(".cm-search-match-current")
            .should("have.length", 1)
            .and("have.text", "apple")
            .closest(".cm-line")
            .should("have.text", "apple = 1");

          cy.findByLabelText("rich-editor-search-input").type("{enter}{enter}");
          cy.findByLabelText("rich-editor-search-count").should(
            "have.text",
            "4 / 4"
          );
          cy.get(".cm-search-match-current").should("not.exist");
        });

        it("opens from inside a code block", () => {
          cy.mount(
            <RichEditor
              mode="markdown-editor"
              value={value}
              search={{ enabled: true }}
            />
          );
          cy.get(".cm-content").realClick();
          cy.get(".cm-content").trigger("keydown", { key: "f", ctrlKey: true });
          cy.findByLabelText("rich-editor-search").should("be.visible");
        });

        it("clears the code's marks on close", () => {
          cy.mount(
            <RichEditor
              mode="markdown-editor"
              value={value}
              search={{ enabled: true }}
            />
          );
          openSearch();
          cy.findByLabelText("rich-editor-search-input").type("apple{enter}");
          cy.get(".cm-search-match").should("exist");
          cy.findByLabelText("rich-editor-search-input").type("{esc}");
          cy.get(".cm-search-match").should("not.exist");
        });

        it("scrolls to a match far down a long block", () => {
          const code = Array.from(
            { length: 200 },
            (_, i) => `line_${i} = ${i}`
          );
          code[190] = "needle = 190";
          cy.mount(
            <RichEditor
              mode="markdown-editor"
              height={200}
              value={"Intro\n\n```python\n" + code.join("\n") + "\n```"}
              search={{ enabled: true }}
            />
          );
          cy.findAllByLabelText("rich-editor-code").should("have.length", 1);
          openSearch();
          cy.findByLabelText("rich-editor-search-input").type("needle{enter}");

          cy.get(".cm-search-match-current").should(($match) => {
            const match = $match[0].getBoundingClientRect();
            const editor = Cypress.$(
              "[aria-label='rich-editor-content']"
            )[0].getBoundingClientRect();
            expect(match.top).to.be.within(editor.top, editor.bottom);
          });
        });
      });

      context("while editing with the bar open", () => {
        it("recounts as the text changes", () => {
          cy.mount(
            <RichEditor
              mode="markdown-editor"
              value={"an apple"}
              search={{ enabled: true }}
            />
          );
          openSearch();
          cy.findByLabelText("rich-editor-search-input").type("apple");
          cy.findByLabelText("rich-editor-search-count").should(
            "have.text",
            "0 / 1"
          );

          cy.findByLabelText("rich-editor-content").type(
            "{moveToEnd} and an apple"
          );
          cy.findByLabelText("rich-editor-search-count").should(
            "have.text",
            "0 / 2"
          );
        });

        it("recounts as a code block changes, marking the new match", () => {
          cy.mount(
            <RichEditor
              mode="markdown-editor"
              value={"Intro\n\n```python\nx = 1\n```"}
              search={{ enabled: true }}
            />
          );
          cy.findAllByLabelText("rich-editor-code").should("have.length", 1);
          openSearch();
          cy.findByLabelText("rich-editor-search-input").type("apple");
          cy.findByLabelText("rich-editor-search-count").should(
            "have.text",
            "0 / 0"
          );

          cy.get(".cm-line").contains("x = 1").realClick();
          cy.realPress("End");
          cy.realType(" + apple");
          cy.findByLabelText("rich-editor-search-count").should(
            "have.text",
            "0 / 1"
          );
          cy.get(".cm-search-match").should("have.text", "apple");
        });

        it("keeps the current match when another comes after it", () => {
          cy.mount(
            <RichEditor
              mode="markdown-editor"
              value={"apple apple apple"}
              search={{ enabled: true }}
            />
          );
          openSearch();
          cy.findByLabelText("rich-editor-search-input").type(
            "apple{enter}{enter}"
          );
          cy.findByLabelText("rich-editor-search-count").should(
            "have.text",
            "2 / 3"
          );

          cy.findByLabelText("rich-editor-content").type("{moveToEnd} apple");
          cy.findByLabelText("rich-editor-search-count").should(
            "have.text",
            "2 / 4"
          );
        });
      });

      it("keeps escape from closing a paper dialog around it", () => {
        cy.mount(
          <PaperDialog initialDialogState="restored">
            <RichEditor value="abc" search={{ enabled: true }} />
          </PaperDialog>
        );
        cy.findByLabelText("paper-dialog-wrapper").should("exist");
        openSearch();
        cy.findByLabelText("rich-editor-search-input").type("{esc}");

        cy.findByLabelText("rich-editor-search").should("not.exist");
        cy.findByLabelText("paper-dialog-wrapper").should("exist");
      });

      it("closes on its close button, back in the editor", () => {
        cy.mount(<RichEditor value="abc" search={{ enabled: true }} />);
        openSearch();
        cy.findByLabelText("rich-editor-search-close").click();
        cy.findByLabelText("rich-editor-search").should("not.exist");
        cy.findByLabelText("rich-editor-content").should("be.focused");
      });

      context("when pressing ctrl+F again", () => {
        it("closes from the find box", () => {
          cy.mount(<RichEditor value="abc" search={{ enabled: true }} />);
          openSearch();
          cy.findByLabelText("rich-editor-search-input").trigger("keydown", {
            key: "f",
            ctrlKey: true,
          });
          cy.findByLabelText("rich-editor-search").should("not.exist");
        });

        it("closes from the editor", () => {
          cy.mount(<RichEditor value="abc" search={{ enabled: true }} />);
          openSearch();
          cy.findByLabelText("rich-editor-search").should("exist");
          openSearch();
          cy.findByLabelText("rich-editor-search").should("not.exist");
        });
      });

      it("closes on escape, back in the editor", () => {
        cy.mount(<RichEditor value="abc" search={{ enabled: true }} />);
        openSearch();
        cy.findByLabelText("rich-editor-search-input").type("{esc}");
        cy.findByLabelText("rich-editor-search").should("not.exist");
        cy.findByLabelText("rich-editor-content").should("be.focused");
      });
    });
  });

  context("headings after a paragraph line", () => {
    it("renders single-newline headings as real headings on load", () => {
      cy.mount(
        <ProductRichEditor
          mode={RichEditorMode.MarkdownEditor}
          value={"Welcome to the demo.\n## Hey\n# Yyyo\nSup"}
        />
      );

      cy.get("h2").should("have.text", "Hey");
      cy.get("h1").should("have.text", "Yyyo");
      cy.get("p").last().should("have.text", "Sup");
    });
  });

  context("enter inside formatted text", () => {
    it("splits the block at the caret", () => {
      cy.mount(
        <ProductRichEditor mode={RichEditorMode.MarkdownEditor} value="" />
      );

      cy.findByRole("textbox").click();
      cy.findByRole("textbox").type("Hello world");
      cy.findByRole("textbox").type(
        "{home}{rightarrow}{rightarrow}{rightarrow}{rightarrow}{rightarrow}{rightarrow}"
      );
      cy.findByRole("textbox").type(
        "{shift}{rightarrow}{rightarrow}{rightarrow}{rightarrow}{rightarrow}{shift}"
      );
      cy.findByLabelText("rich-editor-toolbar-bold").click();

      // Park the caret inside the bold run, then split with enter.
      cy.findByRole("textbox").type("{rightarrow}{leftarrow}{leftarrow}");
      cy.findByRole("textbox").type("{enter}");

      cy.get("p").should("have.length", 2);
      cy.get("p")
        .first()
        .should("contain", "Hello")
        .find("b")
        .should("have.text", "wor");
      cy.get("p").last().find("b").should("have.text", "ld");
    });
  });

  context("heading after a checkbox row", () => {
    it("places the new heading after the checkbox paragraph instead of nesting", () => {
      cy.mount(
        <ProductRichEditor
          mode={RichEditorMode.MarkdownEditor}
          value=""
          formatting={{ allowCheckBoxes: true }}
        />
      );

      cy.findByRole("textbox").click();
      cy.findByLabelText("rich-editor-toolbar-checkbox").click();
      cy.findByRole("textbox").type("Task{enter}");
      cy.findByLabelText("rich-editor-toolbar-heading-menu").click();
      cy.findByText("Heading 2").click();
      cy.findByRole("textbox").type("Chapter");

      cy.get("h2").should("have.text", "Chapter");
      cy.get("p input[type=checkbox]").should("exist");
      cy.get("p h2").should("not.exist");
    });
  });

  context("toolbar overflow", () => {
    beforeEach(() => {
      cy.viewport(320, 500);
    });

    it("scrolls the toolbar buttons sideways", () => {
      cy.mount(<ProductRichEditor />);

      cy.findByLabelText("rich-editor-toolbar-bold")
        .parent()
        .should("have.css", "overflow-x", "auto")
        .then(($panel) => {
          expect($panel[0].scrollWidth).to.be.greaterThan(
            $panel[0].clientWidth
          );
        });
    });

    it("hides the toolbar scrollbar", () => {
      cy.mount(<ProductRichEditor />);

      cy.findByLabelText("rich-editor-toolbar-bold")
        .parent()
        .should("have.css", "scrollbar-width", "none");
    });

    it("shows the heading menu outside the scrolling toolbar", () => {
      cy.mount(<ProductRichEditor />);

      cy.findByLabelText("rich-editor-toolbar-heading-menu")
        .scrollIntoView()
        .click();

      cy.findByLabelText("tip-menu").should("be.visible");
    });

    it("shows the table grid outside the scrolling toolbar", () => {
      cy.mount(<ProductRichEditor />);

      cy.findByLabelText("rich-editor-toolbar-table").scrollIntoView().click();

      cy.findByLabelText("rich-editor-table-grid").should("be.visible");
    });
  });

  context("heading menu placement", () => {
    it("opens the heading menu directly under its toolbar button", () => {
      cy.mount(
        <ProductRichEditor mode={RichEditorMode.MarkdownEditor} value="" />
      );

      cy.findByLabelText("rich-editor-toolbar-heading-menu").click();

      // Measures the button after opening, since an overflowing menu scrolls the page.
      cy.findByLabelText("rich-editor-toolbar-heading-menu").then(($button) => {
        const button = $button[0].getBoundingClientRect();

        cy.findByLabelText("tip-menu").then(($menu) => {
          const menu = $menu[0].getBoundingClientRect();

          expect(Math.abs(menu.left - button.left)).to.be.lessThan(2);
          expect(menu.top).to.be.greaterThan(button.bottom);
        });
      });
    });
  });

  context("formatting rule", () => {
    it("renders except checkboxes and code", () => {
      cy.mount(<ProductRichEditor />);

      cy.findByLabelText("rich-editor-toolbar-bold").should("exist");
      cy.findByLabelText("rich-editor-toolbar-italic").should("exist");
      cy.findByLabelText("rich-editor-toolbar-underline").should("exist");
      cy.findByLabelText("rich-editor-toolbar-strikethrough").should("exist");
      cy.findByLabelText("rich-editor-toolbar-align-left").should("exist");
      cy.findByLabelText("rich-editor-toolbar-align-center").should("exist");
      cy.findByLabelText("rich-editor-toolbar-align-right").should("exist");
      cy.findByLabelText("rich-editor-toolbar-align-justify").should("exist");
      cy.findByLabelText("rich-editor-toolbar-ordered-list").should("exist");
      cy.findByLabelText("rich-editor-toolbar-unordered-list").should("exist");
      cy.findByLabelText("rich-editor-toolbar-heading-menu").should("exist");
      cy.findByLabelText("rich-editor-toolbar-table").should("exist");

      cy.findByLabelText("rich-editor-toolbar-checkbox").should("not.exist");
      cy.findByLabelText("rich-editor-toolbar-code-block").should("not.exist");
      cy.findByLabelText("rich-editor-toolbar-attach-file").should("not.exist");
    });

    context("when make all false", () => {
      it("renders without action button", () => {
        cy.mount(
          <ProductRichEditor
            formatting={{
              allowBold: false,
              allowCheckBoxes: false,
              allowItalic: false,
              allowOrderedList: false,
              allowTable: false,
              allowUnderline: false,
              allowStrikethrough: false,
              allowAligning: false,
              allowUnorderedList: false,
            }}
          />
        );

        cy.findByLabelText("rich-editor-toolbar-bold").should("not.exist");
        cy.findByLabelText("rich-editor-toolbar-italic").should("not.exist");
        cy.findByLabelText("rich-editor-toolbar-underline").should("not.exist");
        cy.findByLabelText("rich-editor-toolbar-strikethrough").should(
          "not.exist"
        );
        cy.findByLabelText("rich-editor-toolbar-align-left").should(
          "not.exist"
        );
        cy.findByLabelText("rich-editor-toolbar-align-center").should(
          "not.exist"
        );
        cy.findByLabelText("rich-editor-toolbar-align-right").should(
          "not.exist"
        );
        cy.findByLabelText("rich-editor-toolbar-align-justify").should(
          "not.exist"
        );
        cy.findByLabelText("rich-editor-toolbar-ordered-list").should(
          "not.exist"
        );
        cy.findByLabelText("rich-editor-toolbar-unordered-list").should(
          "not.exist"
        );
        cy.findByLabelText("rich-editor-toolbar-heading-menu").should(
          "not.exist"
        );
        cy.findByLabelText("rich-editor-toolbar-table").should("not.exist");

        cy.findByLabelText("rich-editor-toolbar-checkbox").should("not.exist");
        cy.findByLabelText("rich-editor-toolbar-code-block").should(
          "not.exist"
        );
      });
    });

    context("allowBold", () => {
      context("with true and typing", () => {
        it("renders the markdown with **", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(
            <ProductRichEditor
              formatting={{
                allowBold: true,
              }}
              value="**Test**"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "**Test123**");
        });

        it("renders the html with <strong>", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(
            <ProductRichEditor
              formatting={{
                allowBold: true,
              }}
              value="**Test**"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "**Test123**");

          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should("eq", "<p><strong>Test123</strong></p>");
        });
      });

      context("with false and typing", () => {
        it("renders the markdown only **", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(
            <ProductRichEditor
              formatting={{
                allowBold: false,
              }}
              value="**Test**"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "Test123");
        });

        it("renders the html without <strong>", () => {
          cy.mount(
            <ProductRichEditor
              formatting={{
                allowBold: false,
              }}
              value="**Test**"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should("eq", "<p>Test123</p>");
        });
      });
    });

    context("allowItalic", () => {
      context("with true and typing", () => {
        it("renders the markdown with _", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(<ProductRichEditor value="_Test_" />);

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "_Test123_");
        });

        it("renders the html with <em>", () => {
          cy.mount(<ProductRichEditor value="_Test_" />);

          cy.findByRole("textbox").click().realType("123");

          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should("eq", "<p><em>Test123</em></p>");
        });
      });

      context("with false and typing", () => {
        it("renders the markdown without _", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(
            <ProductRichEditor
              formatting={{ allowItalic: false }}
              value="_Test_"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "Test123");
        });

        it("renders the html without <em>", () => {
          cy.mount(
            <ProductRichEditor
              formatting={{ allowItalic: false }}
              value="_Test_"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should("eq", "<p>Test123</p>");
        });
      });
    });

    context("allowUnderline", () => {
      context("with true and typing", () => {
        it("renders the markdown with <u>", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(
            <ProductRichEditor
              formatting={{
                allowUnderline: true,
              }}
              value="<u>Test</u>"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should(
            "have.been.calledWith",
            "<u>Test123</u>"
          );
        });

        it("renders the html with <u>", () => {
          cy.mount(
            <ProductRichEditor
              formatting={{
                allowUnderline: true,
              }}
              value="<u>Test</u>"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should("eq", "<p><u>Test123</u></p>");
        });

        it("does not read ~ as underline", () => {
          cy.mount(
            <ProductRichEditor
              formatting={{
                allowUnderline: true,
              }}
              value="~Test~"
            />
          );

          cy.findByRole("textbox").find("u").should("not.exist");
        });

        it("serializes the toolbar underline as <u>", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(<ProductRichEditor value="Test" />);

          cy.findByRole("textbox").click();
          cy.findByLabelText("rich-editor-toolbar-underline").click();

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "<u>Test</u>");
        });
      });

      context("with false and typing", () => {
        it("renders the markdown without <u>", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(
            <ProductRichEditor
              formatting={{
                allowUnderline: false,
              }}
              value="<u>Test</u>"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "Test123");
        });

        it("renders the html without <u>", () => {
          cy.mount(
            <ProductRichEditor
              formatting={{
                allowUnderline: false,
              }}
              value="<u>Test</u>"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should("eq", "<p>Test123</p>");
        });
      });
    });

    context("allowStrikethrough", () => {
      context("with true and typing", () => {
        it("renders the markdown with ~~", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(<ProductRichEditor value="~Test~" />);

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "~~Test123~~");
        });

        it("renders the html with <del>", () => {
          cy.mount(<ProductRichEditor value="~Test~" />);

          cy.findByRole("textbox").click().realType("123");

          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should("eq", "<p><del>Test123</del></p>");
        });

        it("serializes the toolbar strikethrough as ~~", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(<ProductRichEditor value="Test" />);

          cy.findByRole("textbox").click();
          cy.findByLabelText("rich-editor-toolbar-strikethrough").click();

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "~~Test~~");
        });
      });

      context("with false and typing", () => {
        it("renders the markdown without ~", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(
            <ProductRichEditor
              formatting={{
                allowStrikethrough: false,
              }}
              value="~Test~"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "Test123");
        });

        it("renders the html without <del>", () => {
          cy.mount(
            <ProductRichEditor
              formatting={{
                allowStrikethrough: false,
              }}
              value="<del>Test</del>"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should("eq", "<p>Test123</p>");
        });
      });
    });

    context("allowAligning", () => {
      const centeredParagraph = '<p style="text-align: center;">Test</p>';

      context("with true and typing", () => {
        it("renders the markdown with the aligned html block", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(<ProductRichEditor value={centeredParagraph} />);

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should(
            "have.been.calledWith",
            '<p style="text-align: center;">Test123</p>'
          );
        });

        it("marks the alignment of the block under the caret", () => {
          cy.mount(<ProductRichEditor value={centeredParagraph} />);

          cy.findByRole("textbox").click();

          cy.findByLabelText("rich-editor-toolbar-align-center").should(
            "have.attr",
            "aria-pressed",
            "true"
          );
        });

        it("serializes the toolbar justify as an aligned html block", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(<ProductRichEditor value="Test" />);

          cy.findByRole("textbox").click();
          cy.findByLabelText("rich-editor-toolbar-align-justify").click();

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should(
            "have.been.calledWith",
            '<p style="text-align: justify;">Test</p>'
          );
        });

        it("serializes the toolbar left alignment as plain markdown", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(<ProductRichEditor value={centeredParagraph} />);

          cy.findByRole("textbox").click();
          cy.findByLabelText("rich-editor-toolbar-align-left").click();

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "Test");
        });

        it("serializes an aligned heading as an html block", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(<ProductRichEditor value="## Title" />);

          cy.findByRole("textbox").click();
          cy.findByLabelText("rich-editor-toolbar-align-right").click();

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should(
            "have.been.calledWith",
            '<h2 style="text-align: right;">Title</h2>'
          );
        });

        it("serializes a list with an aligned item as an html block", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(<ProductRichEditor value="* Test" />);

          cy.findByRole("textbox").click();
          cy.findByLabelText("rich-editor-toolbar-align-center").click();

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should(
            "have.been.calledWith",
            '<ul><li style="text-align: center;">Test</li></ul>'
          );
        });
        it("saves bold in an aligned block as <strong>", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(<ProductRichEditor value={centeredParagraph} />);

          cy.findByRole("textbox").click().type("{selectall}");
          cy.findByLabelText("rich-editor-toolbar-bold").click();

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should(
            "have.been.calledWith",
            '<p style="text-align: center;"><strong>Test</strong></p>'
          );
        });

        it("saves strikethrough in an aligned block as <del>", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(<ProductRichEditor value={centeredParagraph} />);

          cy.findByRole("textbox").click().type("{selectall}");
          cy.findByLabelText("rich-editor-toolbar-strikethrough").click();

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should(
            "have.been.calledWith",
            '<p style="text-align: center;"><del>Test</del></p>'
          );
        });

        it("drops disallowed bold from an aligned block", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(
            <ProductRichEditor
              formatting={{ allowBold: false }}
              value='<p style="text-align: center;"><strong>Test</strong></p>'
            />
          );

          cy.findByRole("textbox").click().realType("!");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should(
            "have.been.calledWith",
            '<p style="text-align: center;">Test!</p>'
          );
        });
      });

      context("with false and typing", () => {
        it("renders the markdown without the alignment", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(
            <ProductRichEditor
              formatting={{
                allowAligning: false,
              }}
              value={centeredParagraph}
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "Test123");
        });

        it("renders the html without the alignment", () => {
          cy.mount(
            <ProductRichEditor
              formatting={{
                allowAligning: false,
              }}
              value={centeredParagraph}
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should("eq", "<p>Test123</p>");
        });
      });
    });

    context("task list", () => {
      it("renders one checkbox per task item", () => {
        cy.mount(
          <ProductRichEditor
            formatting={{ allowCheckBoxes: true }}
            value={"1. [ ] first\n2. [x] second"}
          />
        );

        cy.findByRole("textbox")
          .find("input[type=checkbox]")
          .should("have.length", 2);
      });
    });

    context("images", () => {
      it("saves an html image as written", () => {
        cy.window().then((win) => {
          cy.spy(win.console, "log").as("consoleLog");
        });

        cy.mount(
          <ProductRichEditor value='Hi <img src="pic.png" alt="pic" width="48">' />
        );

        cy.findByRole("textbox").click().realType("!");

        cy.findByLabelText("toolbar-print").click();

        cy.get("@consoleLog").should(
          "have.been.calledWith",
          'Hi <img src="pic.png" alt="pic" width="48">!'
        );
      });

      it("saves a markdown image as written", () => {
        cy.window().then((win) => {
          cy.spy(win.console, "log").as("consoleLog");
        });

        cy.mount(<ProductRichEditor value="Hi ![pic](pic.png)" />);

        cy.findByRole("textbox").click().realType("!");

        cy.findByLabelText("toolbar-print").click();

        cy.get("@consoleLog").should(
          "have.been.calledWith",
          "Hi ![pic](pic.png)!"
        );
      });

      it("moves an inline image to a new line when pressing enter before it", () => {
        cy.mount(<ProductRichEditor value='Hi<img src="pic.png">' />);

        cy.findByText("Hi").then(($paragraph) => {
          const text = $paragraph[0].firstChild as Text;
          const doc = text.ownerDocument;
          const range = doc.createRange();

          range.setStart(text, 2);
          range.collapse(true);
          doc.getSelection()!.removeAllRanges();
          doc.getSelection()!.addRange(range);
        });
        cy.findByRole("textbox").realPress("Enter");

        cy.findByRole("textbox").find("p").eq(1).find("img").should("exist");
      });

      it("keeps an image-only paragraph when pressing enter after it", () => {
        cy.mount(<ProductRichEditor value="![pic](pic.png)" />);

        cy.findByRole("textbox").click().realPress("Enter");

        cy.findByRole("textbox").find("p").eq(0).find("img").should("exist");
      });

      it("keeps a paragraph that holds only an image", () => {
        cy.window().then((win) => {
          cy.spy(win.console, "log").as("consoleLog");
        });

        cy.mount(<ProductRichEditor value={"Hi\n\n![pic](pic.png)"} />);

        cy.findByText("Hi").click().realType("!");

        cy.findByLabelText("toolbar-print").click();

        cy.get("@consoleLog").should(
          "have.been.calledWith",
          "Hi!\n  \n![pic](pic.png)"
        );
      });
    });

    context("allowImageResizing", () => {
      const wideImage =
        "data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%27100%27%20height=%2750%27/%3E";
      const htmlImage = `<img src="${wideImage}" alt="pic" width="100" height="50">`;

      function dragHandle(corner: string, deltaX: number) {
        cy.findByLabelText(`rich-editor-image-handle-${corner}`)
          .realMouseDown({ position: "center" })
          .realMouseMove(deltaX, 0, { position: "center" })
          .realMouseUp({ position: "center" });
      }

      it("shows four corner handles when clicking an image", () => {
        cy.mount(<ProductRichEditor value={htmlImage} />);

        cy.findByAltText("pic").click();

        cy.findByLabelText("rich-editor-image-handle-top-left").should("exist");
        cy.findByLabelText("rich-editor-image-handle-top-right").should(
          "exist"
        );
        cy.findByLabelText("rich-editor-image-handle-bottom-left").should(
          "exist"
        );
        cy.findByLabelText("rich-editor-image-handle-bottom-right").should(
          "exist"
        );
      });

      it("hides the handles when clicking outside the image", () => {
        cy.mount(<ProductRichEditor value={`Hi\n\n${htmlImage}`} />);

        cy.findByAltText("pic").click();
        cy.findByText("Hi").click();

        cy.findByLabelText("rich-editor-image-handle-top-left").should(
          "not.exist"
        );
      });

      it("resizes the image keeping its proportions", () => {
        cy.window().then((win) => {
          cy.spy(win.console, "log").as("consoleLog");
        });

        cy.mount(<ProductRichEditor value={htmlImage} />);

        cy.findByAltText("pic").click();
        dragHandle("bottom-right", 50);

        cy.findByLabelText("toolbar-print").click();

        cy.get("@consoleLog").should(
          "have.been.calledWith",
          `<img src="${wideImage}" alt="pic" width="150" height="75">`
        );
      });

      it("shrinks the image when dragging a left handle inward", () => {
        cy.mount(<ProductRichEditor value={htmlImage} />);

        cy.findByAltText("pic").click();
        dragHandle("top-left", 20);

        cy.findByAltText("pic")
          .should("have.attr", "width", "80")
          .and("have.attr", "height", "40");
      });

      it("saves a resized markdown image as html", () => {
        cy.window().then((win) => {
          cy.spy(win.console, "log").as("consoleLog");
        });

        cy.mount(<ProductRichEditor value={`![pic](${wideImage})`} />);

        cy.findByAltText("pic").click();
        dragHandle("bottom-right", 50);

        cy.findByLabelText("toolbar-print").click();

        cy.get("@consoleLog").should(
          "have.been.calledWith",
          `<img src="${wideImage}" alt="pic" width="150" height="75">`
        );
      });

      context("when the image is taller than the editor", () => {
        // Asserts whether the handle is what the user sees and grabs at its center.
        function expectHandleShown(corner: string, isShown: boolean) {
          cy.findByLabelText(`rich-editor-image-handle-${corner}`).should(
            ($handle) => {
              const handle = $handle[0];
              const { left, top, width, height } =
                handle.getBoundingClientRect();
              const atCenter = handle.ownerDocument.elementFromPoint(
                left + width / 2,
                top + height / 2
              );

              expect(atCenter === handle).to.equal(isShown);
            }
          );
        }

        beforeEach(() => {
          cy.viewport(800, 600);
          cy.mount(
            <ProductRichEditor
              value={`<img src="${wideImage}" alt="pic" width="1000" height="500">`}
            />
          );

          cy.findByAltText("pic").click("top");
        });

        it("hides the handles beyond the editor's edge", () => {
          expectHandleShown("bottom-right", false);
        });

        it("keeps the handles inside the editor shown", () => {
          expectHandleShown("top-left", true);
        });

        it("reveals the handles once scrolled into the editor", () => {
          cy.findByRole("textbox").scrollTo("bottom");

          expectHandleShown("bottom-right", true);
        });
      });

      it("shows no handles when resizing is disallowed", () => {
        cy.mount(
          <ProductRichEditor
            value={htmlImage}
            formatting={{ allowImageResizing: false }}
          />
        );

        cy.findByAltText("pic").click();

        cy.findByLabelText("rich-editor-image-handle-top-left").should(
          "not.exist"
        );
      });

      it("shows no handles in view-only mode", () => {
        cy.mount(<ProductRichEditor value={htmlImage} mode="view-only" />);

        cy.findByAltText("pic").click({ force: true });

        cy.findByLabelText("rich-editor-image-handle-top-left").should(
          "not.exist"
        );
      });
    });

    context("allowAttachFile", () => {
      const firstImage = {
        contents: Cypress.Buffer.from("first"),
        fileName: "first.png",
      };
      const secondImage = {
        contents: Cypress.Buffer.from("second"),
        fileName: "second.png",
      };

      const toImage = async ({ file }: RichEditorFileDroppedArgs) =>
        `<img src="${file.name}">`;

      function attachFiles(files: (typeof firstImage)[]) {
        cy.findByRole("textbox").click();
        cy.findByLabelText("rich-editor-toolbar-attach-file").click();
        cy.findByLabelText("file-drop-box-area").selectFile(files, {
          action: "drag-drop",
        });
      }

      it("inserts the markup each dropped file resolves to", () => {
        cy.window().then((win) => {
          cy.spy(win.console, "log").as("consoleLog");
        });

        cy.mount(
          <ProductRichEditor
            value="Hi"
            formatting={{ allowAttachFile: true }}
            fileAttacher={{ onFileDropped: toImage }}
          />
        );

        attachFiles([firstImage, secondImage]);

        cy.findByLabelText("toolbar-print").click();

        cy.get("@consoleLog").should(
          "have.been.calledWith",
          'Hi<img src="first.png"><img src="second.png">'
        );
      });

      it("inserts inline markdown into the caret's paragraph", () => {
        cy.window().then((win) => {
          cy.spy(win.console, "log").as("consoleLog");
        });

        cy.mount(
          <ProductRichEditor
            value="Hi"
            formatting={{ allowAttachFile: true }}
            fileAttacher={{
              onFileDropped: async ({ file }) =>
                `![${file.name}](${file.name})`,
            }}
          />
        );

        attachFiles([firstImage]);

        cy.findByLabelText("toolbar-print").click();

        cy.get("@consoleLog").should(
          "have.been.calledWith",
          "Hi![first.png](first.png)"
        );
      });

      context("when the content has edge newlines", () => {
        function mountWithContent(content: string) {
          cy.mount(
            <ProductRichEditor
              value="Hi"
              formatting={{ allowAttachFile: true }}
              fileAttacher={{ onFileDropped: async () => content }}
            />
          );

          attachFiles([firstImage]);
          cy.findByRole("textbox").find("img").should("exist");
        }

        it("starts the content on a new line after a leading newline", () => {
          mountWithContent('\n<img src="first.png">');

          cy.findByRole("textbox").find("p").eq(0).should("have.text", "Hi");
          cy.findByRole("textbox").find("p").eq(1).find("img").should("exist");
        });

        it("keeps the caret right after the content without a trailing newline", () => {
          mountWithContent('\n<img src="first.png">');

          cy.findByRole("textbox").realType("x");

          cy.findByRole("textbox").find("p").eq(1).should("have.text", "x");
        });

        it("moves the caret to a new line after a trailing newline", () => {
          mountWithContent('<img src="first.png">\n');

          cy.findByRole("textbox").realType("x");

          cy.findByRole("textbox").find("p").eq(0).find("img").should("exist");
          cy.findByRole("textbox").find("p").eq(1).should("have.text", "x");
        });
      });

      it("closes the dialog once every file succeeds", () => {
        cy.mount(
          <ProductRichEditor
            formatting={{ allowAttachFile: true }}
            fileAttacher={{ onFileDropped: toImage }}
          />
        );

        attachFiles([firstImage]);

        cy.findByLabelText("file-drop-box-area").should("not.exist");
      });

      it("shows the reason a file fails", () => {
        cy.mount(
          <ProductRichEditor
            formatting={{ allowAttachFile: true }}
            fileAttacher={{
              onFileDropped: async () => {
                throw new Error("File is too large");
              },
            }}
          />
        );

        attachFiles([firstImage]);

        cy.findByText("File is too large").should("exist");
      });

      it("passes the remaining props to the drop box", () => {
        cy.mount(
          <ProductRichEditor
            formatting={{ allowAttachFile: true }}
            fileAttacher={{
              onFileDropped: toImage,
              placeholder: "Drop an image here",
            }}
          />
        );

        cy.findByRole("textbox").click();
        cy.findByLabelText("rich-editor-toolbar-attach-file").click();

        cy.findByText("Drop an image here").should("exist");
      });

      it("widens the dialog to fit the drop box", () => {
        cy.viewport(1000, 700);
        cy.mount(
          <ProductRichEditor
            formatting={{ allowAttachFile: true }}
            fileAttacher={{ onFileDropped: toImage }}
          />
        );

        cy.findByRole("textbox").click();
        cy.findByLabelText("rich-editor-toolbar-attach-file").click();

        cy.findByLabelText("dialog-wrapper").should(
          "have.css",
          "width",
          "560px"
        );
      });

      it("titles the dialog with the given label", () => {
        cy.mount(
          <ProductRichEditor
            formatting={{ allowAttachFile: true }}
            fileAttacher={{ onFileDropped: toImage }}
            labels={{ attachFileDialogTitle: "Upload a picture" }}
          />
        );

        cy.findByRole("textbox").click();
        cy.findByLabelText("rich-editor-toolbar-attach-file").click();

        cy.findByText("Upload a picture").should("exist");
      });

      it("draws the attach button with the given icon", () => {
        cy.mount(
          <>
            <RiImageAddLine aria-label="expected-icon" />
            <ProductRichEditor
              formatting={{ allowAttachFile: true }}
              fileAttacher={{ onFileDropped: toImage }}
              icons={{ attachFile: { image: RiImageAddLine } }}
            />
          </>
        );

        cy.findByLabelText("expected-icon")
          .find("path")
          .invoke("attr", "d")
          .then((expectedPath) => {
            cy.findByLabelText("rich-editor-toolbar-attach-file")
              .find("path")
              .should("have.attr", "d", expectedPath);
          });
      });

      it("calls the drop box onComplete", () => {
        const onComplete = cy.spy().as("onComplete");

        cy.mount(
          <ProductRichEditor
            formatting={{ allowAttachFile: true }}
            fileAttacher={{ onFileDropped: toImage, onComplete }}
          />
        );

        attachFiles([firstImage]);

        cy.get("@onComplete").should("have.been.calledOnce");
      });
    });

    context("embedFile", () => {
      const greeting = new File(["hi"], "greeting.txt", { type: "text/plain" });

      it("reads the file as a data url", () => {
        cy.wrap(RichEditor.embedFile(greeting)).should(
          "eq",
          "data:text/plain;base64,aGk="
        );
      });

      it("rejects a file larger than maxBytes", () => {
        const embedding = RichEditor.embedFile(greeting, { maxBytes: 1 });
        const reason = embedding.then(
          () => "",
          (error: Error) => error.message
        );

        cy.wrap(reason).should("eq", "greeting.txt is larger than 1 B");
      });
    });

    context("allowUnorderedList", () => {
      context("with true and typing", () => {
        it("renders the markdown with *", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(
            <ProductRichEditor
              formatting={{
                allowUnorderedList: true,
              }}
              value="* Test"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "* Test123");
        });

        it("renders the html with <ul><li>", () => {
          cy.mount(
            <ProductRichEditor
              formatting={{
                allowUnorderedList: true,
              }}
              value="* Test"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should("eq", "<ul><li>Test123</li></ul>");
        });
      });

      context("with false and typing", () => {
        it("renders the markdown without *", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(
            <ProductRichEditor
              formatting={{
                allowUnorderedList: false,
              }}
              value="* Test"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "Test123");
        });

        it("renders the html without <ul><li>", () => {
          cy.mount(
            <ProductRichEditor
              formatting={{
                allowUnorderedList: false,
              }}
              value="* Test"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should("eq", "<p>Test123</p>");
        });
      });
    });

    context("allowOrderedList", () => {
      context("with true and typing", () => {
        it("renders the markdown with number", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(
            <ProductRichEditor
              formatting={{
                allowOrderedList: true,
              }}
              value="1. Test"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "1. Test123");
        });

        it("renders the html with <ol><li>", () => {
          cy.mount(
            <ProductRichEditor
              formatting={{
                allowOrderedList: true,
              }}
              value="1. Test"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should("eq", "<ol><li>Test123</li></ol>");
        });
      });

      context("with false and typing", () => {
        it("renders the markdown without number", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(
            <ProductRichEditor
              formatting={{
                allowOrderedList: false,
              }}
              value="1. Test"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "Test123");
        });

        it("renders the html without <ol><li>", () => {
          cy.mount(
            <ProductRichEditor
              formatting={{
                allowOrderedList: false,
              }}
              value="1. Test"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should("eq", "<p>Test123</p>");
        });
      });
    });

    context("allowHeading", () => {
      context("with true and typing", () => {
        it("renders the markdown with #", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(
            <ProductRichEditor
              formatting={{
                allowHeading: true,
              }}
              value="# Test"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "# Test123");
        });

        it("renders the html with <h1>", () => {
          cy.mount(
            <ProductRichEditor
              formatting={{
                allowHeading: true,
              }}
              value="# Test"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should("eq", "<h1>Test123</h1>");
        });
      });

      context("with false and typing", () => {
        it("renders the markdown without #", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(
            <ProductRichEditor
              formatting={{
                allowHeading: false,
              }}
              value="# Test"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "Test123");
        });

        it("renders the html without <h1>", () => {
          cy.mount(
            <ProductRichEditor
              formatting={{
                allowHeading: false,
              }}
              value="# Test"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should("eq", "<p>Test123</p>");
        });
      });
    });

    context("allowCheckboxes", () => {
      context("with true and typing", () => {
        it("renders the markdown with [ ]", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(
            <ProductRichEditor
              formatting={{
                allowCheckBoxes: true,
              }}
              value="[ ] Test"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should("have.been.calledWith", "[ ] Test123");
        });

        it("renders the html with checkbox", () => {
          cy.mount(
            <ProductRichEditor
              formatting={{
                allowCheckBoxes: true,
              }}
              value="[ ] Test"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should(
              "eq",
              `<p><input type="checkbox" class="coneto-checkbox-wrapper" contenteditable="false" data-checked="false" style="cursor: pointer;"> Test123</p>`
            );
        });
      });

      context("with false and typing", () => {
        it("renders the markdown without [ ]", () => {
          cy.window().then((win) => {
            cy.spy(win.console, "log").as("consoleLog");
          });

          cy.mount(
            <ProductRichEditor
              formatting={{
                allowCheckBoxes: false,
              }}
              value="[ ] Test"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByLabelText("toolbar-print").click();

          cy.get("@consoleLog").should(
            "have.been.calledWith",
            "\\[ \\] Test123"
          );
        });

        it("renders the html without checkbox", () => {
          cy.mount(
            <ProductRichEditor
              formatting={{
                allowCheckBoxes: false,
              }}
              value="[ ] Test"
            />
          );

          cy.findByRole("textbox").click().realType("123");

          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should("eq", "<p>[ ] Test123</p>");
        });
      });
    });
  });

  context("tokenRenderers", () => {
    function ProductRichEditorWithTokenRenderers() {
      const editorRef = useRef<RichEditorRef>(null);

      const [value, setValue] = useState(
        `The authentication redesign has been assigned to <{["alim"]}> . Please review the latest mockups before the standup.`
      );
      const [printValue, setPrintValue] = useState("");

      const TOOLBAR_RIGHT_PANEL_ACTIONS = (
        <RichEditor.ToolbarButton
          icon={{ image: RiPrinterFill }}
          onClick={() => {
            setPrintValue(value);
          }}
        >
          Print
        </RichEditor.ToolbarButton>
      );

      return (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <RichEditor
            ref={editorRef}
            onChange={(e) => setValue(e)}
            onKeyDown={(e) => {
              if (e.key !== "[") return;

              const sel = window.getSelection();
              if (!sel || !sel.rangeCount) return;

              const range = sel.getRangeAt(0);
              const node = range.startContainer;
              if (node.nodeType !== Node.TEXT_NODE) return;

              const beforeCaret = (node.textContent ?? "").slice(
                0,
                range.startOffset
              );
              if (!beforeCaret.endsWith("<{")) return;

              e.preventDefault();

              const delRange = document.createRange();
              delRange.setStart(node, range.startOffset - 2);
              delRange.setEnd(node, range.startOffset);
              delRange.deleteContents();

              const tokenSpan = document.createElement("span");
              tokenSpan.dataset.tokenStart = "<{[";
              tokenSpan.dataset.tokenEnd = "]}>";
              tokenSpan.dataset.tokenWord = '"mention"';
              tokenSpan.dataset.tokenType = "custom-token-";

              const inner = document.createElement("span");
              inner.contentEditable = "false";
              tokenSpan.appendChild(inner);

              const zws = document.createTextNode("\u200B");

              // Insert both nodes as a single fragment so the sibling order
              // (tokenSpan, then zws) is deterministic \u2014 two sequential
              // insertNode() calls on the same range don't reliably
              // preserve insertion order across browsers.
              const fragment = document.createDocumentFragment();
              fragment.appendChild(tokenSpan);
              fragment.appendChild(zws);

              const currentRange = sel.getRangeAt(0);
              currentRange.insertNode(fragment);

              const afterRange = document.createRange();
              afterRange.setStartAfter(zws);
              afterRange.collapse(true);
              sel.removeAllRanges();
              sel.addRange(afterRange);
            }}
            value={value}
            tokenRenderers={{
              "<{[": {
                endToken: "]}>",
                render: (word) => {
                  const parsed = JSON.parse(`[${word}]`);
                  const [username] = parsed;
                  return (
                    <Badge
                      contentEditable
                      suppressContentEditableWarning
                      onInput={(e) => {
                        const text =
                          (e.currentTarget as HTMLElement).innerText
                            ?.trim()
                            .replace(/^@/, "") ?? "";

                        const tokenSpan = (
                          e.currentTarget as HTMLElement
                        ).closest<HTMLElement>("[data-token-start]");

                        if (tokenSpan) {
                          tokenSpan.dataset.tokenWord = `"${text}"`;
                        }
                      }}
                      onBlur={() => {
                        // Always sync immediately on blur — no debounce needed
                        editorRef.current?.syncTokens();
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        console.log("Mention clicked:", username);
                      }}
                      withCircle
                      caption={`@${username}`}
                    />
                  );
                },
              },
            }}
            toolbarRightPanel={TOOLBAR_RIGHT_PANEL_ACTIONS}
          />
          {printValue !== "" && (
            <pre
              style={{
                padding: 28,
                background: "#D3D3D3",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              {printValue}
            </pre>
          )}
        </div>
      );
    }

    context("when given rule with <{[{name}]}>", () => {
      context("when pressing backspace and control z", () => {
        context("when print the markdown", () => {
          it("should still renders properly markdown", () => {
            cy.mount(<ProductRichEditorWithTokenRenderers />);
            cy.findByRole("textbox")
              .findAllByLabelText("badge")
              .eq(0)
              .should("have.text", "@alim");
            cy.findByRole("textbox").type("{selectAll}{backspace}test");
            cy.findByText("Print").click();

            cy.get("pre").should("have.text", "test");
            cy.wait(300);

            cy.window().then((win) => {
              const editor = win.document.querySelector('[role="textbox"]');
              editor.dispatchEvent(
                new win.KeyboardEvent("keydown", {
                  key: "z",
                  metaKey: true,
                  bubbles: true,
                  cancelable: true,
                })
              );
              win.document.execCommand("undo");
            });
            cy.wait(300);
            cy.findByText("Print").click();

            cy.get("pre").should(
              "have.text",
              'The authentication redesign has been assigned to <{["alim"]}> . Please review the latest mockups before the standup.'
            );
          });
        });
      });

      it("should shows the component with this rule", () => {
        cy.mount(<ProductRichEditorWithTokenRenderers />);
        cy.findByRole("textbox")
          .findAllByLabelText("badge")
          .eq(0)
          .should("have.text", "@alim");
      });

      context("when print value", () => {
        it("renders the markdown as well", () => {
          cy.mount(<ProductRichEditorWithTokenRenderers />);

          cy.findByText("Print").click();

          cy.get("pre").should(
            "have.text",
            'The authentication redesign has been assigned to <{["alim"]}> . Please review the latest mockups before the standup.'
          );
        });
      });

      context("when pressing <{[ to show <{[{name}]}>", () => {
        it("should renders new badge", () => {
          cy.mount(<ProductRichEditorWithTokenRenderers />);
          cy.findByRole("textbox").realClick().realType("{enter} <{[ Test 123");

          cy.findAllByLabelText("badge").eq(1).should("have.text", "@mention");
        });

        context("when print value", () => {
          it("renders the markdown properly", () => {
            cy.mount(<ProductRichEditorWithTokenRenderers />);

            cy.findByRole("textbox")
              .realClick()
              .realType("{enter} <{[ Test 123");

            cy.findAllByLabelText("badge")
              .eq(1)
              .should("have.text", "@mention");

            cy.wait(1000);

            cy.findByText("Print").click();

            cy.get("pre").should(($pre) => {
              const lines = $pre.text().split("\n");

              expect(lines[1]?.trim()).to.eq('<{["mention"]}> Test 123');
            });
          });
        });
      });
    });
  });

  context("id", () => {
    context("code-editor mode", () => {
      beforeEach(() => {
        cy.mount(
          <ProductRichEditor
            mode="code-editor"
            value=""
            codeEditor={{
              id: "test123",
            }}
          />
        );
      });

      it("renders the id in the parent", () => {
        cy.get("#test123").should("exist");
      });
    });

    context("code-editor mode without id", () => {
      it("keeps the generated id stable while typing", () => {
        cy.mount(<ProductRichEditor mode="code-editor" value="" />);

        cy.get("[id^='code-mirror-block-']")
          .invoke("attr", "id")
          .then((generatedId) => {
            cy.findByRole("textbox", { name: "rich-editor-code" })
              .realClick()
              .realType("a");

            cy.get("[id^='code-mirror-block-']").should(
              "have.attr",
              "id",
              generatedId
            );
          });
      });
    });

    context("non code-editor mode", () => {
      beforeEach(() => {
        cy.mount(
          <ProductRichEditor
            mode="markdown-editor"
            value=""
            id="markdown-editor-21"
          />
        );
      });

      it("renders the id in the parent", () => {
        cy.get("#markdown-editor-21").should("exist");
      });
    });
  });

  context("styles", () => {
    it("applies codeEditorStyle to the code editor", () => {
      cy.mount(
        <ProductRichEditor
          mode="code-editor"
          value=""
          styles={{
            codeEditorStyle: css`
              min-height: 321px;
            `,
          }}
        />
      );

      cy.get(".cm-editor").parent().should("have.css", "min-height", "321px");
    });
  });

  context("mode", () => {
    context("with view-only", () => {
      const viewOnlyPlainTextValue = `                              Systatum Antrikan License
                                            Version 1.0, 2026
                                 https://systatum.com/licenses/

  TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

  1.  Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.`;
      beforeEach(() => {
        cy.mount(
          <ProductRichEditor
            mode="view-only"
            height={400}
            value={viewOnlyPlainTextValue}
          />
        );
        cy.wait(600);
      });

      it("should not shows code editor", () => {
        cy.findAllByLabelText("rich-editor-content")
          .first()
          .should("contain.text", "Systatum Antrikan License")
          .and("contain.text", "Version 1.0, 2026")
          .and("contain.text", "https://systatum.com/licenses/");

        cy.findAllByLabelText("rich-editor-code").should("not.exist");
      });

      context("when typing the editor", () => {
        it("should not change the value", () => {
          cy.findByRole("textbox").type("{selectall}{backspace}test 123");

          cy.findAllByLabelText("rich-editor-content")
            .first()
            .should("contain.text", "Systatum Antrikan License")
            .and("contain.text", "Version 1.0, 2026")
            .and("contain.text", "https://systatum.com/licenses/");
        });
      });
    });

    context("with code-editor", () => {
      beforeEach(() => {
        cy.mount(<ProductRichEditor mode="code-editor" value="" />);
        cy.wait(600);
      });

      it("should renders code editor mode ", () => {
        cy.findAllByLabelText("rich-editor-code").should("exist");
      });

      context("when given actions", () => {
        it("renders the button in the toolbar", () => {
          cy.findAllByLabelText("rich-editor-code").should("exist");
          cy.findAllByLabelText("rich-editor-toolbar-button").should(
            "have.text",
            "Run"
          );
        });

        context("when clicking", () => {
          it("renders the console with content in the toolbar ", () => {
            cy.window().then((win) => {
              cy.spy(win.console, "log").as("consoleLog");
            });
            cy.mount(<ProductRichEditor mode="code-editor" value="" />);
            cy.wait(400);
            cy.findByLabelText("rich-editor-code")
              .realClick()
              .realType("Test 123");
            cy.findAllByLabelText("rich-editor-code").should("exist");

            cy.findAllByLabelText("rich-editor-toolbar-button")
              .should("have.text", "Run")
              .click();

            cy.get("@consoleLog").should(
              "have.been.calledWith",
              "compile the content: Test 123"
            );
          });
        });
      });

      context("when initialize value", () => {
        it("should renders the value code", () => {
          const code = `import { Button } from "@systatum/coneto/button"

    function Content(){
      return <Button variant="primary">Your caption</Button>
    }

    export default Content`;
          cy.mount(<ProductRichEditor mode="code-editor" value={code} />);
          cy.shouldHaveEditorFromValue("rich-editor-code", code);
        });
      });

      context("when pressing character", () => {
        it("should renders the value code", () => {
          cy.shouldHaveEditorFromValue("rich-editor-code", "");

          // monaco unique, so we should declare with real type (can't interact with DOM)
          cy.findByLabelText("rich-editor-code")
            .realClick()
            .realType("const x = 1");
          cy.shouldHaveEditorFromValue("rich-editor-code", "const x = 1");
        });
      });

      context("when pressing enter inside an indented block", () => {
        it("keeps the current line indentation", () => {
          cy.mount(
            <ProductRichEditor
              mode="code-editor"
              value={"func a() {\n  let i = 0;\n}"}
            />
          );

          cy.get(".cm-line").contains("let i = 0;").realClick();
          cy.findByRole("textbox", { name: "rich-editor-code" }).type(
            "{end}{enter}let j = 1;"
          );

          cy.get(".cm-line").should(($lines) => {
            expect($lines.eq(1).text()).to.eq("  let i = 0;");
            expect($lines.eq(2).text()).to.eq("  let j = 1;");
          });
        });

        it("keeps indentation after switching to rust", () => {
          cy.mount(
            <ProductRichEditor
              mode="code-editor"
              value=""
              codeEditor={{ language: "cpp" }}
            />
          );

          cy.findByRole("combobox").click();
          cy.findByText("Rust").click();

          cy.findByRole("textbox", { name: "rich-editor-code" })
            .realClick()
            .type("func a() {{}{enter}const i = 0;{enter}const j = 1;");

          cy.get(".cm-line").should(($lines) => {
            expect($lines.eq(1).text()).to.eq("    const i = 0;");
            expect($lines.eq(2).text()).to.eq("    const j = 1;");
          });
        });
      });
    });
  });

  context("with markdown-editor", () => {
    beforeEach(() => {
      cy.mount(<ProductRichEditor mode="markdown-editor" value="" />);
      cy.wait(1000);
    });

    it("should renders the button markdown", () => {
      cy.findAllByLabelText("rich-editor-toolbar-code-block").should("exist");
    });

    context("when pressing toolbar code block", () => {
      it("renders the code-editor", () => {
        cy.findByLabelText("rich-editor-code").should("not.exist");
        cy.findAllByLabelText("rich-editor-toolbar-code-block")
          .should("exist")
          .click();
        cy.findByLabelText("rich-editor-code").should("exist");
      });

      context("when open the combobox", () => {
        it("renders properly list element (not removed padding)", () => {
          cy.findByLabelText("rich-editor-code").should("not.exist");
          cy.findByLabelText("rich-editor-content")
            .click()
            .should("be.focused")
            .type("- Test{enter}{enter}");
          cy.findAllByLabelText("rich-editor-toolbar-code-block")
            .should("exist")
            .click();
          cy.findByLabelText("rich-editor-code").should("exist");
          cy.findByRole("combobox").click();

          // editor list padding
          cy.get("li").eq(0).should("have.css", "padding", "0px");

          // combobox list padding
          cy.get("li").eq(1).should("have.css", "padding", "8px 12px");
        });
      });
    });

    context("when typing triple backtick", () => {
      it("renders the code-editor", () => {
        cy.findByLabelText("rich-editor-code").should("not.exist");
        cy.findByLabelText("rich-editor-content").realClick().type("```");
        cy.findByLabelText("rich-editor-code").should("exist");
      });
    });

    context("when pressing enter inside a code block", () => {
      it("keeps the current line indentation", () => {
        cy.mount(
          <ProductRichEditor
            mode="markdown-editor"
            value={"```go\nfunc a() {\n\tlet i = 0;\n}\n```"}
          />
        );

        cy.findByRole("textbox", { name: "rich-editor-code" }).should("exist");

        cy.get(".cm-line").contains("let i = 0;").realClick();
        cy.findByRole("textbox", { name: "rich-editor-code" }).type(
          "{end}{enter}let j = 1;"
        );

        cy.get(".cm-line").should(($lines) => {
          expect($lines.eq(1).text()).to.eq("\tlet i = 0;");
          expect($lines.eq(2).text()).to.eq("\tlet j = 1;");
        });
      });
    });

    context("when given json, shell and markdown code blocks", () => {
      it("labels each block with its language", () => {
        cy.mount(
          <ProductRichEditor
            mode="markdown-editor"
            codeEditor={{ languageOptions: ["json", "sh", "md"] }}
            value={
              '```json\n{"a": 1}\n```\n\n```shell\necho hi\n```\n\n```markdown\n# Title\n```'
            }
          />
        );

        cy.findAllByLabelText("rich-editor-code").should("have.length", 3);
        cy.findByDisplayValue("JSON").should("exist");
        cy.findByDisplayValue("Shell").should("exist");
        cy.findByDisplayValue("Markdown").should("exist");
      });
    });

    context("when code blocks follow each other", () => {
      it("keeps a gap between them", () => {
        cy.mount(
          <RichEditor
            mode="markdown-editor"
            value={"```python\nimport os\n```\n\n```python\nprint(os)\n```"}
          />
        );

        cy.findAllByLabelText("rich-editor-code").should("have.length", 2);
        cy.get("[data-cm-block-id]").then(($blocks) => {
          const first = $blocks[0].getBoundingClientRect();
          const second = $blocks[1].getBoundingClientRect();
          expect(second.top - first.bottom).to.be.at.least(6);
        });
      });
    });

    context("when closing a code block's language picker", () => {
      function openPicker() {
        cy.mount(
          <div style={{ padding: 20 }}>
            <RichEditor
              mode="markdown-editor"
              value={"Intro\n\n```shell\necho hi\n```\n"}
              codeEditor={{ languageOptions: ["py", "sh", "md"] }}
              onChange={cy.stub().as("change")}
            />
          </div>
        );
        cy.findAllByLabelText("rich-editor-code").should("have.length", 1);
        cy.findByRole("combobox").realClick();
      }

      it("reports no change when closed by clicking away", () => {
        openPicker();
        cy.contains("Intro").realClick();
        cy.wait(300);
        cy.get("@change").should("not.have.been.called");
      });

      it("reports no change when the same language is picked", () => {
        openPicker();
        cy.findByRole("option", { name: "Shell" }).realClick();
        cy.wait(300);
        cy.get("@change").should("not.have.been.called");
      });

      it("reports a change when another language is picked", () => {
        openPicker();
        cy.findByRole("option", { name: "Python" }).realClick();
        cy.get("@change")
          .its("lastCall.args.0")
          .should("match", /```python\necho hi\n```/);
      });
    });

    context("when editing inside a code block", () => {
      function lastMarkdown() {
        return cy.get("@change").its("lastCall.args.0");
      }

      it("keeps the block fenced and the rest of the markdown as is", () => {
        cy.mount(
          <RichEditor
            mode="markdown-editor"
            value={"# Title\n\n```py\nx = 1\n```"}
            onChange={cy.stub().as("change")}
          />
        );

        cy.get(".cm-line").contains("x = 1").realClick();
        cy.findByRole("textbox", { name: "rich-editor-code" }).type("{end}2");

        lastMarkdown().should("match", /^# Title\s*\n```\w*\nx = 12\n```\s*$/);
      });

      it("fences past the backticks in its code", () => {
        cy.mount(
          <RichEditor
            mode="markdown-editor"
            value={"````md\n```sh\nls\n```\n````"}
            onChange={cy.stub().as("change")}
          />
        );

        cy.findAllByLabelText("rich-editor-code").should("have.length", 1);
        cy.get(".cm-line").first().realClick();
        cy.realPress("ArrowDown");
        cy.realPress("End");
        cy.realType("a");

        lastMarkdown().should("match", /^````\w*\n```sh\nlsa\n```\n````\s*$/);
      });
    });

    context("complex behavior", () => {
      beforeEach(() => {
        cy.findByLabelText("rich-editor-code").should("not.exist");
        cy.findByLabelText("rich-editor-content")
          .click()
          .should("be.focused")
          .type("Test{enter}```");
      });
      context(
        "when line 1 is text, line 2 is empty, line 3 code editor",
        () => {
          context("when typing arrow up", () => {
            it("should respect the empty space", () => {
              cy.findByLabelText("rich-editor-content")
                .realClick()
                .realType("{uparrow}");

              cy.window().then((win) => {
                const sel = win.getSelection();
                const anchorNode = sel?.anchorNode;

                // The empty <p><br></p> — anchorNode will be the <p> itself or its <br>
                const el =
                  anchorNode instanceof Element
                    ? anchorNode
                    : anchorNode?.parentElement;

                // Should NOT be inside the monaco/code block
                expect(el?.closest("[data-cm-block-id]")).to.be.null;

                // Should equal on the line 1 (a <p> with text "Test")
                expect(el?.textContent?.trim()).to.equal("Test");

                // Should be a <p> with BR element (the empty line 2)
                expect(el?.nodeName).to.equal("P");
              });
            });
          });
        }
      );

      context("when triple backtick after arrow down", () => {
        beforeEach(() => {
          cy.findByLabelText("rich-editor-content")
            .realClick()
            .realType("{downarrow}```");

          // Wait for the second Monaco instance to actually finish mounting
          // before any dependent test proceeds — under heavy load (e.g. deep
          // into a full-suite run) its async initialization can take well
          // over the default 4s command timeout.
          cy.findAllByLabelText("rich-editor-code", { timeout: 15000 }).should(
            "have.length",
            2
          );
        });

        it("should render double code-editor", () => {
          cy.findAllByLabelText("rich-editor-code").should("have.length", 2);
        });

        context("when typing arrow up", () => {
          it("should move to markdown-editor first", () => {
            cy.realType("{uparrow}");

            cy.findByLabelText("rich-editor-content").should("be.focused");
          });
        });
      });
    });

    context("when code-editor was created", () => {
      beforeEach(() => {
        cy.findByLabelText("rich-editor-code").should("not.exist");
        cy.findByLabelText("rich-editor-content")
          .click()
          .should("be.focused")
          .type("```");
      });

      context("when typing arrow up", () => {
        it("should move to the upside in rich-editor", () => {
          cy.findByLabelText("rich-editor-content").should("not.be.focused");

          cy.findByLabelText("rich-editor-code")
            .realClick()
            .realType("const x = 1{uparrow}{uparrow}");

          cy.findByLabelText("rich-editor-content").should("be.focused");
        });
      });

      context("when typing arrow down", () => {
        it("should move to the downside in rich-editor", () => {
          cy.findByLabelText("rich-editor-content").should("not.focused");

          cy.findByLabelText("rich-editor-code").realType(
            "const x = 1{downarrow}{downarrow}"
          );

          cy.findByLabelText("rich-editor-content").should("be.focused");
        });
      });

      context("when typing backspace", () => {
        context("when value is empty", () => {
          it("should remove the code editor", () => {
            cy.findByLabelText("rich-editor-content").should("not.focused");

            cy.findByLabelText("rich-editor-code").realType("{backspace}");

            cy.findByLabelText("rich-editor-code").should("not.exist");
          });
        });

        context("when value is not empty", () => {
          it("only remove value on the code editor", () => {
            cy.findByLabelText("rich-editor-content").should("not.focused");

            cy.findByLabelText("rich-editor-code").realType("value{backspace}");

            cy.shouldHaveEditorFromValue("rich-editor-code", "valu");
          });
        });
      });
    });
  });

  context("height", () => {
    context("when given 300px", () => {
      it("renders a textarea with 300px", () => {
        cy.mount(
          <ProductRichEditor
            value={generateSentence({ minLen: 250, maxLen: 250, seed: 1234 })}
            height={300}
          />
        );
        cy.findByLabelText("rich-editor-content").should(
          "have.css",
          "height",
          "300px"
        );
      });
    });
  });

  context("autogrow", () => {
    context("when given true", () => {
      it("renders a textarea that grows with content", () => {
        cy.mount(
          <ProductRichEditor
            autogrow
            value={generateSentence({ minLen: 250, maxLen: 250, seed: 1234 })}
          />
        );
        cy.findByLabelText("rich-editor-content")
          .should("have.css", "min-height", "200px")
          .and("have.css", "overflow-y", "hidden")
          .and(($editor) => {
            // Long content grows past the min height instead of scrolling
            // inside a fixed box, so keep the assertion off the exact pixel
            // height, which shifts with font wrapping.
            expect(parseFloat($editor.css("height"))).to.be.greaterThan(200);
          });
      });

      context("when pressing enter", () => {
        it("increases the textarea height accordingly", () => {
          cy.mount(
            <ProductRichEditor
              autogrow
              value={generateSentence({ minLen: 250, maxLen: 250, seed: 1234 })}
            />
          );
          cy.findByLabelText("rich-editor-content")
            .then(($editor) => cy.wrap(parseFloat($editor.css("height"))))
            .then((before) => {
              cy.findByLabelText("rich-editor-content")
                .click()
                .type("{enter}{enter}{enter}")
                .then(($editor) => {
                  expect(parseFloat($editor.css("height"))).to.be.greaterThan(
                    before
                  );
                });
            });
        });
      });
    });

    context("when given false", () => {
      it("renders a textarea with fixed height", () => {
        cy.mount(
          <ProductRichEditor
            value={generateSentence({ minLen: 200, maxLen: 250, seed: 1234 })}
          />
        );
        cy.findAllByLabelText("rich-editor-content").should(
          "have.css",
          "height",
          "200px"
        );
      });

      context("when pressing enter", () => {
        it("maintains the fixed textarea height", () => {
          cy.mount(
            <ProductRichEditor
              value={generateSentence({ minLen: 200, maxLen: 250, seed: 1234 })}
            />
          );
          cy.findAllByLabelText("rich-editor-content")
            .should("have.css", "height", "200px")
            .click()
            .type("{enter}{enter}{enter}");

          cy.findAllByLabelText("rich-editor-content").should(
            "have.css",
            "height",
            "200px"
          );
        });
      });
    });
  });

  context("selection behavior", () => {
    context("when selecting bold text outside the editor", () => {
      it("does not update the editor bold state", () => {
        function Wrapper() {
          return (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "4px",
              }}
            >
              <RichEditor value="test" />
              <div
                data-testid="external-bold"
                style={{
                  fontWeight: "bold",
                }}
              >
                This is text with font bold
              </div>
            </div>
          );
        }

        cy.mount(<Wrapper />);
        cy.findByLabelText("rich-editor-toolbar-bold").should(
          "have.attr",
          "aria-pressed",
          "false"
        );

        cy.get('[data-testid="external-bold"]').then(($el) => {
          cy.window().then((win) => {
            const range = win.document.createRange();
            range.selectNodeContents($el[0]);

            const sel = win.getSelection();
            sel?.removeAllRanges();
            sel?.addRange(range);
          });
        });

        cy.findByLabelText("rich-editor-toolbar-bold").should(
          "have.attr",
          "aria-pressed",
          "false"
        );
      });
    });

    context("when selecting italic text outside the editor", () => {
      it("does not update the editor italic state", () => {
        function Wrapper() {
          return (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "4px",
              }}
            >
              <RichEditor value="test" />
              <div
                data-testid="external-italic"
                style={{
                  fontStyle: "italic",
                }}
              >
                This is text with font italic
              </div>
            </div>
          );
        }

        cy.mount(<Wrapper />);
        cy.findByLabelText("rich-editor-toolbar-italic").should(
          "have.attr",
          "aria-pressed",
          "false"
        );

        cy.get('[data-testid="external-italic"]').then(($el) => {
          cy.window().then((win) => {
            const range = win.document.createRange();
            range.selectNodeContents($el[0]);

            const sel = win.getSelection();
            sel?.removeAllRanges();
            sel?.addRange(range);
          });
        });

        cy.findAllByLabelText("rich-editor-toolbar-italic").should(
          "have.attr",
          "aria-pressed",
          "false"
        );
      });
    });
  });

  context("with mounted-state guard", () => {
    it("safely aborts async parsing after unmount", () => {
      cy.stub(marked, "parse").callsFake(
        () =>
          new Promise((resolve) => {
            setTimeout(() => resolve("<p>test</p>"), 50);
          })
      );

      function Wrapper() {
        const [show, setShow] = useState(true);

        useEffect(() => {
          setShow(false);
        }, []);

        return show ? <RichEditor value="test" /> : null;
      }

      cy.mount(<Wrapper />);

      cy.wait(60);
    });
  });

  context("preprocessed value", () => {
    context("heading", () => {
      context("when the next line have empty space", () => {
        it("should add the empty space", () => {
          const input = `### Heading line 1

  Paragraph line 3`;
          cy.mount(<RichEditor value={input} />);
          cy.findByRole("textbox")
            .find("p")
            .eq(0)
            .should("contain.html", "<br>");
        });
      });

      context("when the next line is paragraph", () => {
        it("should not have empty space", () => {
          const input = `### Heading line 1
  Paragraph line 2`;
          cy.mount(<RichEditor value={input} />);
          cy.findByRole("textbox")
            .find("p")
            .eq(0)
            .should("not.contain.html", "<br>");
        });
      });
    });

    context("paragraph", () => {
      context("when the next line have empty space", () => {
        it("should render exactly as the expected value", () => {
          const input = `Paragraph line 1


Paragraph line 2`;
          cy.mount(<RichEditor value={input} />);
          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should(
              "eq",
              "<p>Paragraph line 1</p><p><br></p><p><br></p><p>Paragraph line 2</p>"
            );
        });
      });

      context("when the next line all paragraph", () => {
        it("should render exactly as the expected value", () => {
          const input = `Paragraph line 1
Paragraph line 2
Paragraph line 3
Paragraph line 4`;
          cy.mount(<RichEditor value={input} />);
          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should(
              "eq",
              "<p>Paragraph line 1</p><p>Paragraph line 2</p><p>Paragraph line 3</p><p>Paragraph line 4</p>"
            );
        });
      });
    });

    context("ordered/unordered list", () => {
      context("when the next line is paragraph", () => {
        it("should render normally", () => {
          const input = `- Unordered list

Paragraph line`;
          cy.mount(<RichEditor value={input} />);
          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should(
              "eq",
              "<ul><li>Unordered list</li></ul><p>Paragraph line</p>"
            );
        });
      });

      context("when a lot of list", () => {
        it("should render list as usual", () => {
          const input = `- Unordered list 1
- Unordered list 2
- Unordered list 3`;
          cy.mount(<RichEditor value={input} />);
          cy.findByRole("textbox")
            .invoke("html")
            .then((html) => html.replace(/\n/g, ""))
            .should(
              "eq",
              "<ul><li>Unordered list 1</li><li>Unordered list 2</li><li>Unordered list 3</li></ul>"
            );
        });
      });
    });
  });
});
