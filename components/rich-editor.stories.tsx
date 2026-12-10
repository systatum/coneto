import {
  RiArrowRightSLine,
  RiDeleteBinLine,
  RiFileCopyLine,
  RiImageAddLine,
  RiPrinterFill,
} from "@remixicon/react";
import { Meta, StoryObj } from "@storybook/react";
import { useMemo, useRef, useState } from "react";
import { css } from "styled-components";
import { generateSentence } from "./../lib/text";
import { Badge } from "./badge";
import { Boxbar } from "./boxbar";
import { Button } from "./button";
import {
  RichEditor,
  RichEditorRef,
  RichEditorCodeAction,
  RichEditorFileAttacher,
  RichEditorFileDroppedArgs,
  RichEditorIcons,
  RichEditorTokenRenderer,
} from "./rich-editor";
import { Title } from "./title";
import { useTheme } from "./../theme/provider";
import { TipMenuItemProps } from "./tip-menu";

const meta: Meta<typeof RichEditor> = {
  title: "Input Elements/RichEditor",
  component: RichEditor,
  tags: ["autodocs"],
  parameters: {
    docs: {
      description: {
        component: `
✍️ **RichEditor** is a lightweight, Markdown-compatible rich text editor built on top of \`contentEditable\`. It provides a WYSIWYG editing experience while maintaining clean and structured Markdown output.

---

### ✨ Features

- **Markdown ↔ HTML sync**
  - Uses \`marked\` for parsing Markdown → HTML
  - Uses custom \`TurndownService\` rules for HTML → Markdown
  - Ensures clean spacing and consistent formatting

- **Rich formatting**
  - Bold
  - Italic
  - Underline
  - Headings (H1–H3)
  - Ordered lists
  - Unordered lists
  - Optional task lists (checkboxes)
  - Smart inline formatting (auto-detect word styling)

- **Checklist support**
  - Type \`[ ]\` or \`[x]\` + space to create checkboxes
  - Interactive checkboxes synced back to Markdown
  - Preserves state via \`data-checked\`

- **Smart input behavior**
  - Auto-converts:
    - \`1.\` → ordered list
    - \`-\` or \`*\` → unordered list
  - Handles Enter key for:
    - Splitting headings properly
    - Maintaining formatting consistency
  - Intelligent Backspace behavior for lists and headings

- **Toolbar system**
  - Built-in formatting controls
  - Floating heading menu (H1–H3)
  - Supports custom right-side toolbar via \`toolbarRightPanel\`

- **Flexible layout**
  - Toolbar position: \`top\` or \`bottom\`
  - Modes:
    - \`text-editor\`
    - \`page-editor\`
    - \`view-only\`
    - \`markdown-editor\`
    - \`code-editor\`

---

### 🎨 Formatting Configuration

Control which formatting features are available in the editor.

By default, all formatting options are enabled except checkboxes.

\`\`\`tsx
<RichEditor
  formatting={{
    allowBold: true,
    allowItalic: true,
    allowUnderline: true,
    allowOrderedList: true,
    allowUnorderedList: true,
    allowCheckBoxes: false,
    allowHeading: true,
    allowTable: true,
  }}
/>
\`\`\`

#### \`formatting\`

| Option | Default | Description |
| ------- | :-----: | ----------- |
| \`allowBold\` | \`true\` | Enables bold formatting (\`**text**\`). |
| \`allowItalic\` | \`true\` | Enables italic formatting (\`*text*\`). |
| \`allowUnderline\` | \`true\` | Enables underline formatting (\`<u>text</u>\`). |
| \`allowStrikethrough\` | \`true\` | Enables strikethrough formatting (\`~text~\` or \`~~text~~\`). |
| \`allowAligning\` | \`true\` | Enables left, center, right, and justify alignment, saved as HTML blocks with an inline text-align. |
| \`allowOrderedList\` | \`true\` | Enables ordered lists (\`1. Item\`). |
| \`allowUnorderedList\` | \`true\` | Enables unordered lists (\`- Item\` or \`* Item\`). |
| \`allowCheckBoxes\` | \`false\` | Enables Markdown task lists (\`[ ]\` and \`[x]\`). |
| \`allowHeading\` | \`true\` | Enables Markdown headings (\`#\` through \`######\`). |
| \`allowTable\` | \`true\` | Enables the grid table picker and HTML table editing with cell styles. |
| \`allowAttachFile\` | \`false\` | Shows the attach file button when \`fileAttacher\` is given. |
| \`allowImageResizing\` | \`true\` | Shows corner handles on a clicked image to resize it with locked proportions. A resized image saves as \`<img>\` with \`width\` and \`height\`. |

When a formatting option is disabled:

- Existing Markdown using that format is rendered as plain text.
- Toolbar controls for the disabled feature are hidden or inactive.
- Keyboard shortcuts and automatic formatting for the disabled feature are ignored.
- Markdown serialization removes the disabled formatting.

---

### 🔀 Editor Modes & Behavior

#### 📝 \`text-editor\` (default)
- Fully editable rich text
- Supports headings, lists, checklists, bold, italic, and tables
- Grid table picker with Tab/Shift+Tab cell navigation
- Cell background color palette with custom color support
- Auto-formatting:
  - \`1.\` → ordered list
  - \`-\` / \`*\` → unordered list
- Smart keyboard handling (Enter, Backspace)
- Outputs clean Markdown
- No CodeMirror editor

---

#### 📄 \`page-editor\`
- Same as \`text-editor\`
- Optimized for full-page writing
- Expands to fill available height
- Ideal for long-form content (blogs, docs)

---

#### 👀 \`view-only\`
- Read-only mode
- No editing or toolbar interaction
- Text is selectable
- Markdown rendered as formatted content
- Code blocks are displayed (non-editable)

---

#### 💻 \`code-editor\`
- Standalone CodeMirror editor
- No rich text features
- Supports:
  - Syntax highlighting
  - IntelliSense (with workers)
  - Language switching
  - Custom actions
- Outputs raw code (not Markdown)
- \`codeEditor.language\` — Default language (e.g. \`"tsx"\`, \`"py"\`, \`"sql"\`)
- \`codeEditor.languageOptions\` — Languages available in the switcher dropdown
- \`codeEditor.actions\` — Custom toolbar buttons rendered in the toolbar
- Supported languages:

| Key | Value | Display Name |
|-----|-------|--------------|
| \`TypeScript\` | \`tsx\` | TypeScript |
| \`Python\` | \`py\` | Python |
| \`Ruby\` | \`rb\` | Ruby |
| \`CPP\` | \`cpp\` | C++ |
| \`SQL\` | \`sql\` | SQL |
| \`R\` | \`r\` | R |
| \`PHP\` | \`php\` | PHP |
| \`Go\` | \`go\` | Go |
| \`Rust\` | \`rs\` | Rust |
| \`Java\` | \`java\` | Java |
| \`HTML\` | \`html\` | HTML |
| \`CSS\` | \`css\` | CSS |
| \`Text\` | \`txt\` | Text |

---

#### 🧩 \`markdown-editor\`
- Rich text + embedded CodeMirror code blocks
- Supports all \`text-editor\` features
- Code block support:
  - Type \`\`\` to insert
  - Toolbar button
- Each block:
  - Has its own language
  - Can be removed
- Serialized as fenced Markdown:
\`\`\`md
\`\`\`tsx
const x = 1;
\`\`\`
\`\`\`

---

### 🧩 Props

- \`value\` — Initial Markdown content
- \`onChange\` — Callback returning cleaned Markdown output
- \`mode\` — Editor mode
- \`toolbarPosition\` — \`top\` | \`bottom\`
- \`toolbarRightPanel\` — Custom React node
- \`autogrow\` — Enable dynamic height
- \`labels\` — Custom UI text: \`attachFileDialogTitle\` titles the attach file dialog, and defaults to "Attach file". \`searchPlaceholder\` is the find box's placeholder, and defaults to "Find".
- \`icons\` — Custom toolbar icons as Figure props: \`attachFile\` replaces the attach file button's paperclip.
- \`fileAttacher\` — Every FileDropBox prop for the attach file dialog, except \`onFileDropped\` receives one \`file\` and resolves to the content to insert at the caret, such as \`<img>\`, \`![]()\`, or a custom token. A rejection marks the file as failed and shows its message. A leading newline starts the content on its own line, and a trailing newline moves the caret to a new line below it, so \`\\n<img src="…">\\n\` puts an image on a line of its own. \`RichEditor.embedFile(file, { maxBytes })\` reads a file as a data URL for embedding, and rejects files over \`maxBytes\`, which defaults to 1 MB.
- \`height\` — Fixed height
- \`styles\` — Custom styling overrides
- \`codeEditor\` — Code editor configuration
- \`search\` — Find in the editor: \`{ enabled: true }\` turns it on. Off when missing.

---

### 💻 Code Editor Mode (\`mode="code-editor"\`)

A standalone CodeMirror-based code editor.

\`\`\`tsx
<RichEditor
  mode="code-editor"
  value="const hello = 'world';"
  onChange={(value) => console.log(value)}
  codeEditor={{
    language: RichEditor.codeLanguage.TypeScript,
    languageOptions: [
      RichEditor.codeLanguage.TypeScript,
      RichEditor.codeLanguage.Python,
    ],
  }}
/>
\`\`\`

**\`codeEditor\` props:**
- \`language\` — sets the active CodeMirror language
- \`languageOptions\` — restricts the language switcher to a subset
- \`actions\` — custom buttons injected into the CodeMirror toolbar

---

### 🔍 Search (\`search\`)

\`\`\`tsx
<RichEditor search={{ enabled: true }} />
\`\`\`

Ctrl+F or Cmd+F opens and closes a find bar. Matches ignore case, include code blocks, and are highlighted without changing the content. Enter and Shift+Enter move between them, and Escape or the bar's close button closes it.

---

### 📝 Markdown Editor Mode (\`mode="markdown-editor"\`)

Supports embedded CodeMirror code blocks.

\`\`\`tsx
<RichEditor
  mode="markdown-editor"
  value="# Hello World."
  onChange={(value) => console.log(value)}
/>
\`\`\`

---


### 🧩 Token Renderers (\`tokenRenderers\`)

Extend the editor with custom inline token rendering. Tokens are parsed from Markdown and rendered as interactive React components inside the editor.

\`\`\`tsx
<RichEditor
  tokenRenderers={{
    "<{[": {
      endToken: "]}>",
      render: (word) => {
        const parsed = JSON.parse(\`[\${word}]\`);
        const [surah, ayah] = parsed;
        return <Badge caption={\`\${surah}:\${ayah}\`} />;
      },
    },
  }}
/>
\`\`\`

Token syntax in Markdown:
\`\`\`
<{["Q", "17:32"]}>
\`\`\`


#### Token delimiter rules

- Start token is the object key (e.g. \`"<{["\`)
- End token is \`endToken\` (e.g. \`"]}>"\`  )
- Content between delimiters can include any character **except** the full end token sequence
- Tokens are parsed as **inline** elements — they flow naturally within paragraphs alongside regular text


### Notes for tokenRenderers

- Multiple token types can be registered simultaneously
- Token content is **HTML-attribute-safe encoded** in the DOM (\`"\` → \`&quot;\`) and automatically decoded before being passed to \`render\`
- Tokens survive editor operations: Enter, Backspace, bold/italic, list formatting

---


### 🎯 Imperative API

- \`insertPlainText(text)\`
- \`insertMarkdownContent(markdown)\`

---

### ⚙️ Notes

- Built using \`document.execCommand\`
- Includes DOM normalization
- Designed for clean Markdown output


---

### 🚀 Use Cases

- Blog editors
- Documentation tools
- CMS editors
- Markdown systems
- Technical writing with code
`,
      },
    },
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => {
    const { currentTheme } = useTheme();
    const richEditorTheme = currentTheme?.richEditor;

    const [value, setValue] = useState("");
    const [printValue, setPrintValue] = useState("");

    const ref = useRef<RichEditorRef>(null);

    const TIP_MENU_EMAIL: TipMenuItemProps[] = [
      {
        caption: "Duplicate",
        icon: {
          image: RiFileCopyLine,
        },
        onClick: () => console.log("Phishing reported"),
      },
      {
        caption: "Report Junk",
        icon: {
          image: RiDeleteBinLine,
        },
        variant: "danger",
        onClick: () => console.log("Junk reported"),
      },
    ];

    const sentences = useMemo(
      () => generateSentence({ minLen: 30, maxLen: 40, seed: 12345 }),
      [generateSentence]
    );
    const BADGE_ITEMS = [
      {
        title: "Markdown Example",
        content: `### Hello there!
${sentences}

This is ordered list
1. [ ] test
2. [x] test

This is unordered list
* test
* test
`,
      },
      { title: "Sender Name", content: "Sender Name" },
      { title: "Sender Email", content: "Sender Email" },
    ];

    const TOOLBAR_RIGHT_PANEL_ACTIONS = (
      <RichEditor.ToolbarButton
        ariaLabel="toolbar-print"
        icon={{ image: RiPrinterFill }}
        onClick={() => {
          setPrintValue(value);
          console.log(value);
        }}
      >
        Print
      </RichEditor.ToolbarButton>
    );

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <RichEditor
          ref={ref}
          onChange={(e) => setValue(e)}
          value={value}
          formatting={{
            allowCheckBoxes: true,
          }}
          toolbarRightPanel={TOOLBAR_RIGHT_PANEL_ACTIONS}
        />
        <div
          style={{
            display: "flex",
            width: "100%",
            gap: "8px",
            flexDirection: "row",
          }}
        >
          <Boxbar
            styles={{
              self: css`
                width: 100%;
              `,
            }}
          >
            {BADGE_ITEMS.map((data, index) => (
              <Badge
                onClick={async () => {
                  if (data.title === "Markdown Example") {
                    await ref.current?.insertMarkdownContent(data.content);
                  } else {
                    await ref.current?.insertPlainText(data.content);
                  }
                }}
                key={index}
                withCircle
                caption={data.title}
              />
            ))}
          </Boxbar>
          <div>
            <Button
              styles={{
                dropdownStyle: css`
                  min-width: 200px;
                `,
                self: css`
                  min-height: 40px;
                `,
                toggleStyle: css`
                  min-height: 40px;
                `,
              }}
              subMenu={({ list }) => list(TIP_MENU_EMAIL)}
              className="w-fit"
            >
              Save
            </Button>
          </div>
        </div>
        {printValue !== "" && (
          <pre
            style={{
              padding: 28,
              background: richEditorTheme?.preBackgroundColor,
              wordBreak: "break-word",
              whiteSpace: "pre-wrap",
            }}
          >
            {printValue}
          </pre>
        )}
      </div>
    );
  },
};

export const Autogrow: Story = {
  render: () => {
    const { currentTheme } = useTheme();
    const richEditorTheme = currentTheme?.richEditor;

    const [value, setValue] = useState("");
    const [printValue, setPrintValue] = useState("");

    const ref = useRef<RichEditorRef>(null);

    const TIP_MENU_EMAIL: TipMenuItemProps[] = [
      {
        caption: "Duplicate",
        icon: {
          image: RiFileCopyLine,
        },
        onClick: () => console.log("Phishing reported"),
      },
      {
        caption: "Report Junk",
        icon: {
          image: RiDeleteBinLine,
        },
        variant: "danger",
        onClick: () => console.log("Junk reported"),
      },
    ];

    const sentences = useMemo(
      () => generateSentence({ minLen: 30, maxLen: 40, seed: 12345 }),
      [generateSentence]
    );
    const BADGE_ITEMS = [
      {
        title: "Markdown Example",
        content: `### Hello there!
${sentences}

This is ordered list
1. [ ] test
2. [x] test

This is unordered list
* test
* test

This is with code-block
\`\`\`tsx
import { Button } from "@systatum/coneto/button"

function Content(){
  return <Button variant="primary">Your caption</Button>
}

export default Content
\`\`\`
`,
      },
      { title: "Sender Name", content: "Sender Name" },
      { title: "Sender Email", content: "Sender Email" },
    ];

    const TOOLBAR_RIGHT_PANEL_ACTIONS = (
      <RichEditor.ToolbarButton
        icon={{ image: RiPrinterFill }}
        onClick={() => {
          setPrintValue(value);
          console.log(value);
        }}
      >
        Print
      </RichEditor.ToolbarButton>
    );

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <RichEditor
          ref={ref}
          autogrow
          onChange={(e) => setValue(e)}
          value={value}
          formatting={{
            allowCheckBoxes: true,
          }}
          toolbarRightPanel={TOOLBAR_RIGHT_PANEL_ACTIONS}
        />
        <div
          style={{
            display: "flex",
            width: "100%",
            gap: "8px",
            flexDirection: "row",
          }}
        >
          <Boxbar
            styles={{
              self: css`
                width: 100%;
              `,
            }}
          >
            {BADGE_ITEMS.map((data, index) => (
              <Badge
                onClick={async () => {
                  if (data.title === "Markdown Example") {
                    await ref.current?.insertMarkdownContent(data.content);
                  } else {
                    await ref.current?.insertPlainText(data.content);
                  }
                }}
                key={index}
                withCircle
                caption={data.title}
              />
            ))}
          </Boxbar>
          <div>
            <Button
              styles={{
                dropdownStyle: css`
                  min-width: 200px;
                `,
                self: css`
                  min-height: 40px;
                `,
                toggleStyle: css`
                  min-height: 40px;
                `,
              }}
              subMenu={({ list }) => list(TIP_MENU_EMAIL)}
              className="w-fit"
            >
              Save
            </Button>
          </div>
        </div>
        {printValue !== "" && (
          <pre
            style={{
              padding: 28,
              background: richEditorTheme?.preBackgroundColor,
              wordBreak: "break-word",
              whiteSpace: "pre-wrap",
            }}
          >
            {printValue}
          </pre>
        )}
      </div>
    );
  },
};

export const CustomTokenRenderer: Story = {
  render: () => {
    const { currentTheme } = useTheme();
    const richEditorTheme = currentTheme?.richEditor;
    const editorRef = useRef<RichEditorRef>(null);

    const [value, setValue] = useState(
      `### Sprint Planning Notes
The authentication redesign has been assigned to <{["alim"]}> . Please review the latest mockups before the standup. Blocking issues should be escalated to <{["carol"]}>. She will coordinate with the backend team on the API contract.

Reminder: deployment is owned by <{["devops-team"]}>. Ping them if the pipeline fails.`
    );
    const [printValue, setPrintValue] = useState("");

    const TOOLBAR_RIGHT_PANEL_ACTIONS = (
      <RichEditor.ToolbarButton
        icon={{ image: RiPrinterFill }}
        onClick={() => {
          setPrintValue(value);
          console.log(value);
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

            const currentRange = sel.getRangeAt(0);
            currentRange.insertNode(zws);
            currentRange.insertNode(tokenSpan);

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
              background: richEditorTheme?.preBackgroundColor,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {printValue}
          </pre>
        )}
      </div>
    );
  },
};

interface FileExampleProps {
  title: string;
  fileAttacher: RichEditorFileAttacher;
  tokenRenderers?: RichEditorTokenRenderer;
  icons?: RichEditorIcons;
}

function FileExample(props: FileExampleProps) {
  const { title, fileAttacher, tokenRenderers, icons } = props;
  const { currentTheme } = useTheme();
  const [value, setValue] = useState(
    "Attach a file with the paperclip button. "
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
      <Title text={title} />
      <RichEditor
        value={value}
        onChange={setValue}
        formatting={{ allowAttachFile: true }}
        fileAttacher={fileAttacher}
        tokenRenderers={tokenRenderers}
        icons={icons}
      />
      <pre
        aria-label="saved-value"
        style={{
          padding: 16,
          background: currentTheme?.richEditor?.preBackgroundColor,
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
      >
        {value}
      </pre>
    </div>
  );
}

// Fakes a storage server by keeping the file in browser memory behind a blob URL.
async function uploadToMemory(args: RichEditorFileDroppedArgs) {
  const { file, setProgressLabel } = args;

  setProgressLabel(`Uploading ${file.name}`);
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const url = URL.createObjectURL(file);

  // Wraps the image in newlines so it sits on its own line, with the caret below it.
  return `\n<img src="${url}" alt="${file.name}" width="240">\n`;
}

async function embedImage(args: RichEditorFileDroppedArgs) {
  const { file } = args;
  const dataUrl = await RichEditor.embedFile(file, { maxBytes: 512 * 1024 });

  return `\n<img src="${dataUrl}" alt="${file.name}" width="240">\n`;
}

async function toFileToken(args: RichEditorFileDroppedArgs) {
  return `<{file:${args.file.name}}>`;
}

const IMAGE_ICONS: RichEditorIcons = {
  attachFile: { image: RiImageAddLine },
};

const FILE_TOKEN_RENDERERS: RichEditorTokenRenderer = {
  "<{file:": {
    endToken: "}>",
    render: (fileName) => <Badge caption={fileName} />,
  },
};

export const WithFile: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <FileExample
        title="Using file uploader"
        fileAttacher={{
          accept: "image/*",
          onFileDropped: uploadToMemory,
        }}
        icons={IMAGE_ICONS}
      />
      <FileExample
        title="Embedded"
        fileAttacher={{
          accept: "image/*",
          onFileDropped: embedImage,
        }}
        icons={IMAGE_ICONS}
      />
      <FileExample
        title="Render to custom token"
        fileAttacher={{ onFileDropped: toFileToken }}
        tokenRenderers={FILE_TOKEN_RENDERERS}
      />
    </div>
  ),
};

export const ToolbarPositionBottom: Story = {
  render: () => {
    const [value, setValue] = useState("");
    const [printValue, setPrintValue] = useState("");

    const TOOLBAR_RIGHT_PANEL_ACTIONS = (
      <RichEditor.ToolbarButton
        icon={{ image: RiPrinterFill }}
        onClick={() => {
          setPrintValue(value);
          console.log(value);
        }}
      >
        Print
      </RichEditor.ToolbarButton>
    );

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <RichEditor
          toolbarPosition="bottom"
          onChange={(e) => setValue(e)}
          value={value}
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
  },
};

export const PageEditor: Story = {
  parameters: {
    layout: "fullscreen",
  },
  render: () => {
    const { currentTheme } = useTheme();
    const richEditorTheme = currentTheme?.richEditor;

    const [value, setValue] = useState("");
    const [printValue, setPrintValue] = useState("");

    const TOOLBAR_RIGHT_PANEL_ACTIONS = (
      <RichEditor.ToolbarButton
        icon={{ image: RiPrinterFill }}
        onClick={() => {
          setPrintValue(value);
          console.log(value);
        }}
      >
        Print
      </RichEditor.ToolbarButton>
    );

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <RichEditor
          mode="page-editor"
          onChange={(e) => setValue(e)}
          value={value}
          toolbarRightPanel={TOOLBAR_RIGHT_PANEL_ACTIONS}
        />
        {printValue !== "" && (
          <pre
            style={{
              padding: 28,
              background: richEditorTheme?.preBackgroundColor,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {printValue}
          </pre>
        )}
      </div>
    );
  },
};

export const MarkdownEditor: Story = {
  render: () => {
    const valueEditor = `Type triple backticks to add a new code editor
\`\`\`cpp
const i = 0;
\`\`\`

See, how awesome is that?
\`\`\`tsx
const fruits = ["apples", "oranges", "banana", "kesemek"]
fruits.forEach(fruit => {
  console.log(fruit)
})
\`\`\`
`;
    const [value1, setValue1] = useState(valueEditor);
    const [value2, setValue2] = useState("");

    const ref1 = useRef<RichEditorRef>(null);
    const ref2 = useRef<RichEditorRef>(null);

    const CODE_EDITOR_ACTIONS: RichEditorCodeAction[] = [
      {
        icon: {
          image: RiArrowRightSLine,
        },
        children: "Run",
        onClick: ({ code }) => console.log(`compile the content: ${code}`),
      },
    ];

    return (
      <div
        style={{
          gap: "10px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            gap: "10px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <h1>Multiple coding languages supported</h1>
          <RichEditor
            ref={ref1}
            height={300}
            codeEditor={{
              languageOptions: ["tsx", "py", "rb", "cpp", "html"],
              actions: CODE_EDITOR_ACTIONS,
            }}
            mode="markdown-editor"
            onChange={(e) => setValue1(e)}
            value={value1}
          />
        </div>

        <div
          style={{
            gap: "10px",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <h1>Only one coding language supported</h1>
          <RichEditor
            ref={ref2}
            height={300}
            codeEditor={{
              languageOptions: ["cpp"],
              actions: CODE_EDITOR_ACTIONS,
            }}
            mode="markdown-editor"
            onChange={(e) => setValue2(e)}
            value={value2}
          />
        </div>
      </div>
    );
  },
};

export const CodeEditor: Story = {
  render: () => {
    const [value, setValue] = useState("");

    const ref = useRef<RichEditorRef>(null);

    const CODE_EDITOR_ACTIONS: RichEditorCodeAction[] = [
      {
        icon: {
          image: RiArrowRightSLine,
        },
        children: "Run",
        onClick: ({ code }) => console.log(`compile the content: ${code}`),
      },
    ];

    return (
      <RichEditor
        ref={ref}
        codeEditor={{ actions: CODE_EDITOR_ACTIONS, language: "cpp" }}
        mode="code-editor"
        onChange={(e) => setValue(e)}
        value={value}
      />
    );
  },
};

export const Search: Story = {
  render: () => {
    const [value, setValue] =
      useState(`Press Ctrl+F or Cmd+F to find, say, "apple".

An apple a day keeps the doctor away.

\`\`\`python
apples = ["apple", "Apple pie"]
print(len(apples))
\`\`\`

Matches in code blocks count too.`);

    return (
      <RichEditor
        mode="markdown-editor"
        value={value}
        onChange={setValue}
        search={{ enabled: true }}
      />
    );
  },
};

export const ViewOnly: Story = {
  render: () => {
    const { currentTheme } = useTheme();
    const richEditorTheme = currentTheme?.richEditor;

    const sentences = useMemo(
      () => generateSentence({ minLen: 30, maxLen: 40, seed: 12345 }),
      [generateSentence]
    );
    const [value, setValue] = useState(`### Hello there!
${sentences}

This is ordered list
1. [ ] test
2. [x] test

This is unordered list
* test
* test

This is with code-block
\`\`\`tsx
import { Button } from "@systatum/coneto/button"

function Content(){
  return <Button variant="primary">Your caption</Button>
}

export default Content
\`\`\`
`);

    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <RichEditor
          mode="view-only"
          onChange={(e) => setValue(e)}
          value={value}
          formatting={{
            allowCheckBoxes: true,
          }}
        />
        {value !== "" && (
          <pre
            style={{
              padding: 28,
              background: richEditorTheme?.preBackgroundColor,
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {value}
          </pre>
        )}
      </div>
    );
  },
};

export const LegalDocument: Story = {
  render: () => {
    return (
      <RichEditor
        height={700}
        mode="view-only"
        value={`                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

1.  Definitions.

    "License" shall mean the terms and conditions for use, reproduction,
    and distribution as defined by Sections 1 through 9 of this document.

    "Licensor" shall mean the copyright owner or entity authorized by
    the copyright owner that is granting the License.

    "Legal Entity" shall mean the union of the acting entity and all
    other entities that control, are controlled by, or are under common
    control with that entity. For the purposes of this definition,
    "control" means (i) the power, direct or indirect, to cause the
    direction or management of such entity, whether by contract or
    otherwise, or (ii) ownership of fifty percent (50%) or more of the
    outstanding shares, or (iii) beneficial ownership of such entity.

    "You" (or "Your") shall mean an individual or Legal Entity
    exercising permissions granted by this License.

    "Source" form shall mean the preferred form for making modifications,
    including but not limited to software source code, documentation
    source, and configuration files.

    "Object" form shall mean any form resulting from mechanical
    transformation or translation of a Source form, including but
    not limited to compiled object code, generated documentation,
    and conversions to other media types.

    "Work" shall mean the work of authorship, whether in Source or
    Object form, made available under the License, as indicated by a
    copyright notice that is included in or attached to the work
    (an example is provided in the Appendix below).

    "Derivative Works" shall mean any work, whether in Source or Object
    form, that is based on (or derived from) the Work and for which the
    editorial revisions, annotations, elaborations, or other modifications
    represent, as a whole, an original work of authorship. For the purposes
    of this License, Derivative Works shall not include works that remain
    separable from, or merely link (or bind by name) to the interfaces of,
    the Work and Derivative Works thereof.

    "Contribution" shall mean any work of authorship, including
    the original version of the Work and any modifications or additions
    to that Work or Derivative Works thereof, that is intentionally
    submitted to Licensor for inclusion in the Work by the copyright owner
    or by an individual or Legal Entity authorized to submit on behalf of
    the copyright owner. For the purposes of this definition, "submitted"
    means any form of electronic, verbal, or written communication sent
    to the Licensor or its representatives, including but not limited to
    communication on electronic mailing lists, source code control systems,
    and issue tracking systems that are managed by, or on behalf of, the
    Licensor for the purpose of discussing and improving the Work, but
    excluding communication that is conspicuously marked or otherwise
    designated in writing by the copyright owner as "Not a Contribution."

    "Contributor" shall mean Licensor and any individual or Legal Entity
    on behalf of whom a Contribution has been received by Licensor and
    subsequently incorporated within the Work.

2.  Grant of Copyright License. Subject to the terms and conditions of
    this License, each Contributor hereby grants to You a perpetual,
    worldwide, non-exclusive, no-charge, royalty-free, irrevocable
    copyright license to reproduce, prepare Derivative Works of,
    publicly display, publicly perform, sublicense, and distribute the
    Work and such Derivative Works in Source or Object form.

3.  Grant of Patent License. Subject to the terms and conditions of
    this License, each Contributor hereby grants to You a perpetual,
    worldwide, non-exclusive, no-charge, royalty-free, irrevocable
    (except as stated in this section) patent license to make, have made,
    use, offer to sell, sell, import, and otherwise transfer the Work,
    where such license applies only to those patent claims licensable
    by such Contributor that are necessarily infringed by their
    Contribution(s) alone or by combination of their Contribution(s)
    with the Work to which such Contribution(s) was submitted. If You
    institute patent litigation against any entity (including a
    cross-claim or counterclaim in a lawsuit) alleging that the Work
    or a Contribution incorporated within the Work constitutes direct
    or contributory patent infringement, then any patent licenses
    granted to You under this License for that Work shall terminate
    as of the date such litigation is filed.

4.  Redistribution. You may reproduce and distribute copies of the
    Work or Derivative Works thereof in any medium, with or without
    modifications, and in Source or Object form, provided that You
    meet the following conditions:

    (a) You must give any other recipients of the Work or
    Derivative Works a copy of this License; and

    (b) You must cause any modified files to carry prominent notices
    stating that You changed the files; and

    (c) You must retain, in the Source form of any Derivative Works
    that You distribute, all copyright, patent, trademark, and
    attribution notices from the Source form of the Work,
    excluding those notices that do not pertain to any part of
    the Derivative Works; and

    (d) If the Work includes a "NOTICE" text file as part of its
    distribution, then any Derivative Works that You distribute must
    include a readable copy of the attribution notices contained
    within such NOTICE file, excluding those notices that do not
    pertain to any part of the Derivative Works, in at least one
    of the following places: within a NOTICE text file distributed
    as part of the Derivative Works; within the Source form or
    documentation, if provided along with the Derivative Works; or,
    within a display generated by the Derivative Works, if and
    wherever such third-party notices normally appear. The contents
    of the NOTICE file are for informational purposes only and
    do not modify the License. You may add Your own attribution
    notices within Derivative Works that You distribute, alongside
    or as an addendum to the NOTICE text from the Work, provided
    that such additional attribution notices cannot be construed
    as modifying the License.

    You may add Your own copyright statement to Your modifications and
    may provide additional or different license terms and conditions
    for use, reproduction, or distribution of Your modifications, or
    for any such Derivative Works as a whole, provided Your use,
    reproduction, and distribution of the Work otherwise complies with
    the conditions stated in this License.

5.  Submission of Contributions. Unless You explicitly state otherwise,
    any Contribution intentionally submitted for inclusion in the Work
    by You to the Licensor shall be under the terms and conditions of
    this License, without any additional terms or conditions.
    Notwithstanding the above, nothing herein shall supersede or modify
    the terms of any separate license agreement you may have executed
    with Licensor regarding such Contributions.

6.  Trademarks. This License does not grant permission to use the trade
    names, trademarks, service marks, or product names of the Licensor,
    except as required for reasonable and customary use in describing the
    origin of the Work and reproducing the content of the NOTICE file.

7.  Disclaimer of Warranty. Unless required by applicable law or
    agreed to in writing, Licensor provides the Work (and each
    Contributor provides its Contributions) on an "AS IS" BASIS,
    WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
    implied, including, without limitation, any warranties or conditions
    of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
    PARTICULAR PURPOSE. You are solely responsible for determining the
    appropriateness of using or redistributing the Work and assume any
    risks associated with Your exercise of permissions under this License.

8.  Limitation of Liability. In no event and under no legal theory,
    whether in tort (including negligence), contract, or otherwise,
    unless required by applicable law (such as deliberate and grossly
    negligent acts) or agreed to in writing, shall any Contributor be
    liable to You for damages, including any direct, indirect, special,
    incidental, or consequential damages of any character arising as a
    result of this License or out of the use or inability to use the
    Work (including but not limited to damages for loss of goodwill,
    work stoppage, computer failure or malfunction, or any and all
    other commercial damages or losses), even if such Contributor
    has been advised of the possibility of such damages.

9.  Accepting Warranty or Additional Liability. While redistributing
    the Work or Derivative Works thereof, You may choose to offer,
    and charge a fee for, acceptance of support, warranty, indemnity,
    or other liability obligations and/or rights consistent with this
    License. However, in accepting such obligations, You may act only
    on Your own behalf and on Your sole responsibility, not on behalf
    of any other Contributor, and only if You agree to indemnify,
    defend, and hold each Contributor harmless for any liability
    incurred by, or claims asserted against, such Contributor by reason
    of your accepting any such warranty or additional liability.

END OF TERMS AND CONDITIONS
`}
      />
    );
  },
};
