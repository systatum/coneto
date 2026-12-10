import React, {
  forwardRef,
  KeyboardEvent,
  ReactNode,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  RiAlignCenter,
  RiAlignJustify,
  RiAlignLeft,
  RiAlignRight,
  RiCloseLine,
  RiAttachment2,
  RiBold,
  RiCheckboxLine,
  RiCodeSSlashLine,
  RiH1,
  RiH2,
  RiH3,
  RiHeading,
  RiItalic,
  RiListOrdered,
  RiListUnordered,
  RiPaintFill,
  RiStrikethrough,
  RiTableLine,
  RiUnderline,
} from "@remixicon/react";
import TurndownService from "./../lib/turndown/turndown";
import { marked } from "./../lib/marked/marked";
import { TipMenu, TipMenuItemProps } from "./tip-menu";
import styled, { css, CSSProp } from "styled-components";
import { Figure, FigureProps } from "./figure";
import { RichEditorThemeConfig } from "./../theme";
import { useTheme } from "./../theme/provider";
import {
  CodeEditor,
  CodeEditorAction,
  CodeEditorOption,
  CodeSearchMatch,
} from "./code-editor";
import type { EditorView } from "@codemirror/view";
import { applyClassName } from "./../constants/classname";
import { createPortal } from "react-dom";
import { Dialog } from "./dialog";
import {
  FileDropBox,
  FileDropBoxProps,
  OnCompleteFunctionArgs,
  OnFileDroppedFunctionArgs,
} from "./file-drop-box";

export interface RichEditorFormatting {
  allowBold?: boolean;
  allowItalic?: boolean;
  allowUnderline?: boolean;
  allowStrikethrough?: boolean;
  allowAligning?: boolean;
  allowOrderedList?: boolean;
  allowUnorderedList?: boolean;
  allowCheckBoxes?: boolean;
  allowHeading?: boolean;
  allowTable?: boolean;
  allowAttachFile?: boolean;
  allowImageResizing?: boolean;
}

export interface RichEditorFileDroppedArgs
  extends Omit<OnFileDroppedFunctionArgs, "files" | "succeed" | "error"> {
  file: File;
}

export interface RichEditorFileAttacher
  extends Omit<FileDropBoxProps, "onFileDropped"> {
  onFileDropped: (args: RichEditorFileDroppedArgs) => Promise<string>;
}

export interface RichEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  toolbarRightPanel?: ReactNode;
  styles?: RichEditorStyles;
  mode?: RichEditorMode;
  toolbarPosition?: RichEditorToolbarPosition;
  autogrow?: boolean;
  height?: number;
  actions?: RichEditorAction[];
  codeEditor?: RichEditorCode;
  id?: string;
  className?: string;
  tokenRenderers?: RichEditorTokenRenderer;
  onKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
  formatting?: RichEditorFormatting;
  fileAttacher?: RichEditorFileAttacher;
  labels?: RichEditorLabels;
  search?: RichEditorSearch;
  icons?: RichEditorIcons;
}

export interface RichEditorIcons {
  attachFile?: FigureProps;
}

export interface RichEditorLabels {
  attachFileDialogTitle?: string;
  searchPlaceholder?: string;
}

export interface RichEditorSearch {
  /** Lets Ctrl+F or Cmd+F open a find bar over the editor; off unless true */
  enabled?: boolean;
}

export type RichEditorTokenRenderer = Record<string, TokenRenderer>;

export interface TokenRenderer {
  endToken: string;
  render: (word: string) => ReactNode;
  className?: string;
}

export interface RichEditorCode {
  language?: RichEditorCodeLanguage;
  actions?: RichEditorCodeAction[];
  languageOptions?: RichEditorCodeLanguage[];
  id?: string;
  className?: string;
}

export type RichEditorCodeAction = CodeEditorAction;

export type RichEditorAction = RichEditorToolbarButtonProps;

export const RichEditorCodeLanguage = {
  TypeScript: "tsx",
  Python: "py",
  Ruby: "rb",
  CPP: "cpp",
  SQL: "sql",
  R: "r",
  PHP: "php",
  Go: "go",
  Rust: "rs",
  Java: "java",
  HTML: "html",
  CSS: "css",
  JSON: "json",
  Markdown: "md",
  Shell: "sh",
  Text: "txt",
} as const;

export type RichEditorCodeLanguage =
  (typeof RichEditorCodeLanguage)[keyof typeof RichEditorCodeLanguage];

export const TranslatedRichEditorCodeLanguage: Record<
  RichEditorCodeLanguage,
  string
> = {
  tsx: "TypeScript",
  py: "Python",
  rb: "Ruby",
  cpp: "C++",
  sql: "SQL",
  r: "R",
  php: "PHP",
  go: "Go",
  rs: "Rust",
  java: "Java",
  html: "HTML",
  css: "CSS",
  json: "JSON",
  md: "Markdown",
  sh: "Shell",
  txt: "Text",
};

export const CodeLanguageEquivalent = {
  tsx: "tsx",
  py: "python",
  rb: "ruby",
  cpp: "cpp",
  sql: "sql",
  r: "r",
  php: "php",
  go: "go",
  rs: "rust",
  java: "java",
  html: "html",
  css: "css",
  json: "json",
  md: "markdown",
  sh: "shell",
  txt: "plaintext",
} as const;

export type CodeLanguageEquivalent =
  (typeof CodeLanguageEquivalent)[keyof typeof CodeLanguageEquivalent];

export interface RichEditorStyles extends BaseRichEditorStyles {
  editorStyle?: CSSProp;
  codeEditorStyle?: CSSProp;
}

export const RichEditorToolbarPosition = {
  Top: "top",
  Bottom: "bottom",
} as const;

export type RichEditorToolbarPosition =
  (typeof RichEditorToolbarPosition)[keyof typeof RichEditorToolbarPosition];

export const RichEditorMode = {
  ViewOnly: "view-only",
  PageEditor: "page-editor",
  TextEditor: "text-editor",
  CodeEditor: "code-editor",
  MarkdownEditor: "markdown-editor",
} as const;

export type RichEditorMode =
  (typeof RichEditorMode)[keyof typeof RichEditorMode];

export interface RichEditorToolbarButtonProps {
  icon?: FigureProps;
  onClick?: (props: { content?: string }) => void;
  children?: ReactNode;
  isOpen?: boolean;
  isActive?: boolean;
  styles?: RichEditorToolbarButtonStyles;
  ariaLabel?: string;
}

export interface RichEditorToolbarButtonStyles {
  self?: CSSProp;
}

interface RichEditorComponent
  extends React.ForwardRefExoticComponent<
    RichEditorProps & React.RefAttributes<RichEditorRef>
  > {
  ToolbarButton: typeof RichEditorToolbarButton;
  codeLanguage: typeof RichEditorCodeLanguage;
  translatedCodeLanguage: typeof TranslatedRichEditorCodeLanguage;
  Base: typeof BaseRichEditor;
  cleanupHtml: typeof cleanupHtml;
  cleanSpacing: typeof cleanSpacing;
  embedFile: typeof embedFile;
}

export interface RichEditorRef {
  insertPlainText: (data: string) => void;
  insertMarkdownContent: (data: string) => void;
  syncTokens: () => void;
}

const TABLE_GRID_INITIAL_ROWS = 5;
const TABLE_GRID_MAX_ROWS = 12;
const TABLE_GRID_COLUMNS = 10;
const TABLE_GRID_CELL_SIZE = 14;

const normalizeHexColor = (color: string): string | null => {
  const value = color.trim().toLowerCase();
  if (!value || value === "transparent") return null;

  if (value.startsWith("#")) {
    if (/^#[0-9a-f]{3}$/.test(value)) {
      return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
    }

    return /^#[0-9a-f]{6}$/.test(value) ? value : null;
  }

  const match = value.match(
    /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)$/
  );
  if (!match) return null;
  if (match[4] && Number(match[4]) === 0) return null;

  return `#${[match[1], match[2], match[3]]
    .map((channel) => Number(channel).toString(16).padStart(2, "0"))
    .join("")}`;
};

const TABLE_CELL_COLORS = [
  "#000000",
  "#3f3f3f",
  "#7f7f7f",
  "#a6a6a6",
  "#c0c0c0",
  "#d9d9d9",
  "#e6e6e6",
  "#f2f2f2",
  "#fafafa",
  "#ffffff",
  "#5b0f00",
  "#d02020",
  "#e07a00",
  "#ffd400",
  "#5bdc28",
  "#3ee0d8",
  "#2f7de1",
  "#1a2fd8",
  "#7a1ce0",
  "#d81ce0",
  "#d9b3a8",
  "#e6c9c2",
  "#f2ece0",
  "#f5f0c8",
  "#dbe8d4",
  "#cfdada",
  "#cfdcef",
  "#dce1ee",
  "#e0d4e8",
  "#ead4d9",
  "#c97b6f",
  "#d48b8f",
  "#edc08f",
  "#eee08a",
  "#b3d190",
  "#9dc0bb",
  "#93b5d9",
  "#95afd8",
  "#a796c6",
  "#c4a3b7",
  "#ad4f3d",
  "#c26b70",
  "#d99b57",
  "#dcbc4f",
  "#82a965",
  "#69918e",
  "#5d82b5",
  "#648cc6",
  "#8069a8",
  "#96658b",
  "#8a2c1f",
  "#a64449",
  "#b8722e",
  "#b79a35",
  "#5d7a4c",
  "#4d6a68",
  "#3f5b88",
  "#3f5f9e",
  "#5c467e",
  "#6c3e64",
  "#5e1a10",
  "#7a292f",
  "#8a4f1e",
  "#8b6f21",
  "#3f5735",
  "#34504e",
  "#2c4164",
  "#2c4478",
  "#422f5e",
  "#4b2b45",
  "#3a0f08",
  "#4d171a",
  "#5c340f",
  "#5a4812",
  "#263521",
  "#203432",
  "#1d2b44",
  "#1d2d50",
  "#2a1d3e",
  "#301a2b",
];

const PRESET_TABLE_COLOR_SET = new Set(
  TABLE_CELL_COLORS.map((color) => color.toLowerCase())
);

const tableCustomColors = (table: HTMLTableElement | null): string[] => {
  if (!table) return [];

  const colors: string[] = [];
  const seen = new Set<string>();

  table.querySelectorAll<HTMLTableCellElement>("th, td").forEach((cell) => {
    const color = normalizeHexColor(cell.style.backgroundColor);
    if (!color) return;
    if (color === "#e2e2e2") return;
    if (PRESET_TABLE_COLOR_SET.has(color)) return;
    if (seen.has(color)) return;

    seen.add(color);
    colors.push(color);
  });

  return colors;
};

const RichEditor = forwardRef<RichEditorRef, RichEditorProps>(
  (
    {
      value = "",
      mode = "text-editor",
      toolbarPosition = "top",
      onChange,
      toolbarRightPanel,
      styles,
      autogrow = false,
      height = 200,
      actions,
      codeEditor,
      className,
      id,
      tokenRenderers,
      onKeyDown,
      formatting,
      fileAttacher,
      labels,
      icons,
      search,
    },
    ref
  ) => {
    const {
      allowBold = true,
      allowItalic = true,
      allowUnderline = true,
      allowStrikethrough = true,
      allowAligning = true,
      allowOrderedList = true,
      allowUnorderedList = true,
      allowCheckBoxes = false,
      allowHeading = true,
      allowTable = true,
      allowAttachFile = false,
      allowImageResizing = true,
    } = formatting ?? {};

    const {
      attachFileDialogTitle = "Attach file",
      searchPlaceholder = "Find",
    } = labels ?? {};

    const {
      languageOptions: _languageOptions = Object.values(RichEditorCodeLanguage),
      language = _languageOptions[0],
      actions: codeEditorActions,
      className: codeClassName,
      id: codeId,
    } = codeEditor ?? {};

    const { currentTheme } = useTheme();
    const richEditorTheme = currentTheme?.richEditor;

    const languagesOptions = useMemo(() => {
      return Array.from(new Set(_languageOptions));
    }, [_languageOptions]);

    const OPTIONS_LANGUAGES: CodeEditorOption[] = languagesOptions.map(
      (lang) => ({
        text: TranslatedRichEditorCodeLanguage[lang],
        value: CodeLanguageEquivalent[lang],
      })
    );

    const turndownService = new TurndownService();
    // code blocks convert the editor on their own edits, so they get this same converter
    const turndownServiceRef = useRef<TurndownService>(turndownService);
    turndownServiceRef.current = turndownService;

    CodeEditor.addFencedCodeRule(turndownService);
    addHtmlTableRule(turndownService);

    turndownService.addRule("atxHeading", {
      filter: ["h1", "h2", "h3", "h4", "h5", "h6"],
      replacement: function (content, node) {
        const hLevel = Number((node as HTMLElement).nodeName.charAt(1));
        const prefix = "#".repeat(hLevel);
        return `${prefix} ${content}\n`;
      },
    });

    turndownService.addRule("cleanListSpacing", {
      filter: ["ul", "ol"],
      replacement: function (content, node) {
        const parentIsParagraph = node.parentElement?.tagName === "P";
        return parentIsParagraph ? content : `${content}\n\n`;
      },
    });

    turndownService.addRule("listItem", {
      filter: "li",
      replacement: function (content, node) {
        content = content
          .replace(/^\n+/, "")
          .replace(/\n+$/, "\n")
          .replace(/\n/gm, "\n    ");

        var prefix = "* ";
        var parent = node.parentNode as HTMLElement;
        if (parent.nodeName === "OL") {
          var start = parent.getAttribute("start");
          var index = Array.prototype.indexOf.call(parent.children, node);
          prefix = (start ? parseInt(start, 10) + index : index + 1) + ". ";
        }

        return (
          prefix +
          content +
          (node.nextSibling && !/\n$/.test(content) ? "\n" : "")
        );
      },
    });

    turndownService.addRule("cleanParagraphSpacing", {
      filter: ["p"],
      replacement: function (content, node) {
        const htmlContent = (node as HTMLElement).innerHTML;

        const hasBrOnly = /^(\s*<br\s*\/?>\s*)+$/.test(htmlContent);
        const prevSibling = node.previousElementSibling;
        const nextSibling = node.nextElementSibling;

        if (
          prevSibling &&
          /^H[1-6]$/.test(prevSibling.tagName) &&
          nextSibling &&
          (nextSibling.tagName === "UL" || nextSibling.tagName === "OL")
        ) {
          return content + "\n";
        }

        if (
          prevSibling &&
          /^H[1-6]$/.test(prevSibling.tagName) &&
          nextSibling &&
          nextSibling.tagName === "P"
        ) {
          return content;
        }

        if (
          prevSibling &&
          prevSibling.tagName === "P" &&
          nextSibling &&
          /^H[1-6]$/.test(nextSibling.tagName)
        ) {
          return content;
        }

        if (
          prevSibling &&
          prevSibling.tagName === "P" &&
          nextSibling &&
          (nextSibling.tagName === "UL" || nextSibling.tagName === "OL")
        ) {
          return "\n\n" + content + "\n";
        }

        if (
          prevSibling &&
          (prevSibling.tagName === "UL" || prevSibling.tagName === "OL") &&
          nextSibling &&
          (nextSibling.tagName === "UL" || nextSibling.tagName === "OL")
        ) {
          return content.trim() ? "\n" + content + "\n" : "\n";
        }

        if (hasBrOnly) {
          if (
            prevSibling &&
            (prevSibling.tagName === "UL" || prevSibling.tagName === "OL")
          ) {
            return "\n" + (nextSibling ? "\n" : "");
          }

          if (prevSibling && prevSibling.tagName === "P") {
            return "\n" + (nextSibling ? "\n" : "");
          }
          return "\n" + (nextSibling ? "\n" : "");
        }
        if (!content.trim()) return "";

        if (
          prevSibling &&
          (prevSibling.tagName === "UL" || prevSibling.tagName === "OL")
        ) {
          return content + (nextSibling ? "\n" : "");
        }

        if (prevSibling && prevSibling.tagName === "P") {
          return "\n" + content + (nextSibling ? "\n" : "");
        }

        const prefix = prevSibling ? "\n" : "\n";
        const suffix = nextSibling ? "\n" : "";

        return prefix + content + suffix;
      },
    });

    turndownService.addRule("unwrapListsInParagraphs", {
      filter: (node) => {
        return node.nodeName === "P" && node.querySelector("ul, ol") !== null;
      },
      replacement: function (content, node) {
        const listElement = node.querySelector("ul, ol");
        if (listElement) {
          return turndownService.turndown(listElement.outerHTML);
        }
        return content;
      },
    });

    turndownService.keep(["input"]);

    turndownService.addRule("checkbox", {
      filter: (node) => {
        return (
          node.nodeName === "INPUT" &&
          (node as HTMLInputElement).type === "checkbox" &&
          (node as HTMLElement).classList.contains("coneto-checkbox-wrapper")
        );
      },
      replacement: (_content, node) => {
        const el = node as HTMLElement & { checked?: boolean };
        const checked =
          (el as HTMLInputElement).checked || el.dataset.checked === "true";
        return `[${checked ? "x" : " "}] `;
      },
    });

    // When bold/italic are disallowed, strip the tags on the way back to
    // markdown instead of emitting ** / _ markers, so re-parsing never
    // reintroduces formatting the editor isn't supposed to support.
    if (!allowBold) {
      turndownService.addRule("disallowedBold", {
        filter: ["strong", "b"],
        replacement: (content) => content,
      });
    }

    if (!allowItalic) {
      turndownService.addRule("disallowedItalic", {
        filter: ["em", "i"],
        replacement: (content) => content,
      });
    }

    if (!allowHeading) {
      turndownService.addRule("disallowedHeading", {
        filter: ["h1", "h2", "h3", "h4", "h5", "h6"],
        replacement: (content) => content,
      });
    }

    // Store underline as raw <u> HTML since Markdown lacks it and GFM reads ~ as strike.
    if (!allowUnderline) {
      turndownService.addRule("disallowedUnderline", {
        filter: ["u"],
        replacement: (content) => content,
      });
    } else {
      turndownService.addRule("underline", {
        filter: ["u"],
        replacement: (content) => `<u>${content}</u>`,
      });
    }

    if (!allowStrikethrough) {
      turndownService.addRule("disallowedStrikethrough", {
        filter: ["del", "s", "strike"],
        replacement: (content) => content,
      });
    } else {
      turndownService.addRule("strikethrough", {
        filter: ["del", "s", "strike"],
        replacement: (content) => `~~${content}~~`,
      });
    }

    if (allowAligning) addAlignedBlockRules(turndownService);

    // Save images in the syntax they came in, so only Markdown images go back to ![]().
    turndownService.addRule("htmlImage", {
      filter: (node) =>
        node.nodeName === "IMG" && !node.hasAttribute(MARKDOWN_IMAGE_FLAG),
      replacement: (_content, node) => (node as HTMLElement).outerHTML,
    });

    CodeEditor.addFencedCodeMarkedExtension();

    const isLegal = isLegalDocument(value);

    let prevWalkToken: any = null;

    marked.use({
      // Enable GFM for table parsing and strikethrough.
      gfm: true,
      breaks: true,
      // Disable the built-in strong/em/list renderers when the
      // corresponding formatting isn't allowed, so markdown syntax like
      // `**bold**` or `- item` renders as plain text instead of the
      // matching element.
      renderer: {
        strong(token) {
          if (!allowBold) return this.parser.parseInline(token.tokens);
          return false;
        },
        em(token) {
          if (!allowItalic) return this.parser.parseInline(token.tokens);
          return false;
        },
        image(token) {
          const html = marked.Renderer.prototype.image.call(this, token);

          return html.replace(/^<img /, `<img ${MARKDOWN_IMAGE_FLAG} `);
        },
        del(token) {
          if (!allowStrikethrough) return this.parser.parseInline(token.tokens);
          return false;
        },
        list(token) {
          if (
            (token.ordered && !allowOrderedList) ||
            (!token.ordered && !allowUnorderedList)
          ) {
            return token.items
              .map(
                (item: any) => `<p>${this.parser.parseInline(item.tokens)}</p>`
              )
              .join("\n");
          }
          return false;
        },
      },
      // Track previous token so we can detect
      // blank lines that appear immediately after headings.
      walkTokens(token) {
        // Drop GFM task lists, since the editor renders its own checkbox from the [ ] text.
        if (token.type === "list_item") token.task = false;

        if (
          token.type === "space" &&
          token.raw.length >= 2 &&
          prevWalkToken?.type === "heading"
        ) {
          const blankLines = token.raw.length - 1;

          // Convert heading-following spaces into a custom
          // emptyParagraph token so we can preserve spacing.
          token.type = "emptyParagraph";
          (token as any).count = blankLines;
        }
        prevWalkToken = token;
      },
      extensions: [
        {
          /**
           * Custom heading tokenizer.
           * Ensures markdown headings are parsed consistently
           * and rendered as native h1-h6 elements.
           */
          name: "heading",
          level: "block",
          start(src) {
            return src.indexOf("#");
          },
          tokenizer(src) {
            // A backslash before the hashes means the user wrote a literal
            // "#", so keep the whole escaped line as plain text instead of
            // turning it into a heading.
            const escaped = src.match(/^(\\#{1,6}) ([^\n]+)/);
            if (escaped) {
              return {
                type: "paragraph",
                raw: escaped[0],
                text: escaped[0],
                tokens: this.lexer.inlineTokens(escaped[0]),
              };
            }

            const match = src.match(/^(#{1,6}) ([^\n]+)/);
            if (match) {
              return {
                type: "heading",
                raw: match[0],
                depth: match[1].length,
                text: match[2],
                tokens: [],
              };
            }
          },
          renderer(token) {
            return allowHeading
              ? `<h${token.depth}>${token.text}</h${token.depth}>`
              : token.text;
          },
        },
        {
          /**
           * Preserves multiple blank lines by converting them
           * into explicit empty paragraph elements.
           *
           * Skipped for:
           * - list contexts
           * - legal document rendering
           */
          name: "emptyParagraph",
          level: "block",
          start(src) {
            return src.indexOf("\n\n");
          },
          tokenizer(src, tokens) {
            const prevToken = tokens?.[tokens.length - 1];
            if (prevToken?.type === "list") return;

            const isListContext = /^[ \t]*([-*+]|\d+\.)\s/m.test(src);
            if (isListContext) return;

            const match = src.match(/^(\n{2,})/);
            if (match) {
              const isAfterHeading = prevToken?.type === "heading";
              // Add an extra line when spacing follows a heading.
              const blankLines = match[0].length - 1 + (isAfterHeading ? 1 : 0);
              return {
                type: "emptyParagraph",
                raw: match[0],
                count: blankLines,
              };
            }
          },
          renderer(token) {
            if (isLegal) return "";

            return "<p><br></p>".repeat(token.count);
          },
        },
        {
          /**
           * Converts consecutive single-line breaks into
           * individual paragraph elements.
           *
           * Example:
           *   Line A
           *   Line B
           *
           * Becomes:
           *   <p>Line A</p>
           *   <p>Line B</p>
           *
           * Skipped for:
           * - headings
           * - code fences
           * - lists
           * - indented blocks
           * - wrapped paragraphs
           */
          name: "lineSeparated",
          level: "block",
          start(src) {
            return src.indexOf("\n");
          },
          tokenizer(src, tokens) {
            const isHeading = /^#{1,6}\s/.test(src);
            if (isHeading) return;

            const isCodeFence = /^`{3,}/.test(src);
            if (isCodeFence) return;

            const firstLine = src.split("\n")[0];
            if (/^[ \t]*([-*+]|\d+\.)\s/.test(firstLine)) return;
            if (/^[ \t]+/.test(firstLine)) return;

            const match = src.match(/^([^\n]+)(\n(?!\n)[^\n]+)*(?=\n\n|\n?$)/);
            if (match && match[0].includes("\n")) {
              const lines = match[0].split("\n");

              // Treat long consecutive lines as a wrapped paragraph,
              // not as separate paragraphs.
              const looksLikeWrappedParagraph =
                lines.length > 1 && lines.every((l) => l.length > 20);

              if (looksLikeWrappedParagraph) return;

              if (lines.some((l) => /^`{3,}/.test(l.trim()))) return;
              if (lines.some((l) => /^ {4,}/.test(l))) return;
              if (lines.some((l) => /^[ \t]+\S/.test(l))) return;
              if (lines.some((l) => /^[ \t]*([-*+]|\d+\.)\s/.test(l))) return;
              // Heading lines interrupt the run so the heading tokenizer
              // renders them as real headings instead of paragraphs.
              if (lines.some((l) => /^ {0,3}#{1,6}\s/.test(l))) return;

              // Let the GFM table tokenizer own pipe-delimited rows.
              if (lines.some((l) => /^\s*\|.*\|\s*$/.test(l))) return;

              return {
                type: "lineSeparated",
                raw: match[0],
                lines: lines.filter((l) => l.trim() !== ""),
              };
            }
          },
          renderer(token) {
            if (isLegal) return "";
            return token.lines
              .map((line: string) => `<p>${line}</p>`)
              .join("\n");
          },
        },
      ],
    });

    if (tokenRenderers) {
      // build turndown rules
      const rules = buildTurndownRules(tokenRenderers);
      rules.forEach(({ name, filter, replacement }) => {
        turndownService.addRule(name, { filter, replacement });
      });

      // build extensions
      const extensions = buildMarkedExtensions(tokenRenderers);
      marked.use({ extensions });
    }

    const editorRef = useRef<HTMLDivElement>(null);

    const isSearchEnabled = search?.enabled === true;
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchMatches, setSearchMatches] = useState<SearchMatch[]>([]);
    // -1 until enter picks a match
    const [searchIndex, setSearchIndex] = useState(-1);
    const searchInputRef = useRef<HTMLInputElement>(null);
    // CSS highlights are named page-wide, so each editor names its own
    const searchHighlight = `rich-editor-search-${useId().replace(/[^\w-]/g, "")}`;

    // for the shortcut's listener, set up once
    const isSearchOpenRef = useRef(isSearchOpen);
    isSearchOpenRef.current = isSearchOpen;

    const openSearch = () => {
      setIsSearchOpen(true);
      // the last query comes back picked, so typing replaces it
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      });
    };

    const closeSearch = () => {
      setIsSearchOpen(false);
      setSearchMatches([]);
      setSearchIndex(-1);
      editorRef.current?.focus();
    };

    /** Moves to the next match, or the previous one, wrapping at either end */
    const stepSearch = (backwards: boolean) => {
      const count = searchMatches.length;
      if (!count) return;
      const next = backwards
        ? (searchIndex <= 0 ? count : searchIndex) - 1
        : (searchIndex + 1) % count;
      setSearchIndex(next);
      const match = searchMatches[next];
      if (match.code) {
        CodeEditor.scrollToSearchMatch(match.code.view, match.code);
      } else {
        match.anchor.startContainer.parentElement?.scrollIntoView({
          block: "center",
          inline: "nearest",
        });
      }
    };

    useEffect(() => {
      if (!isSearchOpen || !editorRef.current) return;
      setSearchMatches(findSearchMatches(editorRef.current, searchQuery));
      setSearchIndex(-1);
    }, [isSearchOpen, searchQuery]);

    // edits while the bar is open recount; marking matches changes the DOM too, so only a text change does
    useEffect(() => {
      const editor = editorRef.current;
      if (!isSearchOpen || !editor) return;
      let text = searchableText(editor);
      let frame = 0;
      const observer = new MutationObserver(() => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const changed = searchableText(editor);
          if (changed === text) return;
          text = changed;
          const matches = findSearchMatches(editor, searchQuery);
          setSearchMatches(matches);
          setSearchIndex((index) => Math.min(index, matches.length - 1));
        });
      });
      observer.observe(editor, {
        childList: true,
        subtree: true,
        characterData: true,
      });
      return () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
      };
    }, [isSearchOpen, searchQuery]);

    // text painted with CSS highlights, so the content itself never changes
    useEffect(() => {
      if (typeof CSS === "undefined" || !CSS.highlights) return;
      const current = `${searchHighlight}-current`;
      const texts = searchMatches.filter((match) => !match.code);
      if (texts.length) {
        CSS.highlights.set(
          searchHighlight,
          new Highlight(...texts.map((match) => match.anchor))
        );
      }
      const shown = searchMatches[searchIndex];
      if (shown && !shown.code) {
        CSS.highlights.set(current, new Highlight(shown.anchor));
      }
      return () => {
        CSS.highlights.delete(searchHighlight);
        CSS.highlights.delete(current);
      };
    }, [searchHighlight, searchMatches, searchIndex]);

    // code marked by each code block's own editor, which draws only some lines
    useEffect(() => {
      const byView = new Map<
        EditorView,
        { matches: CodeSearchMatch[]; current: number }
      >();
      searchMatches.forEach(({ code }, i) => {
        if (!code) return;
        const marks = byView.get(code.view) ?? { matches: [], current: -1 };
        if (i === searchIndex) marks.current = marks.matches.length;
        marks.matches.push(code);
        byView.set(code.view, marks);
      });
      byView.forEach(({ matches, current }, view) =>
        CodeEditor.showSearchMatches(view, matches, current)
      );
      return () =>
        byView.forEach((_, view) => {
          if (view.dom.isConnected) CodeEditor.showSearchMatches(view, []);
        });
    }, [searchMatches, searchIndex]);

    // a native capture listener: code blocks are React roots of their own, and stop their keys
    useEffect(() => {
      const editor = editorRef.current;
      if (!isSearchEnabled || !editor) return;
      const onKeyDown = (event: globalThis.KeyboardEvent) => {
        if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
        if (event.key.toLowerCase() !== "f") return;
        event.preventDefault();
        if (isSearchOpenRef.current) closeSearch();
        else openSearch();
      };
      editor.addEventListener("keydown", onKeyDown, true);
      return () => editor.removeEventListener("keydown", onKeyDown, true);
    }, [isSearchEnabled]);
    const savedSelection = useRef<Range | null>(null);
    const menuRef = useRef<HTMLDivElement | null>(null);
    const tableMenuRef = useRef<HTMLDivElement | null>(null);
    const headingMenuRef = useRef<HTMLDivElement | null>(null);
    const cellColorMenuRef = useRef<HTMLDivElement | null>(null);
    const activeTableCellRef = useRef<HTMLTableCellElement | null>(null);

    // Unwrap disallowed tags kept as raw HTML, since they skip the marked renderers.
    const removeDisallowedFormatting = (root: HTMLElement) => {
      if (!allowBold) unwrapElements(root, "b, strong");
      if (!allowItalic) unwrapElements(root, "i, em");
      if (!allowUnderline) unwrapElements(root, "u");
      if (!allowStrikethrough) unwrapElements(root, "del, s, strike");
      if (!allowAligning) clearBlockAlignments(root);
    };

    const handleEditorChange = () => {
      CodeEditor.serializeAndEmit(editorRef, turndownService, onChange);
    };

    const insertMarkdownContent = async (content: string) => {
      if (!editorRef.current) return;

      if (document.activeElement !== editorRef.current) {
        editorRef.current.focus();
        await new Promise((resolve) => setTimeout(resolve, 0));
      }

      let sel = window.getSelection();
      let range = sel?.rangeCount ? sel.getRangeAt(0) : null;
      if (!range) return;

      let html = await marked.parse(content);

      html = splitBrIntoParagraphs(html);

      const temp = document.createElement("p");
      temp.innerHTML = html;
      removeDisallowedFormatting(temp);

      const caret = range.startContainer;
      const caretElement =
        caret instanceof Element ? caret : caret.parentElement;
      if (caretElement?.closest(TEXT_BLOCK_SELECTOR)) unwrapLoneParagraph(temp);

      const nodes = Array.from(temp.childNodes);

      nodes.forEach((node) => {
        range.insertNode(node);
        range.setStartAfter(node);
        range.collapse(true);
      });

      if (nodes.length > 0) {
        const lastNode = nodes[nodes.length - 1];

        range.setStartAfter(lastNode);
        range.collapse(true);
      }

      sel?.removeAllRanges();
      sel?.addRange(range);

      if (editorRef.current) {
        applyDefaultTableStyles(editorRef.current);
      }

      handleFilteringCheckbox();

      CodeEditor.hydrateFencedCodeEditors(
        editorRef,
        onChange,
        turndownServiceRef,
        mode === "view-only",
        OPTIONS_LANGUAGES,
        codeEditorActions,
        true
      );

      handleEditorChange();
    };

    // Restores the caret saved before the attach dialog opened, falling back to the end.
    // Edge newlines in the content start it on a new line, or move the caret below it.
    const insertAtSavedSelection = async (content: string) => {
      const editor = editorRef.current;
      const selection = window.getSelection();
      if (!editor || !selection) return;

      editor.focus();

      const saved = savedSelection.current;
      const range = document.createRange();
      if (saved && editor.contains(saved.startContainer)) {
        range.setStart(saved.startContainer, saved.startOffset);
      } else {
        range.selectNodeContents(editor.lastElementChild ?? editor);
        range.collapse(false);
      }

      selection.removeAllRanges();
      selection.addRange(range);

      const markdown = content.replace(/^\n+|\n+$/g, "");

      if (content.startsWith("\n")) startLineAtCaret(editor);
      await insertMarkdownContent(markdown);
      if (content.endsWith("\n")) breakLineAtCaret(editor);

      savedSelection.current = selection.getRangeAt(0).cloneRange();
    };

    useImperativeHandle(ref, () => ({
      insertMarkdownContent,
      insertPlainText: async (data: string) => {
        if (!editorRef.current) return;

        if (document.activeElement !== editorRef.current) {
          editorRef.current.focus();

          await new Promise((resolve) => setTimeout(resolve, 0));
        }

        let sel = window.getSelection();
        let range = sel?.rangeCount ? sel.getRangeAt(0) : null;

        const temp = document.createElement("div");
        temp.innerHTML = data;

        const nodes = Array.from(temp.childNodes);

        nodes.forEach((node) => {
          range.insertNode(node);
          range.setStartAfter(node);
          range.collapse(true);
        });

        const spaceNode = document.createTextNode(" ");
        range.insertNode(spaceNode);
        range.setStartAfter(spaceNode);
        range.collapse(true);

        sel?.removeAllRanges();
        sel?.addRange(range);

        handleFilteringCheckbox();

        handleEditorChange();
      },
      syncTokens: () => {
        if (!editorRef.current) return;
        const html = editorRef.current.innerHTML.replace(/\u00A0/g, "");
        const cleanedHTML = cleanupHtml(html);
        const markdown = turndownService.turndown(cleanedHTML);
        const cleanedMarkdown = cleanSpacing(markdown);
        onChange?.(cleanedMarkdown);
      },
    }));

    const [isOpen, setIsOpen] = useState(false);
    const [isTableMenuOpen, setIsTableMenuOpen] = useState(false);
    const [isAttachDialogOpen, setIsAttachDialogOpen] = useState(false);
    const [resizingImage, setResizingImage] = useState<HTMLImageElement | null>(
      null
    );
    const canResizeImages = allowImageResizing && mode !== "view-only";

    // Deselects the resized image once the user presses anywhere else.
    useEffect(() => {
      if (!resizingImage) return;

      const deselect = (event: PointerEvent) => {
        const target = event.target as Element;
        const isOnHandle = !!target.closest?.("[data-image-handle]");

        if (target !== resizingImage && !isOnHandle) setResizingImage(null);
      };

      document.addEventListener("pointerdown", deselect);

      return () => document.removeEventListener("pointerdown", deselect);
    }, [resizingImage]);

    const handleEditorClick = (event: React.MouseEvent<HTMLDivElement>) => {
      const target = event.target;
      const isImage = target instanceof HTMLImageElement;

      setResizingImage(canResizeImages && isImage ? target : null);
    };

    const getImageMaxWidth = (): number => {
      const editor = editorRef.current;
      if (!editor) return Infinity;

      const { paddingLeft, paddingRight } = getComputedStyle(editor);
      const padding = parseFloat(paddingLeft) + parseFloat(paddingRight);

      return editor.clientWidth - padding;
    };
    const [tableGridSize, setTableGridSize] = useState({
      rows: 0,
      columns: 0,
    });
    const [visibleTableRows, setVisibleTableRows] = useState(
      TABLE_GRID_INITIAL_ROWS
    );
    const [isInTableCell, setIsInTableCell] = useState(false);
    const [isCellColorMenuOpen, setIsCellColorMenuOpen] = useState(false);
    const [customCellColor, setCustomCellColor] = useState("#ffffff");
    const [customTableColors, setCustomTableColors] = useState<string[]>([]);

    const [caretAlignment, setCaretAlignment] = useState<TextAlignment>(
      TextAlignment.Left
    );

    const [formatStates, setFormatStates] = useState({
      bold: false,
      italic: false,
      underline: false,
      strikethrough: false,
    });

    const updateFormatStates = () => {
      if (!editorRef.current || mode === "view-only") return;

      const sel = window.getSelection();
      if (!sel || !sel.rangeCount) return;

      const node = sel.anchorNode;

      if (!node || !editorRef.current.contains(node)) {
        setIsInTableCell(false);
        setFormatStates({
          bold: false,
          italic: false,
          underline: false,
          strikethrough: false,
        });
        return;
      }

      const element =
        node.nodeType === Node.ELEMENT_NODE
          ? (node as Element)
          : node.parentElement;
      const cell = element?.closest("td, th") as HTMLTableCellElement | null;

      setIsInTableCell(!!cell);
      if (cell) {
        activeTableCellRef.current = cell;
      }

      const block = element?.closest<HTMLElement>(ALIGNABLE_BLOCK_SELECTOR);
      const alignment = block
        ? toTextAlignment(getComputedStyle(block).textAlign)
        : TextAlignment.Left;
      setCaretAlignment(alignment);

      try {
        const bold = document.queryCommandState("bold");
        const italic = document.queryCommandState("italic");
        const underline = document.queryCommandState("underline");
        const strikethrough = document.queryCommandState("strikeThrough");

        setFormatStates({
          bold,
          italic,
          underline,
          strikethrough,
        });
      } catch (error) {
        console.warn("Error checking command state:", error);
      }
    };

    useEffect(() => {
      const editor = editorRef.current;
      if (!editor || mode === "view-only") return;

      const handleSelectionChange = () => {
        setTimeout(updateFormatStates, 0);
      };

      const handleKeyUp = () => {
        updateFormatStates();
      };

      const handleMouseUp = () => {
        updateFormatStates();
      };

      const handleFocus = () => {
        updateFormatStates();
      };

      document.addEventListener("selectionchange", handleSelectionChange);
      editor.addEventListener("keyup", handleKeyUp);
      editor.addEventListener("mouseup", handleMouseUp);
      editor.addEventListener("focus", handleFocus);

      return () => {
        document.removeEventListener("selectionchange", handleSelectionChange);
        editor.removeEventListener("keyup", handleKeyUp);
        editor.removeEventListener("mouseup", handleMouseUp);
        editor.removeEventListener("focus", handleFocus);
      };
    }, [mode]);

    useEffect(() => {
      let isMounted = true;

      const initializeEditor = async () => {
        if (!editorRef.current || editorRef.current.innerHTML.trim()) return;

        let html: string;

        html = value?.trim() ? await marked.parse(value) : `<p>${value}</p>`;

        if (!html.trim().startsWith("<")) {
          html = `<p>${html}</p>`;
        }

        if (!isMounted || !editorRef.current) return;

        html = splitBrIntoParagraphs(html);

        editorRef.current.innerHTML = String(html);
        removeDisallowedFormatting(editorRef.current);
        const tableStylesChanged = applyDefaultTableStyles(editorRef.current);
        document.execCommand("defaultParagraphSeparator", false, "p");

        editorRef.current
          .querySelectorAll(".custom-checkbox-wrapper")
          .forEach((node) => node.remove());

        handleFilteringCheckbox();

        CodeEditor.hydrateFencedCodeEditors(
          editorRef,
          onChange,
          turndownServiceRef,
          mode === "view-only",
          OPTIONS_LANGUAGES,
          codeEditorActions,
          false
        );

        if (tableStylesChanged && isMounted) {
          handleEditorChange();
        }
      };

      initializeEditor();

      return () => {
        isMounted = false;
      };
    }, []);

    const handleFilteringCheckbox = () => {
      if (!allowCheckBoxes) return;

      const walker = document.createTreeWalker(
        editorRef.current,
        NodeFilter.SHOW_TEXT
      );

      const textNodesToProcess: Text[] = [];

      while (walker.nextNode()) {
        const textNode = walker.currentNode as Text;
        if (textNode.nodeValue && /\[(x| )\]/i.test(textNode.nodeValue)) {
          textNodesToProcess.push(textNode);
        }
      }

      const isViewOnly = mode === "view-only";

      textNodesToProcess.forEach((textNode) => {
        if (!textNode.parentNode || !textNode.nodeValue) return;

        const parts = textNode.nodeValue.split(/(\[x\]|\[ \])/i);
        if (parts.length === 1) return;

        const fragment = document.createDocumentFragment();

        parts.forEach((part) => {
          if (part.toLowerCase() === "[x]") {
            fragment.appendChild(
              createCheckboxWrapper(
                true,
                turndownService,
                editorRef,
                onChange,
                isViewOnly
              )
            );
          } else if (part.toLowerCase() === "[ ]") {
            fragment.appendChild(
              createCheckboxWrapper(
                false,
                turndownService,
                editorRef,
                onChange,
                isViewOnly
              )
            );
          } else if (part) {
            fragment.appendChild(document.createTextNode(part));
          }
        });

        textNode.parentNode.replaceChild(fragment, textNode);
      });
    };

    const insertCodeEditor = () => {
      if (!editorRef.current) return;

      const sel = window.getSelection();
      if (!sel || !sel.rangeCount) return;

      const range = sel.getRangeAt(0);

      // Find the closest block-level element
      let anchorNode: Node | null = range.startContainer;
      while (
        anchorNode &&
        anchorNode !== editorRef.current &&
        !(anchorNode as Element).matches?.(
          "p, div, h1, h2, h3, h4, h5, h6, li, blockquote"
        )
      ) {
        anchorNode = anchorNode.parentNode;
      }

      const insertAfter =
        anchorNode && anchorNode !== editorRef.current
          ? anchorNode
          : editorRef.current.lastChild;

      const id = CodeEditor.nextBlockId();
      const wrapper = document.createElement("div");
      wrapper.dataset.cmBlockId = id;
      wrapper.contentEditable = "false";

      const after = document.createElement("p");
      after.innerHTML = "<br>";

      const parent = insertAfter?.parentNode ?? editorRef.current;
      const sibling = insertAfter?.nextSibling ?? null;

      // If the current block is an empty <p>, replace it with the code mirror block
      const isEmptyParagraph =
        insertAfter instanceof HTMLElement &&
        insertAfter.tagName === "P" &&
        (!insertAfter.textContent || insertAfter.textContent.trim() === "");

      if (isEmptyParagraph) {
        parent.replaceChild(wrapper, insertAfter);
        parent.insertBefore(after, wrapper.nextSibling);
      } else {
        parent.insertBefore(wrapper, sibling);
        parent.insertBefore(after, wrapper.nextSibling);
      }

      // Move cursor to the paragraph after the block
      const newRange = document.createRange();
      newRange.setStart(after, 0);
      newRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(newRange);

      CodeEditor.Editor(
        wrapper,
        id,
        "",
        CodeLanguageEquivalent[language],
        editorRef,
        onChange,
        turndownServiceRef,
        false,
        OPTIONS_LANGUAGES,
        codeEditorActions,
        true
      );

      handleEditorChange();
    };

    const getSelectedTableCell = (): HTMLTableCellElement | null => {
      const selection = window.getSelection();
      if (!selection || !selection.rangeCount) return null;

      const node = selection.anchorNode;
      if (!node || !editorRef.current?.contains(node)) return null;

      const element =
        node.nodeType === Node.ELEMENT_NODE
          ? (node as Element)
          : node.parentElement;

      return element?.closest("td, th") as HTMLTableCellElement | null;
    };

    const focusTableCell = (cell: HTMLTableCellElement) => {
      editorRef.current?.focus();
      const selection = window.getSelection();
      if (!selection) return;

      const range = document.createRange();
      range.selectNodeContents(cell);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);
    };

    const insertTable = (rows: number, columns: number) => {
      if (!editorRef.current || mode === "view-only") return;

      editorRef.current.focus();

      const selection = window.getSelection();
      if (savedSelection.current && selection) {
        selection.removeAllRanges();
        selection.addRange(savedSelection.current);
        savedSelection.current = null;
      }

      const range = selection?.rangeCount ? selection.getRangeAt(0) : null;

      let anchor: HTMLElement | null = null;
      let node: Node | null = range?.startContainer ?? null;

      while (node && node !== editorRef.current) {
        if (node.nodeType === Node.ELEMENT_NODE) {
          const element = node as HTMLElement;
          if (
            element.tagName === "TABLE" ||
            element.matches("p, div, h1, h2, h3, h4, h5, h6, blockquote, pre")
          ) {
            anchor = element;
            break;
          }
        }
        node = node.parentNode;
      }

      const createCell = (tagName: "th" | "td") => {
        const cell = document.createElement(tagName);
        cell.appendChild(document.createElement("br"));
        return cell;
      };

      const table = document.createElement("table");
      table.className = "rich-editor-table";

      const header = document.createElement("thead");
      const headerRow = document.createElement("tr");
      for (let column = 0; column < columns; column++) {
        headerRow.appendChild(createCell("th"));
      }
      header.appendChild(headerRow);
      table.appendChild(header);

      if (rows > 1) {
        const body = document.createElement("tbody");
        for (let row = 1; row < rows; row++) {
          const bodyRow = document.createElement("tr");
          for (let column = 0; column < columns; column++) {
            bodyRow.appendChild(createCell("td"));
          }
          body.appendChild(bodyRow);
        }
        table.appendChild(body);
      }

      applyDefaultTableStyles(table);

      const after = document.createElement("p");
      after.appendChild(document.createElement("br"));

      if (
        anchor?.tagName === "P" &&
        !anchor.textContent?.trim() &&
        !anchor.querySelector("input, img, table")
      ) {
        anchor.replaceWith(table);
        table.insertAdjacentElement("afterend", after);
      } else if (anchor) {
        anchor.insertAdjacentElement("afterend", table);
        table.insertAdjacentElement("afterend", after);
      } else {
        editorRef.current.appendChild(table);
        editorRef.current.appendChild(after);
      }

      const firstCell = table.querySelector(
        "th, td"
      ) as HTMLTableCellElement | null;
      if (firstCell) {
        focusTableCell(firstCell);
        activeTableCellRef.current = firstCell;
        setIsInTableCell(true);
      }

      setIsTableMenuOpen(false);
      setTableGridSize({ rows: 0, columns: 0 });
      handleEditorChange();
    };

    const applyCellBackground = (color: string) => {
      const cell = activeTableCellRef.current;
      if (!cell) return;

      cell.style.backgroundColor = color;
      setCustomCellColor(normalizeHexColor(color) ?? customCellColor);
      setCustomTableColors(
        tableCustomColors(cell.closest("table") as HTMLTableElement | null)
      );
      focusTableCell(cell);
      handleEditorChange();
    };

    const handleCommand = (
      command:
        | "bold"
        | "italic"
        | "underline"
        | "strikeThrough"
        | "insertOrderedList"
        | "insertUnorderedList"
        | "checkbox"
        | "codeBlock"
    ) => {
      if (!editorRef.current) return;

      if (command === "bold" && !allowBold) return;
      if (command === "italic" && !allowItalic) return;
      if (command === "underline" && !allowUnderline) return;
      if (command === "strikeThrough" && !allowStrikethrough) return;
      if (command === "insertOrderedList" && !allowOrderedList) return;
      if (command === "insertUnorderedList" && !allowUnorderedList) return;
      if (command === "checkbox" && !allowCheckBoxes) return;

      editorRef.current.focus();

      if (command === "codeBlock") {
        insertCodeEditor();
        return;
      }

      const sel = window.getSelection();

      if (command === "checkbox") {
        if (!sel || !sel.rangeCount) return;

        const range = sel.getRangeAt(0);

        const checkboxWrapper = createCheckboxWrapper(
          false,
          turndownService,
          editorRef,
          onChange
        );

        range.insertNode(checkboxWrapper);

        const spaceNode = document.createTextNode("\u00A0");
        checkboxWrapper.after(spaceNode);

        const newRange = document.createRange();
        newRange.setStartAfter(spaceNode);
        newRange.collapse(true);

        sel.removeAllRanges();
        sel.addRange(newRange);

        handleEditorChange();
        return;
      }

      if (command === "bold" || command === "italic") {
        if (sel && sel.rangeCount && sel.isCollapsed) {
          applyInlineStyleToWord(command);
        } else {
          document.execCommand(command);
        }

        handleEditorChange();
        return;
      }

      if (command === "underline" || command === "strikeThrough") {
        if (sel && sel.rangeCount && sel.isCollapsed) {
          applyInlineStyleToWord(command);
        } else {
          document.execCommand(command);
        }

        handleEditorChange();
        return;
      }

      document.execCommand(command);
      handleEditorChange();
    };

    const openAttachDialog = () => {
      const selection = window.getSelection();
      if (selection?.rangeCount) {
        savedSelection.current = selection.getRangeAt(0).cloneRange();
      }

      setIsAttachDialogOpen(true);
    };

    // Inserts what the consumer resolves for each file, and reports a rejection as a failure.
    const handleFileDropped = async (args: OnFileDroppedFunctionArgs) => {
      const { files, succeed, error, ...rest } = args;

      for (const file of files) {
        try {
          const content = await fileAttacher.onFileDropped({ ...rest, file });

          await insertAtSavedSelection(content);
          succeed(file);
        } catch (reason) {
          const message =
            reason instanceof Error ? reason.message : String(reason);

          error(file, message);
        }
      }
    };

    const handleAttachComplete = (args: OnCompleteFunctionArgs) => {
      if (!args.failedFiles?.length) setIsAttachDialogOpen(false);

      fileAttacher.onComplete?.(args);
    };

    const handleAlign = (option: AlignmentOption) => {
      if (!editorRef.current || !allowAligning) return;

      editorRef.current.focus();
      document.execCommand(option.command);
      updateFormatStates();
      handleEditorChange();
    };

    // Converts the caret block when its text is a typed markdown heading
    // prefix ("#", "##", ..., up to "######"), Notion style. Lists and
    // checkboxes are handled by the space handler below. Returns whether it
    // converted, so the caller can swallow the triggering space.
    const convertMarkdownBlockPrefix = (): boolean => {
      if (!editorRef.current) return false;

      const selection = window.getSelection();

      if (!selection || selection.rangeCount === 0) return false;

      // Find the direct child of the editor that holds the caret.
      let node: Node | null = selection.anchorNode;

      while (node && node.parentElement !== editorRef.current) {
        node = node.parentElement;
      }

      if (!(node instanceof HTMLElement)) return false;

      const text = (node.textContent ?? "").trim();
      const heading = text.match(/^(#{1,6})$/);

      if (!heading) return false;

      const level = heading[1].length as 1 | 2 | 3 | 4 | 5 | 6;
      const headingTag = `h${level}` as keyof HTMLElementTagNameMap;
      const newHeading = document.createElement(headingTag);

      node.replaceWith(newHeading);

      // Empty blocks cannot hold a typing caret in Chromium, so give the new
      // structure a <br> anchor for the caret to sit after.
      if (!newHeading.firstChild) {
        newHeading.appendChild(document.createElement("br"));
      }

      selection.removeAllRanges();

      const caret = document.createRange();
      caret.selectNodeContents(newHeading);
      caret.collapse(true);
      selection.addRange(caret);

      return true;
    };

    const handleOnKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(e);

      if (mode === "markdown-editor" && e.key === " ") {
        // Convert typed markdown block syntax (e.g. "## ") into a real
        // structure so serialized bodies never keep escaped leftovers like
        // "\## Heading".
        if (convertMarkdownBlockPrefix()) {
          e.preventDefault();
          handleEditorChange();
          return;
        }
      }

      if (mode === "view-only") {
        const isCopy = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "c";

        if (!isCopy) {
          e.preventDefault();
        }
      }

      if (mode !== "view-only" && allowTable) {
        const cell = getSelectedTableCell();

        if (cell) {
          if (e.key === "Tab") {
            const cells = Array.from(
              editorRef.current?.querySelectorAll<HTMLTableCellElement>(
                "td, th"
              ) ?? []
            );
            const index = cells.indexOf(cell);
            if (index === -1) return;

            const nextIndex = index + (e.shiftKey ? -1 : 1);
            if (nextIndex >= 0 && nextIndex < cells.length) {
              e.preventDefault();
              focusTableCell(cells[nextIndex]);
              return;
            }

            if (!e.shiftKey) {
              e.preventDefault();

              const table = cell.closest("table");
              if (table) {
                const row = table.insertRow(-1);
                const columnCount = cell.parentElement?.children.length ?? 1;
                for (let column = 0; column < columnCount; column++) {
                  const newCell = row.insertCell();
                  newCell.appendChild(document.createElement("br"));
                }

                applyDefaultTableStyles(table);

                const firstCell = row.cells.item(0);
                if (firstCell) focusTableCell(firstCell);
                handleEditorChange();
              }
            }

            return;
          }

          if (e.key === "Enter") {
            e.preventDefault();

            const selection = window.getSelection();
            if (!selection || !selection.rangeCount) return;

            const range = selection.getRangeAt(0);
            range.deleteContents();

            const lineBreak = document.createElement("br");
            range.insertNode(lineBreak);
            range.setStartAfter(lineBreak);
            range.collapse(true);

            selection.removeAllRanges();
            selection.addRange(range);
            handleEditorChange();
            return;
          }
        }
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        // Let the browser perform its native undo, then re-sync tokens and emit onChange
        setTimeout(() => {
          handleEditorChange();
        }, 200);
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "u") {
        e.preventDefault();

        if (!allowUnderline) return;

        const sel = window.getSelection();

        if (sel && sel.rangeCount && sel.isCollapsed) {
          applyInlineStyleToWord("underline");
        } else {
          document.execCommand("underline");
        }
        setTimeout(() => {
          updateFormatStates();
        }, 0);

        handleEditorChange();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();

        if (!allowBold) return;

        const sel = window.getSelection();

        if (sel && sel.rangeCount && sel.isCollapsed) {
          applyInlineStyleToWord("bold");
        } else {
          document.execCommand("bold");
        }
        setTimeout(() => {
          updateFormatStates();
        }, 0);

        handleEditorChange();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "i") {
        e.preventDefault();

        if (!allowItalic) return;

        const sel = window.getSelection();
        if (sel && sel.rangeCount && sel.isCollapsed) {
          applyInlineStyleToWord("italic");
        } else {
          document.execCommand("italic");
        }
        setTimeout(() => {
          updateFormatStates();
        }, 0);

        handleEditorChange();
        return;
      }

      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const sel = window.getSelection();
        if (!sel || !sel.rangeCount) return;

        const range = sel.getRangeAt(0);

        // Find current block-level element
        let currentBlock: HTMLElement | null = null;
        let node: Node = range.startContainer;
        while (node && node !== editorRef.current) {
          if (node.nodeType === Node.ELEMENT_NODE) {
            currentBlock = node as HTMLElement;
            break;
          }
          node = node.parentNode!;
        }

        if (!currentBlock) return;

        const targetSibling =
          e.key === "ArrowDown"
            ? currentBlock.nextElementSibling
            : currentBlock.previousElementSibling;

        if (!targetSibling?.hasAttribute("data-cm-block-id")) return;

        // Is caret on the edge line facing CodeMirror?
        const blockRect = currentBlock.getBoundingClientRect();

        // Build a single-char range to get accurate caret Y in Chrome
        let caretTop: number;
        let caretBottom: number;

        const textNode = range.startContainer;
        if (textNode.nodeType === Node.TEXT_NODE) {
          const charRange = document.createRange();
          const offset = range.startOffset;
          const len = (textNode.textContent || "").length;

          if (offset < len) {
            charRange.setStart(textNode, offset);
            charRange.setEnd(textNode, offset + 1);
          } else if (offset > 0) {
            charRange.setStart(textNode, offset - 1);
            charRange.setEnd(textNode, offset);
          } else {
            // empty text node fallback
            caretTop = blockRect.top;
            caretBottom = blockRect.bottom;
          }

          if (!caretTop) {
            const rects = charRange.getClientRects();
            caretTop = rects[0]?.top ?? blockRect.top;
            caretBottom = rects[0]?.bottom ?? blockRect.bottom;
          }
        } else {
          // <br> or empty block
          caretTop = blockRect.top;
          caretBottom = blockRect.bottom;
        }

        const isOnEdgeLine =
          e.key === "ArrowDown"
            ? caretBottom >= blockRect.bottom - 5
            : caretTop <= blockRect.top + 5;

        if (isOnEdgeLine) {
          e.preventDefault();
          const cmContent =
            targetSibling.querySelector<HTMLElement>(".cm-content");

          cmContent.focus();

          const cmSel = window.getSelection();
          const cmRange = document.createRange();

          const targetLine =
            e.key === "ArrowDown"
              ? cmContent.firstElementChild
              : cmContent.lastElementChild;

          if (targetLine) {
            cmRange.selectNodeContents(targetLine);
            cmRange.collapse(e.key === "ArrowDown");
            cmSel?.removeAllRanges();
            cmSel?.addRange(cmRange);
          }
        }
      }

      // This logic use for handle space for orderedlist/unorderedlist, and heading.
      if (e.key === "Enter") {
        const sel = window.getSelection();
        if (!sel || !sel.rangeCount) return;

        const range = sel.getRangeAt(0);
        if (!range.collapsed) return;

        let container = range.startContainer as HTMLElement;

        let liParent: HTMLElement | null = null;
        if (container.nodeType === Node.ELEMENT_NODE) {
          liParent = (container as Element).closest("li");
        } else if (container.nodeType === Node.TEXT_NODE) {
          liParent = (container.parentNode as Element)?.closest("li");
        }

        if (liParent) {
          return;
        }

        const headingParent =
          container.nodeType === Node.ELEMENT_NODE
            ? (container as Element).closest("h1,h2,h3,h4,h5,h6")
            : (container.parentNode as Element)?.closest("h1,h2,h3,h4,h5,h6");

        // We can't split heading word with enter without this function.
        if (headingParent) {
          e.preventDefault();
          const lastChild = headingParent.lastChild;

          const isAtEnd =
            (range.startContainer.nodeType === Node.TEXT_NODE &&
              range.startOffset ===
                (range.startContainer.textContent?.length || 0) &&
              range.startContainer === lastChild) ||
            (range.startContainer === headingParent &&
              range.startOffset === headingParent.childNodes.length);

          if (isAtEnd) {
            const p = document.createElement("p");
            p.innerHTML = "<br>";
            headingParent.insertAdjacentElement("afterend", p);

            const newRange = document.createRange();
            newRange.setStart(p, 0);
            newRange.collapse(true);
            sel.removeAllRanges();
            sel.addRange(newRange);
          } else {
            const textNode = range.startContainer;
            const offset = range.startOffset;

            if (textNode.nodeType === Node.TEXT_NODE) {
              const fullText = textNode.textContent || "";
              const before = fullText.slice(0, offset);
              const after = fullText.slice(offset);

              textNode.textContent = before;

              const p = document.createElement("p");
              p.textContent = after || "\u200B";
              headingParent.insertAdjacentElement("afterend", p);

              const newRange = document.createRange();
              newRange.setStart(p.firstChild || p, 0);
              newRange.collapse(true);
              sel.removeAllRanges();
              sel.addRange(newRange);
            }
          }

          handleEditorChange();
          return;
        }

        const isInFormattedText =
          container.nodeType === Node.TEXT_NODE &&
          ["B", "STRONG", "I", "EM"].includes(
            container.parentElement?.tagName ?? ""
          ) &&
          !/^H[1-6]$/.test(container.parentElement?.tagName ?? "");

        if (isInFormattedText) {
          e.preventDefault();

          let currentP: HTMLElement | null = container.parentElement;

          while (currentP && currentP.tagName !== "P") {
            currentP = currentP.parentElement;
          }

          const host = currentP ?? (container.parentElement as HTMLElement);

          const newP = splitBlockAtCaret(host, range);

          const sel = window.getSelection();
          const newRange = document.createRange();
          newRange.setStart(newP, 0);
          sel.removeAllRanges();
          sel.addRange(newRange);
        } else {
          e.preventDefault();

          const sel = window.getSelection();
          if (!sel || !sel.rangeCount) return;

          const range = sel.getRangeAt(0);

          const currentBlock = findCaretParagraph(range, editorRef.current);
          let newP: HTMLElement;

          if (currentBlock) {
            newP = splitBlockAtCaret(currentBlock, range);
          } else {
            newP = document.createElement("p");
            newP.innerHTML = "<br>";
            range.insertNode(newP);
          }

          const newRange = document.createRange();
          newRange.setStart(newP, 0);
          newRange.collapse(true);
          sel.removeAllRanges();
          sel.addRange(newRange);
        }

        setTimeout(() => {
          updateFormatStates();
        }, 0);

        handleEditorChange();
      }

      // this logic is to handle ordered and unordered lists, so when we type "1." or "-",
      // it will automatically convert it to an ordered or unordered list
      if (e.key === " ") {
        const sel = window.getSelection();
        if (!sel || !sel.rangeCount) return;

        const range = sel.getRangeAt(0);
        const node = range.startContainer;

        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent ?? "";
          const caretPos = range.startOffset;

          const beforeCaret = text.slice(0, caretPos);
          const afterCaret = text.slice(caretPos);

          if (allowCheckBoxes) {
            const checkedCheckboxMatch = beforeCaret.match(/\[x\]$/);
            const uncheckedCheckboxMatch = beforeCaret.match(/\[ \]$/);

            if (checkedCheckboxMatch || uncheckedCheckboxMatch) {
              e.preventDefault();

              const patternLength = checkedCheckboxMatch
                ? checkedCheckboxMatch[0].length
                : uncheckedCheckboxMatch![0].length;
              const beforePattern = beforeCaret.slice(0, -patternLength);

              const checkboxWrapper = createCheckboxWrapper(
                !!checkedCheckboxMatch,
                turndownService,
                editorRef,
                onChange
              );

              const spaceNode = document.createTextNode("\u00A0");
              checkboxWrapper.after(spaceNode);

              if (beforePattern || afterCaret) {
                const afterText = afterCaret ?? "";

                node.textContent = beforePattern + afterText;

                const newRange = document.createRange();
                newRange.setStart(node, beforePattern.length);
                newRange.collapse(true);

                newRange.insertNode(checkboxWrapper);

                if (!afterText.startsWith(" ")) {
                  const spaceNode = document.createTextNode("\u00A0");
                  checkboxWrapper.after(spaceNode);
                }

                const finalRange = document.createRange();
                if (checkboxWrapper.nextSibling) {
                  finalRange.setStartAfter(checkboxWrapper.nextSibling);
                } else {
                  finalRange.setStartAfter(checkboxWrapper);
                }
                finalRange.collapse(true);

                sel.removeAllRanges();
                sel.addRange(finalRange);
              } else {
                const parent = node.parentNode;
                if (parent) {
                  parent.replaceChild(checkboxWrapper, node);

                  const spaceNode = document.createTextNode("\u00A0");
                  parent.insertBefore(spaceNode, checkboxWrapper.nextSibling);

                  const finalRange = document.createRange();
                  finalRange.setStartAfter(spaceNode);
                  finalRange.collapse(true);

                  sel.removeAllRanges();
                  sel.addRange(finalRange);
                }
              }

              handleEditorChange();
              return;
            }
          }

          const orderedMatch = allowOrderedList
            ? beforeCaret.match(/^(\d+)\.$/)
            : null;
          const unorderedMatch = allowUnorderedList
            ? beforeCaret.match(/^[-*]$/)
            : null;

          if (orderedMatch || unorderedMatch) {
            e.preventDefault();

            const li = document.createElement("li");
            if (afterCaret) {
              li.textContent = afterCaret;
            } else {
              li.appendChild(document.createElement("br"));
            }

            const list = document.createElement(orderedMatch ? "ol" : "ul");
            if (orderedMatch) {
              list.setAttribute("start", orderedMatch[1]);
            }
            list.appendChild(li);

            const parent = node.parentNode;
            if (parent) {
              parent.replaceChild(list, node);

              const prevSibling = list.previousSibling;
              if (prevSibling && prevSibling.nodeType === Node.ELEMENT_NODE) {
                if (
                  (prevSibling as HTMLElement).tagName === "INPUT" &&
                  (prevSibling as HTMLInputElement).type === "checkbox"
                ) {
                  li.insertBefore(prevSibling, li.firstChild);
                  li.insertBefore(
                    document.createTextNode("\u00A0"),
                    prevSibling.nextSibling
                  );
                }
              }
            }

            const newRange = document.createRange();
            if (afterCaret) {
              newRange.setStart(li.firstChild!, afterCaret.length);
            } else {
              newRange.setStart(li, 0);
            }
            newRange.collapse(true);
            sel.removeAllRanges();
            sel.addRange(newRange);
          }
        }
      }

      if (e.key === "`" && mode === "markdown-editor") {
        const sel = window.getSelection();
        if (!sel || !sel.rangeCount) return;

        const range = sel.getRangeAt(0);
        const node = range.startContainer;

        if (node.nodeType === Node.TEXT_NODE) {
          const text = node.textContent ?? "";
          const caretPos = range.startOffset;

          const beforeCaret = text.slice(0, caretPos);

          if ((beforeCaret + "`").endsWith("```")) {
            e.preventDefault();

            const parent = node.parentElement;

            if (parent) {
              range.setStart(node, caretPos - 2);
              range.deleteContents();

              insertCodeEditor();
              handleEditorChange();
              return;
            }
          }
        }
      }

      if (e.key === "Backspace" || e.key === "Delete") {
        const sel = window.getSelection();
        const range = sel?.rangeCount ? sel.getRangeAt(0) : null;
        if (
          range &&
          editorRef.current &&
          deleteFromBlockStart(range, editorRef.current)
        ) {
          e.preventDefault();
          handleEditorChange();
          return;
        }
      }

      if (e.key === "Backspace") {
        const sel = window.getSelection();
        if (!sel || !sel.rangeCount) return;

        const range = sel.getRangeAt(0);
        if (!range.collapsed) return;

        const container = range.startContainer;

        // Delete code mirror block when caret is at start of block right after it
        const currentBlock =
          container.nodeType === Node.TEXT_NODE
            ? (container.parentNode as HTMLElement)?.closest(
                "p, h1, h2, h3, h4, h5, h6, li"
              )
            : (container as HTMLElement)?.closest(
                "p, h1, h2, h3, h4, h5, h6, li"
              );

        if (currentBlock && range.startOffset === 0) {
          const prevSibling = currentBlock.previousElementSibling;
          if (
            prevSibling instanceof HTMLElement &&
            prevSibling.dataset.cmBlockId !== undefined
          ) {
            e.preventDefault();
            prevSibling.remove();
            handleEditorChange();
            return;
          }
        }

        // Fallback: caret is at root editor level directly after code mirror block
        if (container === editorRef.current) {
          const nodeBefore =
            editorRef.current.childNodes[range.startOffset - 1];
          if (
            nodeBefore instanceof HTMLElement &&
            nodeBefore.dataset.cmBlockId !== undefined
          ) {
            e.preventDefault();
            nodeBefore.remove();
            handleEditorChange();
            return;
          }
        }

        let li: HTMLElement | null = null;

        if (container.nodeType === Node.ELEMENT_NODE) {
          li = (container as Element).closest("li");
        } else if (container.nodeType === Node.TEXT_NODE) {
          li = (container.parentNode as HTMLElement)?.closest("li");
        }

        if (
          li &&
          li.innerHTML === "<br>" &&
          li.parentElement &&
          (li.parentElement.tagName === "OL" ||
            li.parentElement.tagName === "UL") &&
          li.parentElement.children.length === 1
        ) {
          e.preventDefault();

          const parentList = li.parentElement;
          const block = document.createElement("p");
          block.innerHTML = "<br>";

          parentList.replaceWith(block);

          const newRange = document.createRange();
          newRange.setStart(block, 0);
          newRange.collapse(true);

          sel.removeAllRanges();
          sel.addRange(newRange);

          handleEditorChange();
          return;
        }

        let heading: HTMLElement | null = null;

        if (container.nodeType === Node.ELEMENT_NODE) {
          heading = (container as Element).closest("h1, h2, h3, h4, h5, h6");
        } else if (container.nodeType === Node.TEXT_NODE) {
          heading = (container.parentNode as HTMLElement)?.closest(
            "h1, h2, h3, h4, h5, h6"
          );
        }

        if (
          heading &&
          range.startOffset === 0 &&
          heading.textContent?.trim() === ""
        ) {
          e.preventDefault();

          const block = document.createElement("p");
          block.innerHTML = "<br>";

          heading.replaceWith(block);

          const newRange = document.createRange();
          newRange.setStart(block, 0);
          newRange.collapse(true);

          sel.removeAllRanges();
          sel.addRange(newRange);

          handleEditorChange();
          return;
        }

        // For request when span delete on editable content syncronize.
        requestAnimationFrame(() => {
          if (!editorRef.current) return;

          const spans = editorRef.current.querySelectorAll(
            'span[style*="font-size"], span[style*="font-weight"]'
          );

          spans.forEach((span) => {
            const style = span.getAttribute("style") || "";
            const hasOnlyFontStyling =
              /^(font-size:\s*[\d.]+em;\s*)?(font-weight:\s*inherit;\s*)?$/.test(
                style.replace(/\s/g, "")
              );

            if (hasOnlyFontStyling && span.textContent) {
              const parent = span.parentNode;
              if (parent) {
                const textNode = document.createTextNode(span.textContent);
                parent.replaceChild(textNode, span);
              }
            }
          });

          editorRef.current.normalize();
        });

        handleEditorChange();
      }
    };

    const handleHeading = (level: 1 | 2 | 3) => {
      if (!editorRef.current) return;

      editorRef.current.focus();

      const sel = window.getSelection();

      if (savedSelection.current) {
        sel?.removeAllRanges();
        sel?.addRange(savedSelection.current);
      }

      if (!sel.rangeCount) return;

      const range = sel.getRangeAt(0);
      let node = range.commonAncestorContainer as HTMLElement;
      let offsetInNode = range.startOffset;

      if (node.nodeType === Node.TEXT_NODE) {
        node = node.parentElement!;
      }

      const headingTag = `h${level}` as keyof HTMLElementTagNameMap;

      let newHeading: HTMLElement;

      if (/^H[1-6]$/.test(node.tagName)) {
        if (node.tagName.toLowerCase() === headingTag) {
          const p = document.createElement("p");
          p.innerHTML = node.innerHTML;
          node.replaceWith(p);
          newHeading = p;
        } else {
          const h = document.createElement(headingTag);
          h.innerHTML = node.innerHTML;
          node.replaceWith(h);
          newHeading = h;
        }
      } else {
        newHeading = document.createElement(headingTag);

        const blockParagraph =
          node instanceof HTMLElement ? node.closest("p") : null;

        // Headings cannot live inside a paragraph. Replace the paragraph
        // with the heading, except for checkbox rows, where the heading goes
        // after the row instead.
        if (blockParagraph?.querySelector('input[type="checkbox"]')) {
          newHeading.innerHTML = "<br>";
          blockParagraph.insertAdjacentElement("afterend", newHeading);

          sel.removeAllRanges();

          const caret = document.createRange();
          caret.selectNodeContents(newHeading);
          caret.collapse(false);
          sel.addRange(caret);
        } else if (blockParagraph) {
          newHeading.innerHTML = blockParagraph.innerHTML || "<br>";
          blockParagraph.replaceWith(newHeading);
        } else {
          newHeading.innerHTML = "<br>";
          range.insertNode(newHeading);
        }
      }

      const textNode = newHeading.firstChild;
      if (textNode && textNode.nodeType === Node.TEXT_NODE) {
        const pos = Math.min(offsetInNode, textNode.textContent!.length);
        const newRange = document.createRange();
        newRange.setStart(textNode, pos);
        newRange.collapse(true);

        sel.removeAllRanges();
        sel.addRange(newRange);
      } else {
        const newRange = document.createRange();
        newRange.selectNodeContents(newHeading);
        newRange.collapse(false);
        sel.removeAllRanges();
        sel.addRange(newRange);
      }

      let nextSibling = newHeading.nextSibling;
      if (
        nextSibling &&
        nextSibling.nodeType === Node.TEXT_NODE &&
        !nextSibling.textContent?.trim()
      ) {
        nextSibling = nextSibling.nextSibling;
      }
      if (nextSibling && nextSibling.nodeName === "BR") {
        nextSibling.remove();
      }

      savedSelection.current = null;

      handleEditorChange();
    };

    const TIP_MENU_RICH_EDITOR: TipMenuItemProps[] = [
      {
        caption: "Heading 1",
        icon: {
          image: RiH1,
        },
        onClick: async () => {
          await editorRef.current?.focus();
          await handleHeading(1);
        },
      },
      {
        caption: "Heading 2",
        icon: {
          image: RiH2,
        },
        onClick: async () => {
          await editorRef.current?.focus();
          await handleHeading(2);
        },
      },
      {
        caption: "Heading 3",
        icon: {
          image: RiH3,
        },
        onClick: async () => {
          await editorRef.current?.focus();
          await handleHeading(3);
        },
      },
    ];

    const portals = useTokenPortals(editorRef, tokenRenderers);

    useEffect(() => {
      function handleClickOutside(event: MouseEvent) {
        if (
          menuRef.current &&
          !menuRef.current.contains(event.target as Node) &&
          isOpen
        ) {
          setIsOpen(false);
        }
      }

      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, [isOpen]);

    useEffect(() => {
      function handleClickOutside(event: MouseEvent) {
        if (
          tableMenuRef.current &&
          !tableMenuRef.current.contains(event.target as Node) &&
          isTableMenuOpen
        ) {
          setIsTableMenuOpen(false);
        }
      }

      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, [isTableMenuOpen]);

    useEffect(() => {
      function handleClickOutside(event: MouseEvent) {
        if (
          cellColorMenuRef.current &&
          !cellColorMenuRef.current.contains(event.target as Node) &&
          isCellColorMenuOpen
        ) {
          setIsCellColorMenuOpen(false);
        }
      }

      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, [isCellColorMenuOpen]);

    const codeEditorId = useMemo(() => CodeEditor.nextBlockId(), []);

    if (mode === "code-editor") {
      return (
        <CodeEditor
          id={codeId ? codeId : codeEditorId}
          styles={{
            self: css`
              padding: 0px;
            `,
            contentStyle: css`
              min-height: 160px;
              ${toolbarPosition === "top"
                ? css`
                    margin-top: 37px;
                  `
                : css`
                    margin-bottom: 37px;
                  `};
              ${styles?.codeEditorStyle}
            `,
          }}
          className={codeClassName}
          toolbarPosition={toolbarPosition}
          actions={codeEditorActions}
          value={value}
          language={CodeLanguageEquivalent[language]}
          options={OPTIONS_LANGUAGES}
          onChange={(code) => onChange(code)}
        />
      );
    }

    return (
      <>
        <BaseRichEditor
          actions={actions}
          value={value}
          mode={mode}
          id={id}
          className={applyClassName("rich-editor", className)}
          styles={{
            ...styles,
            toolbarStyle: css`
              padding-left: 8px;
              padding-right: 8px;
              z-index: 10;
              ${styles?.toolbarStyle}
            `,
          }}
          leftSidePanel={
            mode !== "view-only" && (
              <>
                {allowBold && (
                  <RichEditorToolbarButton
                    ariaLabel="rich-editor-toolbar-bold"
                    isActive={formatStates.bold}
                    icon={{ image: RiBold }}
                    onClick={() => handleCommand("bold")}
                  />
                )}

                {allowItalic && (
                  <RichEditorToolbarButton
                    ariaLabel="rich-editor-toolbar-italic"
                    isActive={formatStates.italic}
                    icon={{ image: RiItalic }}
                    onClick={() => handleCommand("italic")}
                  />
                )}

                {allowUnderline && (
                  <RichEditorToolbarButton
                    ariaLabel="rich-editor-toolbar-underline"
                    isActive={formatStates.underline}
                    icon={{ image: RiUnderline }}
                    onClick={() => handleCommand("underline")}
                  />
                )}

                {allowStrikethrough && (
                  <RichEditorToolbarButton
                    ariaLabel="rich-editor-toolbar-strikethrough"
                    isActive={formatStates.strikethrough}
                    icon={{ image: RiStrikethrough }}
                    onClick={() => handleCommand("strikeThrough")}
                  />
                )}

                {allowAttachFile && fileAttacher && (
                  <RichEditorToolbarButton
                    ariaLabel="rich-editor-toolbar-attach-file"
                    icon={{ image: RiAttachment2, ...icons?.attachFile }}
                    onClick={openAttachDialog}
                  />
                )}

                {allowAligning &&
                  ALIGNMENT_OPTIONS.map((option) => (
                    <RichEditorToolbarButton
                      key={option.alignment}
                      ariaLabel={`rich-editor-toolbar-align-${option.alignment}`}
                      isActive={caretAlignment === option.alignment}
                      icon={{ image: option.icon }}
                      onClick={() => handleAlign(option)}
                    />
                  ))}

                {allowOrderedList && (
                  <RichEditorToolbarButton
                    ariaLabel="rich-editor-toolbar-ordered-list"
                    icon={{ image: RiListOrdered }}
                    onClick={() => handleCommand("insertOrderedList")}
                  />
                )}

                {allowUnorderedList && (
                  <RichEditorToolbarButton
                    ariaLabel="rich-editor-toolbar-unordered-list"
                    icon={{ image: RiListUnordered }}
                    onClick={() => handleCommand("insertUnorderedList")}
                  />
                )}

                {allowTable && (
                  <MenuAnchor ref={tableMenuRef}>
                    <RichEditorToolbarButton
                      ariaLabel="rich-editor-toolbar-table"
                      icon={{ image: RiTableLine }}
                      isOpen={isTableMenuOpen}
                      onClick={() => {
                        const sel = window.getSelection();
                        if (sel && sel.rangeCount > 0) {
                          savedSelection.current = sel
                            .getRangeAt(0)
                            .cloneRange();
                        }
                        setIsOpen(false);
                        setTableGridSize({ rows: 0, columns: 0 });
                        setVisibleTableRows(TABLE_GRID_INITIAL_ROWS);
                        setIsTableMenuOpen(!isTableMenuOpen);
                      }}
                    />

                    {isTableMenuOpen && (
                      <AnchoredMenu
                        anchorRef={tableMenuRef}
                        toolbarPosition={toolbarPosition}
                      >
                        <TableGridMenu
                          $theme={richEditorTheme}
                          aria-label="rich-editor-table-grid"
                          onMouseLeave={() => {
                            setTableGridSize({ rows: 0, columns: 0 });
                            setVisibleTableRows(TABLE_GRID_INITIAL_ROWS);
                          }}
                        >
                          <TableGrid>
                            {Array.from({ length: visibleTableRows }).map(
                              (_, row) => (
                                <TableGridRow key={row}>
                                  {Array.from({
                                    length: TABLE_GRID_COLUMNS,
                                  }).map((_, column) => {
                                    const active =
                                      row < tableGridSize.rows &&
                                      column < tableGridSize.columns;

                                    return (
                                      <TableGridCell
                                        key={column}
                                        type="button"
                                        $theme={richEditorTheme}
                                        $active={active}
                                        aria-label={`Insert ${row + 1} by ${
                                          column + 1
                                        } table`}
                                        onMouseDown={(event) =>
                                          event.preventDefault()
                                        }
                                        onMouseEnter={() => {
                                          setTableGridSize({
                                            rows: row + 1,
                                            columns: column + 1,
                                          });

                                          if (
                                            row === visibleTableRows - 1 &&
                                            visibleTableRows <
                                              TABLE_GRID_MAX_ROWS
                                          ) {
                                            setVisibleTableRows((current) =>
                                              Math.min(
                                                current + 2,
                                                TABLE_GRID_MAX_ROWS
                                              )
                                            );
                                          }
                                        }}
                                        onClick={() =>
                                          insertTable(row + 1, column + 1)
                                        }
                                      />
                                    );
                                  })}
                                </TableGridRow>
                              )
                            )}
                          </TableGrid>
                          <TableGridLabel $theme={richEditorTheme}>
                            {tableGridSize.rows > 0
                              ? `${tableGridSize.rows} × ${tableGridSize.columns}`
                              : "Insert table"}
                          </TableGridLabel>
                        </TableGridMenu>
                      </AnchoredMenu>
                    )}
                  </MenuAnchor>
                )}

                {allowTable && (isInTableCell || isCellColorMenuOpen) && (
                  <MenuAnchor ref={cellColorMenuRef}>
                    <RichEditorToolbarButton
                      ariaLabel="rich-editor-toolbar-cell-color"
                      icon={{ image: RiPaintFill }}
                      isOpen={isCellColorMenuOpen}
                      onClick={() => {
                        const sel = window.getSelection();
                        if (sel && sel.rangeCount > 0) {
                          savedSelection.current = sel
                            .getRangeAt(0)
                            .cloneRange();
                        }

                        const cell = activeTableCellRef.current;
                        setCustomCellColor(
                          normalizeHexColor(
                            cell?.style.backgroundColor ?? ""
                          ) ?? "#ffffff"
                        );
                        setCustomTableColors(
                          tableCustomColors(
                            cell?.closest("table") as HTMLTableElement | null
                          )
                        );
                        setIsOpen(false);
                        setIsTableMenuOpen(false);
                        setIsCellColorMenuOpen(!isCellColorMenuOpen);
                      }}
                    />

                    {isCellColorMenuOpen && (
                      <AnchoredMenu
                        anchorRef={cellColorMenuRef}
                        toolbarPosition={toolbarPosition}
                        alignRight
                      >
                        <CellColorMenu
                          $theme={richEditorTheme}
                          aria-label="rich-editor-cell-color-palette"
                        >
                          <CellColorGrid>
                            {TABLE_CELL_COLORS.map((color) => (
                              <CellColorSwatch
                                key={color}
                                type="button"
                                $theme={richEditorTheme}
                                $color={color}
                                aria-label={`Set cell background color ${color}`}
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => applyCellBackground(color)}
                              />
                            ))}
                          </CellColorGrid>

                          <CellColorCustom $theme={richEditorTheme}>
                            <span>Custom</span>
                            <input
                              type="color"
                              aria-label="Custom cell background color"
                              value={customCellColor}
                              onChange={(event) => {
                                setCustomCellColor(event.target.value);
                                applyCellBackground(event.target.value);
                              }}
                            />
                          </CellColorCustom>

                          {customTableColors.length > 0 && (
                            <CellColorGrid aria-label="Custom colors used in this table">
                              {customTableColors.map((color) => (
                                <CellColorSwatch
                                  key={color}
                                  type="button"
                                  $theme={richEditorTheme}
                                  $color={color}
                                  aria-label={`Set cell background color ${color}`}
                                  onMouseDown={(event) =>
                                    event.preventDefault()
                                  }
                                  onClick={() => applyCellBackground(color)}
                                />
                              ))}
                            </CellColorGrid>
                          )}
                        </CellColorMenu>
                      </AnchoredMenu>
                    )}
                  </MenuAnchor>
                )}

                {allowCheckBoxes && (
                  <RichEditorToolbarButton
                    ariaLabel="rich-editor-toolbar-checkbox"
                    icon={{ image: RiCheckboxLine }}
                    onClick={() => handleCommand("checkbox")}
                  />
                )}

                {mode === "markdown-editor" && (
                  <RichEditorToolbarButton
                    ariaLabel="rich-editor-toolbar-code-block"
                    icon={{ image: RiCodeSSlashLine }}
                    onClick={() => handleCommand("codeBlock")}
                  />
                )}

                {allowHeading && (
                  <MenuAnchor ref={headingMenuRef}>
                    <RichEditorToolbarButton
                      ariaLabel="rich-editor-toolbar-heading-menu"
                      icon={{ image: RiHeading }}
                      isOpen={isOpen}
                      onClick={() => {
                        const sel = window.getSelection();
                        if (sel && sel.rangeCount > 0) {
                          savedSelection.current = sel
                            .getRangeAt(0)
                            .cloneRange();
                        }
                        setIsTableMenuOpen(false);
                        setIsOpen(!isOpen);
                      }}
                    />

                    {isOpen && (
                      <AnchoredMenu
                        ref={menuRef}
                        anchorRef={headingMenuRef}
                        toolbarPosition={toolbarPosition}
                      >
                        <TipMenu
                          setIsOpen={() => setIsOpen(false)}
                          subMenuList={TIP_MENU_RICH_EDITOR}
                        />
                      </AnchoredMenu>
                    )}
                  </MenuAnchor>
                )}
              </>
            )
          }
          rightSidePanel={toolbarRightPanel}
          toolbarPosition={toolbarPosition}
          theme={richEditorTheme}
        >
          {isSearchEnabled && isSearchOpen && (
            <SearchBar
              aria-label="rich-editor-search"
              $theme={richEditorTheme}
              $belowToolbar={mode !== "view-only" && toolbarPosition === "top"}
            >
              <SearchInput
                ref={searchInputRef}
                aria-label="rich-editor-search-input"
                placeholder={searchPlaceholder}
                value={searchQuery}
                $theme={richEditorTheme}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    stepSearch(e.shiftKey);
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    // only the bar closes, not a dialog around the editor
                    e.stopPropagation();
                    closeSearch();
                  } else if (
                    (e.ctrlKey || e.metaKey) &&
                    e.key.toLowerCase() === "f"
                  ) {
                    e.preventDefault();
                    closeSearch();
                  }
                }}
              />
              <SearchCount
                aria-label="rich-editor-search-count"
                $theme={richEditorTheme}
              >
                {searchIndex + 1} / {searchMatches.length}
              </SearchCount>
              <SearchClose
                type="button"
                aria-label="rich-editor-search-close"
                title="Close"
                $theme={richEditorTheme}
                onClick={closeSearch}
              >
                <RiCloseLine size={16} />
              </SearchClose>
            </SearchBar>
          )}
          <EditorArea
            ref={editorRef}
            role="textbox"
            $theme={richEditorTheme}
            aria-label="rich-editor-content"
            contentEditable
            $editorStyle={styles?.editorStyle}
            $searchHighlight={searchHighlight}
            $toolbarPosition={toolbarPosition}
            $mode={mode}
            $height={height}
            $autogrow={autogrow}
            onPaste={(e) => {
              if (mode === "view-only") return;

              e.preventDefault();

              const html = e.clipboardData.getData("text/html");
              const plain = e.clipboardData.getData("text/plain");

              const hasCodeColors = /color\s*:|background(-color)?\s*:/i.test(
                html
              );

              if (!html || hasCodeColors) {
                document.execCommand("insertText", false, plain);
              } else {
                document.execCommand("insertHTML", false, html);
              }

              if (editorRef.current) {
                applyDefaultTableStyles(editorRef.current);
              }

              handleEditorChange();
            }}
            onInput={() => {
              if (mode !== "view-only") {
                if (editorRef.current) {
                  syncCheckboxStates(editorRef.current);
                }

                const html =
                  editorRef.current?.innerHTML.replace(/\u00A0/g, "") || "";
                const cleanedHTML = cleanupHtml(html);

                const markdown = turndownService.turndown(cleanedHTML);
                const cleanedMarkdown = cleanSpacing(markdown);
                if (onChange) {
                  onChange(cleanedMarkdown);
                }

                CodeEditor.serializeAndEmit(
                  editorRef,
                  turndownService,
                  onChange
                );
              }
            }}
            onKeyDown={(event) => {
              setResizingImage(null);
              handleOnKeyDown(event);
            }}
            onClick={handleEditorClick}
          />
        </BaseRichEditor>

        {portals}

        {resizingImage && (
          <ImageResizer
            image={resizingImage}
            editor={editorRef.current}
            maxWidth={getImageMaxWidth()}
            theme={richEditorTheme}
            onResized={handleEditorChange}
          />
        )}

        {fileAttacher && (
          <Dialog
            title={attachFileDialogTitle}
            styles={{
              containerStyle: css`
                width: 560px;
              `,
            }}
            isOpen={isAttachDialogOpen}
            onVisibilityChange={(isOpen) => setIsAttachDialogOpen(!!isOpen)}
          >
            <FileDropBox
              {...fileAttacher}
              onFileDropped={handleFileDropped}
              onComplete={handleAttachComplete}
            />
          </Dialog>
        )}
      </>
    );
  }
) as RichEditorComponent;

interface BaseRichEditorProps {
  toolbarPosition?: RichEditorProps["toolbarPosition"];
  theme?: RichEditorThemeConfig;
  actions?: RichEditorAction[];
  leftSidePanel?: ReactNode;
  rightSidePanel?: ReactNode;
  styles?: BaseRichEditorStyles;
  children?: ReactNode;
  mode?: RichEditorProps["mode"];
  value?: string;
  id?: string;
  className?: string;
}

interface BaseRichEditorStyles {
  toolbarStyle?: CSSProp;
  actionStyle?: CSSProp;
  containerStyle?: CSSProp;
  leftSideStyle?: CSSProp;
  rightSideStyle?: CSSProp;
}

function BaseRichEditor({
  toolbarPosition,
  theme: richEditorTheme,
  actions,
  leftSidePanel,
  rightSidePanel,
  styles,
  children,
  mode,
  value,
  className,
  id,
}: BaseRichEditorProps) {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [toolbarHeight, setToolbarHeight] = useState(37);

  useLayoutEffect(() => {
    const toolbar = toolbarRef.current;

    if (!toolbar) {
      return;
    }

    const updateToolbarHeight = () => {
      setToolbarHeight(toolbar.getBoundingClientRect().height);
    };

    updateToolbarHeight();

    const observer = new ResizeObserver(updateToolbarHeight);
    observer.observe(toolbar);

    return () => observer.disconnect();
  }, []);

  return (
    <Wrapper
      id={id}
      $theme={richEditorTheme}
      className={className}
      aria-label="rich-editor-wrapper"
      $containerStyle={styles?.containerStyle}
      $mode={mode}
      style={
        {
          "--rich-editor-toolbar-height": `${toolbarHeight}px`,
        } as React.CSSProperties
      }
    >
      {(leftSidePanel || rightSidePanel) && (
        <ToolbarWrapper
          ref={toolbarRef}
          aria-label="toolbar-content"
          $toolbarPosition={toolbarPosition}
          $mode={mode}
        >
          <Toolbar
            $mode={mode}
            $theme={richEditorTheme}
            $toolbarPosition={toolbarPosition}
            $style={styles?.toolbarStyle}
          >
            <ToolbarLeftPanel $style={styles?.leftSideStyle}>
              {leftSidePanel}

              {actions &&
                actions?.map((action, index) => (
                  <RichEditorToolbarButton
                    key={index}
                    {...action}
                    content={value}
                    styles={{
                      self: css`
                        ${styles?.actionStyle}

                        ${action?.styles?.self}
                      `,
                    }}
                  />
                ))}
            </ToolbarLeftPanel>
            {rightSidePanel && (
              <ToolbarRightPanel $style={styles?.rightSideStyle}>
                {rightSidePanel}
              </ToolbarRightPanel>
            )}
          </Toolbar>
        </ToolbarWrapper>
      )}

      {children}
    </Wrapper>
  );
}

function RichEditorToolbarButton({
  icon,
  onClick,
  children,
  styles,
  isOpen,
  isActive,
  ariaLabel,
  content,
}: RichEditorToolbarButtonProps & { content?: string }) {
  const { currentTheme } = useTheme();
  const richEditorTheme = currentTheme?.richEditor;

  return (
    <ToolbarButton
      $theme={richEditorTheme}
      $style={styles?.self}
      type="button"
      $isOpen={isOpen}
      onMouseDown={(e) => e.preventDefault()}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick?.({ content });
      }}
      $isActive={isActive}
      aria-label={ariaLabel ?? "rich-editor-toolbar-button"}
      aria-pressed={isActive}
    >
      {icon && <Figure {...icon} />}
      {children}
    </ToolbarButton>
  );
}

const SearchBar = styled.div<{
  $theme: RichEditorThemeConfig;
  $belowToolbar: boolean;
}>`
  position: absolute;
  z-index: 3;
  right: 8px;
  top: ${({ $belowToolbar }) =>
    $belowToolbar
      ? "calc(var(--rich-editor-toolbar-height, 37px) + 8px)"
      : "8px"};
  width: min(450px, 40%);
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  border: 1px solid ${({ $theme }) => $theme.borderColor};
  border-radius: 4px;
  background: ${({ $theme }) =>
    $theme.toolbarBackground ?? $theme.backgroundColor};
  box-shadow: 0 2px 6px -3px #5b5b5b;
`;

const SearchInput = styled.input<{ $theme: RichEditorThemeConfig }>`
  flex: 1;
  min-width: 0;
  padding: 2px 4px;
  font-size: 14px;
  color: ${({ $theme }) => $theme.textColor};
  background: transparent;
  border: none;
  outline: none;
`;

const SearchCount = styled.span<{ $theme: RichEditorThemeConfig }>`
  flex-shrink: 0;
  font-size: 12px;
  color: ${({ $theme }) => $theme.mutedTextColor ?? $theme.textColor};
`;

const SearchClose = styled.button<{ $theme: RichEditorThemeConfig }>`
  display: flex;
  flex-shrink: 0;
  padding: 2px;
  color: ${({ $theme }) => $theme.mutedTextColor ?? $theme.textColor};
  background: transparent;
  border: none;
  border-radius: 4px;
  cursor: pointer;

  &:hover {
    background: ${({ $theme }) => $theme.toolbarButtonHover};
  }
`;

const Wrapper = styled.div<{
  $containerStyle?: CSSProp;
  $mode?: RichEditorMode;
  $theme: RichEditorThemeConfig;
}>`
  *,
  ::before,
  ::after {
    box-sizing: border-box;
  }

  ${({ $mode, $theme }) =>
    $mode !== "page-editor" &&
    css`
      border: 1px solid ${$theme.borderColor};
      box-shadow: 0 1px 4px -3px #5b5b5b;
      border-radius: 4px;
      overflow: hidden;
    `};

  width: 100%;

  position: relative;

  ${({ $containerStyle }) => $containerStyle}
`;

const ToolbarWrapper = styled.div<{
  $toolbarPosition?: RichEditorToolbarPosition;
  $mode?: RichEditorMode;
}>`
  position: ${({ $mode }) => ($mode === "page-editor" ? "fixed" : "absolute")};
  width: 100%;

  ${({ $toolbarPosition }) =>
    $toolbarPosition === "top"
      ? css`
          top: 0;
        `
      : css`
          bottom: 0;
        `}
`;

const Toolbar = styled.div<{
  $toolbarPosition?: RichEditorToolbarPosition;
  $theme: RichEditorThemeConfig;
  $style: CSSProp;
  $mode: RichEditorMode;
}>`
  display: flex;
  flex-direction: row;
  width: 100%;
  position: relative;
  justify-content: space-between;
  align-items: center;
  background-color: ${({ $theme }) => $theme.toolbarBackground};
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);

  ${({ $toolbarPosition, $theme, $mode }) =>
    $toolbarPosition === "top"
      ? css`
          ${$mode !== "page-editor" &&
          css`
            border-top-right-radius: 4px;
            border-top-left-radius: 4px;
          `}
          border-bottom: 1px solid ${$theme.borderColor};
        `
      : css`
          ${$mode !== "page-editor" &&
          css`
            border-bottom-right-radius: 4px;
            border-bottom-left-radius: 4px;
          `}
          border-top: 1px solid ${$theme.borderColor};
        `}

  ${({ $style }) => $style}
`;

const ToolbarLeftPanel = styled.div<{ $style?: CSSProp }>`
  display: flex;
  flex-direction: row;
  position: relative;
  justify-content: flex-start;
  align-items: center;
  gap: 4px;
  flex: 1;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  > * {
    flex-shrink: 0;
  }

  ${({ $style }) => $style}
`;

const ToolbarRightPanel = styled.div<{ $style?: CSSProp }>`
  display: flex;
  flex-shrink: 0;
  flex-direction: row;
  align-items: center;
  gap: 8px;

  ${({ $style }) => $style}
`;

const MenuAnchor = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

const IMAGE_HANDLE_CORNERS = [
  { corner: "top-left", direction: -1 },
  { corner: "top-right", direction: 1 },
  { corner: "bottom-left", direction: -1 },
  { corner: "bottom-right", direction: 1 },
] as const;

const MIN_IMAGE_WIDTH = 24;

interface ImageResizerProps {
  image: HTMLImageElement;
  editor: HTMLElement;
  maxWidth: number;
  theme: RichEditorThemeConfig;
  onResized: () => void;
}

// Draws corner handles over the image, outside the editable content so they never save.
function ImageResizer(props: ImageResizerProps) {
  const { image, editor, maxWidth, theme, onResized } = props;
  const [frame, setFrame] = useState(() => image.getBoundingClientRect());
  const [bounds, setBounds] = useState(() => editor.getBoundingClientRect());

  useLayoutEffect(() => {
    const track = () => {
      setFrame(image.getBoundingClientRect());
      setBounds(editor.getBoundingClientRect());
    };

    track();
    window.addEventListener("scroll", track, true);
    window.addEventListener("resize", track);

    return () => {
      window.removeEventListener("scroll", track, true);
      window.removeEventListener("resize", track);
    };
  }, [image, editor]);

  // Resizes from the horizontal drag only, since the proportions stay locked.
  const startResize = (event: React.PointerEvent, direction: number) => {
    event.preventDefault();

    const startX = event.clientX;
    const start = image.getBoundingClientRect();
    const ratio = start.height / start.width;

    const resize = (moveEvent: PointerEvent) => {
      const delta = (moveEvent.clientX - startX) * direction;
      const clampedWidth = Math.min(
        Math.max(start.width + delta, MIN_IMAGE_WIDTH),
        maxWidth
      );
      const width = Math.round(clampedWidth);

      setImageSize(image, width, Math.round(width * ratio));
      setFrame(image.getBoundingClientRect());
    };

    const finish = () => {
      window.removeEventListener("pointermove", resize);
      window.removeEventListener("pointerup", finish);
      onResized();
    };

    window.addEventListener("pointermove", resize);
    window.addEventListener("pointerup", finish);
  };

  const top = frame.top - bounds.top;
  const left = frame.left - bounds.left;

  // Clips the overlay to the editor, so parts of a scrolled image never spill outside.
  return createPortal(
    <ImageResizerClip
      style={{
        top: bounds.top,
        left: bounds.left,
        width: bounds.width,
        height: bounds.height,
      }}
    >
      <ImageOutline
        $theme={theme}
        style={{
          top,
          left,
          width: frame.width,
          height: frame.height,
        }}
      />
      {IMAGE_HANDLE_CORNERS.map(({ corner, direction }) => {
        const handleTop = corner.startsWith("top") ? top : top + frame.height;
        const handleLeft = corner.endsWith("left") ? left : left + frame.width;

        return (
          <ImageHandle
            key={corner}
            data-image-handle
            aria-label={`rich-editor-image-handle-${corner}`}
            $theme={theme}
            $corner={corner}
            style={{ top: handleTop, left: handleLeft }}
            onPointerDown={(event) => startResize(event, direction)}
          />
        );
      })}
    </ImageResizerClip>,
    document.body
  );
}

// Writes the size as width and height attributes, so even a Markdown image saves as <img>.
const setImageSize = (
  image: HTMLImageElement,
  width: number,
  height: number
) => {
  image.removeAttribute(MARKDOWN_IMAGE_FLAG);
  image.style.removeProperty("width");
  image.style.removeProperty("height");
  if (!image.getAttribute("style")) image.removeAttribute("style");

  image.setAttribute("width", String(width));
  image.setAttribute("height", String(height));
};

const ImageResizerClip = styled.div`
  position: fixed;
  overflow: hidden;
  pointer-events: none;
  z-index: 40;
`;

const ImageOutline = styled.div<{ $theme: RichEditorThemeConfig }>`
  position: absolute;
  pointer-events: none;
  outline: 1px solid ${({ $theme }) => $theme.textColor};
`;

const ImageHandle = styled.div<{
  $theme: RichEditorThemeConfig;
  $corner: (typeof IMAGE_HANDLE_CORNERS)[number]["corner"];
}>`
  position: absolute;
  width: 10px;
  height: 10px;
  transform: translate(-50%, -50%);
  pointer-events: auto;
  border: 1px solid ${({ $theme }) => $theme.textColor};
  background-color: ${({ $theme }) => $theme.backgroundColor};
  cursor: ${({ $corner }) =>
    $corner === "top-left" || $corner === "bottom-right"
      ? "nwse-resize"
      : "nesw-resize"};
  touch-action: none;
`;

interface MenuPlacement {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}

interface AnchoredMenuProps {
  anchorRef: React.RefObject<HTMLElement | null>;
  toolbarPosition: RichEditorToolbarPosition;
  alignRight?: boolean;
  children: ReactNode;
}

// Pins a menu to its button with fixed positioning so the scrolling toolbar can't clip it.
const AnchoredMenu = forwardRef<HTMLDivElement, AnchoredMenuProps>(
  (props, ref) => {
    const { anchorRef, toolbarPosition, alignRight, children } = props;
    const [placement, setPlacement] = useState<MenuPlacement>({});

    useLayoutEffect(() => {
      const place = () => {
        const anchor = anchorRef.current;
        if (!anchor) return;

        const rect = anchor.getBoundingClientRect();
        const viewport = document.documentElement;
        const vertical =
          toolbarPosition === "top"
            ? { top: rect.bottom }
            : { bottom: viewport.clientHeight - rect.top };
        const horizontal = alignRight
          ? { right: viewport.clientWidth - rect.right }
          : { left: rect.left };

        setPlacement({ ...vertical, ...horizontal });
      };

      place();
      window.addEventListener("scroll", place, true);
      window.addEventListener("resize", place);

      return () => {
        window.removeEventListener("scroll", place, true);
        window.removeEventListener("resize", place);
      };
    }, [anchorRef, toolbarPosition, alignRight]);

    return (
      <MenuWrapper
        ref={ref}
        $toolbarPosition={toolbarPosition}
        style={placement}
      >
        {children}
      </MenuWrapper>
    );
  }
);

const MenuWrapper = styled.div<{
  $toolbarPosition?: RichEditorToolbarPosition;
}>`
  position: fixed;
  transform: translateY(
    ${({ $toolbarPosition }) => ($toolbarPosition === "top" ? "4px" : "-4px")}
  );
  min-width: max-content;
  z-index: 40;
`;

const TableGridMenu = styled.div<{ $theme: RichEditorThemeConfig }>`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  border: 1px solid ${({ $theme }) => $theme.borderColor || "#d4d4d8"};
  border-radius: 6px;
  background-color: ${({ $theme }) => $theme.backgroundColor || "#ffffff"};
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
`;

const TableGrid = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
`;

const TableGridRow = styled.div`
  display: flex;
  gap: 3px;
`;

const TableGridCell = styled.button<{
  $active: boolean;
  $theme: RichEditorThemeConfig;
}>`
  flex: 0 0 ${TABLE_GRID_CELL_SIZE}px;
  width: ${TABLE_GRID_CELL_SIZE}px;
  height: ${TABLE_GRID_CELL_SIZE}px;
  min-width: ${TABLE_GRID_CELL_SIZE}px;
  min-height: ${TABLE_GRID_CELL_SIZE}px;
  padding: 0;
  border: 1px solid ${({ $theme }) => $theme.borderColor || "#d4d4d8"};
  border-radius: 2px;
  background-color: ${({ $active, $theme }) =>
    $active ? $theme.toolbarButtonActive || "#dbeafe" : "transparent"};
  cursor: pointer;

  &:hover {
    background-color: ${({ $theme }) => $theme.toolbarButtonHover || "#eff6ff"};
  }
`;

const TableGridLabel = styled.span<{ $theme: RichEditorThemeConfig }>`
  font-size: 12px;
  color: ${({ $theme }) =>
    $theme.mutedTextColor || $theme.textColor || "#71717a"};
  white-space: nowrap;
`;

const CellColorMenu = styled.div<{ $theme: RichEditorThemeConfig }>`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px;
  border: 1px solid ${({ $theme }) => $theme.borderColor || "#d4d4d8"};
  border-radius: 6px;
  background-color: ${({ $theme }) => $theme.backgroundColor || "#ffffff"};
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
`;

const CellColorGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(10, 18px);
  gap: 6px;
`;

const CellColorSwatch = styled.button<{
  $color: string;
  $theme: RichEditorThemeConfig;
}>`
  flex: 0 0 18px;
  width: 18px;
  height: 18px;
  min-width: 18px;
  min-height: 18px;
  padding: 0;
  border: 1px solid ${({ $theme }) => $theme.borderColor || "#d4d4d8"};
  border-radius: 50%;
  background-color: ${({ $color }) => $color};
  cursor: pointer;

  &:hover {
    transform: scale(1.12);
  }

  &:focus-visible {
    outline: 2px solid
      ${({ $theme }) => $theme.toolbarButtonFocused || "#93c5fd"};
    outline-offset: 1px;
  }
`;

const CellColorCustom = styled.div<{ $theme: RichEditorThemeConfig }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  color: ${({ $theme }) =>
    $theme.mutedTextColor || $theme.textColor || "#71717a"};

  input[type="color"] {
    appearance: none;
    -webkit-appearance: none;
    flex: 0 0 18px;
    width: 18px;
    height: 18px;
    min-width: 18px;
    min-height: 18px !important;
    padding: 0;
    border: 1px solid ${({ $theme }) => $theme.borderColor || "#d4d4d8"};
    border-radius: 50%;
    background: transparent;
    cursor: pointer;

    &::-webkit-color-swatch-wrapper {
      padding: 0;
    }

    &::-webkit-color-swatch {
      border: 0;
      border-radius: 50%;
    }

    &::-moz-color-swatch {
      border: 0;
      border-radius: 50%;
    }
  }
`;

const EditorArea = styled.div<{
  $toolbarPosition?: RichEditorToolbarPosition;
  $editorStyle?: CSSProp;
  $mode?: RichEditorMode;
  $autogrow?: boolean;
  $height?: number;
  $theme: RichEditorThemeConfig;
  $searchHighlight: string;
}>`
  /* find matches, then the current one over them */
  &::highlight(${({ $searchHighlight }) => $searchHighlight}),
  & ::highlight(${({ $searchHighlight }) => $searchHighlight}) {
    background-color: rgba(250, 204, 21, 0.4);
  }
  &::highlight(${({ $searchHighlight }) => $searchHighlight}-current),
  & ::highlight(${({ $searchHighlight }) => $searchHighlight}-current) {
    background-color: rgba(249, 115, 22, 0.6);
  }

  *,
  ::before,
  ::after {
    box-sizing: border-box;
  }
  padding: 8px;
  outline: none;
  background-color: ${({ $theme }) => $theme.backgroundColor};

  ${({ $mode, $autogrow, $height }) =>
    $mode === "page-editor"
      ? css`
          min-height: 100dvh;
          max-height: 100dvh;
          overflow: auto;
        `
      : $autogrow
        ? css`
            min-height: ${`${$height}px`};
            overflow: hidden;
          `
        : css`
            min-height: ${`${$height}px`};
            max-height: ${`${$height}px`};
            overflow-y: auto;
          `}

  ${({ $toolbarPosition, $mode }) =>
    $mode === "page-editor"
      ? $toolbarPosition === "top"
        ? css`
            padding-top: 45px;
          `
        : css`
            padding-bottom: 45px;
          `
      : $mode !== "view-only"
        ? $toolbarPosition === "top"
          ? css`
              margin-top: var(--rich-editor-toolbar-height, 37px);
            `
          : css`
              margin-bottom: var(--rich-editor-toolbar-height, 37px);
            `
        : ""};

  pre[data-cm-hydrated]:not([data-cm-block-id]),
  pre[data-cm-hydrated]:not([data-cm-block-id]) code {
    padding-bottom: 0.5rem;
  }

  /* adjacent code blocks would otherwise touch */
  [data-cm-block-id] + [data-cm-block-id] {
    margin-top: 6px;
  }

  ${({ $mode }) =>
    $mode === "view-only" &&
    css`
      padding: 12px;
      user-select: text;
      caret-color: transparent;
      outline: none;
    `};

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background-color: ${({ $theme }) => $theme?.scrollThumb || "#3f3f46"};
    border-radius: 999px;
  }

  ol {
    list-style-type: decimal !important;
    list-style-position: outside !important;
    padding-left: 2.6rem !important;
    margin: 0 !important;
  }

  ul:not(#combo-list) {
    list-style-type: disc !important;
    list-style-position: outside !important;
    padding-left: 2.6rem !important;
    margin: 0 !important;
  }

  li:not(#combo-list li) {
    display: list-item !important;
    padding: 0 !important;
  }

  li p {
    padding: 0.25rem 0;
  }

  h1 {
    font-size: 2em;
    margin: 0.25em 0;
  }

  h2 {
    font-size: 1.65em;
    margin: 0.3em 0;
  }

  h3:not(#combo-list h3) {
    font-size: 1.3em;
    margin: 0.4em 0;
  }

  p:not(li p) {
    min-height: 24px;
    padding-bottom: 0.5rem;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin: 0.5rem 0;
    table-layout: fixed;
  }

  th,
  td {
    min-width: 2rem;
    padding: 6px 8px;
    border: 1px solid #d1d5db;
    vertical-align: top;
    text-align: left;
  }

  th {
    font-weight: 600;
    background-color: #e2e2e2;
  }

  th:focus,
  td:focus {
    outline: 2px solid
      ${({ $theme }) => $theme.toolbarButtonFocused || "#93c5fd"};
    outline-offset: -2px;
  }

  ${({ $editorStyle }) => $editorStyle};
`;

const ToolbarButton = styled.button<{
  $style?: CSSProp;
  $isOpen?: boolean;
  $isActive?: boolean;
  $theme: RichEditorThemeConfig;
}>`
  padding: 4px 8px;
  margin: 6px 0;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  background: transparent;
  border-color: transparent;
  border-radius: 2px;
  max-height: 28px;
  background-color: ${({ $theme }) => $theme.toolbarBackground};
  color: ${({ $theme }) => $theme.textColor};

  &:hover {
    ${({ $isOpen, $theme }) =>
      !$isOpen &&
      css`
        background-color: ${$theme.toolbarButtonHover};
      `}
  }

  ${({ $isOpen, $theme }) =>
    $isOpen &&
    css`
      background-color: ${$theme.toolbarButtonHover};
      box-shadow:
        inset 0 0.5px 4px rgba(0, 0, 0, 0.2),
        inset 0 -0.5px 0.5px ${$theme.toolbarButtonHover};
    `}

  ${({ $isActive, $theme }) =>
    $isActive &&
    css`
      background-color: ${$theme.toolbarButtonActive};

      box-shadow:
        inset 0 0.5px 4px rgba(0, 0, 0, 0.2),
        inset 0 -0.5px 0.5px ${$theme.toolbarButtonActive};
    `}

  &:active {
    background-color: ${({ $theme }) => $theme.toolbarButtonActive};
    box-shadow:
      inset 0 0.5px 4px rgba(0, 0, 0, 0.2),
      inset 0 -0.5px 0.5px ${({ $theme }) => $theme.toolbarButtonActive};
  }
  &:focus-visible {
    outline: none;
    box-shadow: inset 0 0 0 2px ${({ $theme }) => $theme.toolbarButtonFocused};
    transition: box-shadow 0.2s ease;
  }
  ${({ $style }) => $style}
`;

const TEXT_BLOCKS = "p, h1, h2, h3, h4, h5, h6, li";

/** A find match: a text range, or a span of a code block's text placed by its block */
interface SearchMatch {
  // the match itself for text, the code block's start for code, to sort them in page order
  anchor: Range;
  code?: CodeSearchMatch & { view: EditorView };
}

/** Returns all the text find looks through: the editor's outside code blocks, then each block's whole code */
function searchableText(root: HTMLElement): string {
  const parts: string[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      node.parentElement?.closest("[data-cm-block-id]")
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT,
  });
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    parts.push((node as Text).data);
  }
  root.querySelectorAll("[data-cm-block-id]").forEach((block) => {
    parts.push(CodeEditor.viewOf(block)?.state.doc.toString() ?? "");
  });
  return parts.join("\u0000");
}

/** Finds the query, ignoring case, in the editor's text and its code blocks, in page order */
function findSearchMatches(root: HTMLElement, query: string): SearchMatch[] {
  const matches: SearchMatch[] = findTextMatches(root, query).map((range) => ({
    anchor: range,
  }));
  root.querySelectorAll("[data-cm-block-id]").forEach((block) => {
    const view = CodeEditor.viewOf(block);
    if (!view) return;
    const anchor = document.createRange();
    anchor.setStartBefore(block);
    anchor.collapse(true);
    for (const match of CodeEditor.findSearchMatches(view, query)) {
      matches.push({ anchor, code: { ...match, view } });
    }
  });
  return matches.sort(
    (a, b) =>
      a.anchor.compareBoundaryPoints(Range.START_TO_START, b.anchor) ||
      (a.code?.from ?? 0) - (b.code?.from ?? 0)
  );
}
const SEARCH_BLOCKS = `${TEXT_BLOCKS}, td, th, blockquote`;

/**
 * Finds the query, ignoring case, in the editor's text outside code blocks.
 * A match stays within one block, but may span formatting, eg. "Hel" + bold "lo".
 */
function findTextMatches(root: HTMLElement, query: string): Range[] {
  if (!query) return [];
  const needle = query.toLowerCase();

  const textsByBlock = new Map<Element, Text[]>();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      node.parentElement?.closest("[data-cm-block-id]")
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT,
  });
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const block = node.parentElement?.closest(SEARCH_BLOCKS) ?? root;
    const texts = textsByBlock.get(block) ?? [];
    texts.push(node as Text);
    textsByBlock.set(block, texts);
  }

  const matches: Range[] = [];
  for (const texts of textsByBlock.values()) {
    const haystack = texts
      .map((text) => text.data)
      .join("")
      .toLowerCase();
    // where each text node starts in the block's joined text
    const starts: number[] = [];
    texts.reduce((at, text) => (starts.push(at), at + text.data.length), 0);
    const pointAt = (offset: number, isEnd: boolean): [Text, number] => {
      let i = starts.length - 1;
      while (i > 0 && (isEnd ? starts[i] >= offset : starts[i] > offset)) i--;
      return [texts[i], offset - starts[i]];
    };

    for (
      let at = haystack.indexOf(needle);
      at !== -1;
      at = haystack.indexOf(needle, at + needle.length)
    ) {
      const range = document.createRange();
      range.setStart(...pointAt(at, false));
      range.setEnd(...pointAt(at + needle.length, true));
      matches.push(range);
    }
  }

  return matches.sort((a, b) =>
    a.compareBoundaryPoints(Range.START_TO_START, b)
  );
}

/**
 * Deletes a selection that starts at the very start of a block and ends in a
 * later one, so the block it ends in keeps its own type instead of taking the
 * first block's, as the browser's own delete would. False when that doesn't apply.
 */
function deleteFromBlockStart(range: Range, root: HTMLElement): boolean {
  if (range.collapsed) return false;
  const blockOf = (node: Node) =>
    (node instanceof Element ? node : node.parentElement)?.closest(TEXT_BLOCKS);
  const startBlock = blockOf(range.startContainer);
  const endBlock = blockOf(range.endContainer);
  if (
    !startBlock ||
    !endBlock ||
    !root.contains(startBlock) ||
    !root.contains(endBlock) ||
    startBlock.contains(endBlock) ||
    endBlock.contains(startBlock)
  ) {
    return false;
  }

  // only a selection taking the first block whole
  const before = document.createRange();
  before.setStart(startBlock, 0);
  before.setEnd(range.startContainer, range.startOffset);
  if (before.toString() !== "") return false;

  range.deleteContents();
  const list = startBlock.parentElement;
  startBlock.remove();
  // a list left without items goes with its last one
  if (list?.matches("ul, ol") && list !== root && !list.children.length) {
    list.remove();
  }
  // an emptied block keeps its height until typed in
  if (!endBlock.textContent && !endBlock.querySelector("br, img")) {
    endBlock.appendChild(document.createElement("br"));
  }

  const caret = document.createRange();
  caret.setStart(endBlock, 0);
  caret.collapse(true);
  const selection = window.getSelection();
  selection?.removeAllRanges();
  selection?.addRange(caret);
  return true;
}

function createCheckboxWrapper(
  isChecked: boolean,
  turndownService: TurndownService,
  editorRef: React.RefObject<HTMLDivElement>,
  onChange?: (value: string) => void,
  isViewOnly?: boolean
) {
  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = isChecked;
  input.className = "coneto-checkbox-wrapper";
  input.contentEditable = "false";
  input.style.cursor = isViewOnly ? "default" : "pointer";
  input.dataset.checked = String(isChecked);

  if (isViewOnly) {
    input.style.pointerEvents = "none";
  } else {
    input.addEventListener("change", () => {
      input.dataset.checked = String(input.checked);

      const html = editorRef.current?.innerHTML.replace(/\u00A0/g, "") || "";
      const markdown = turndownService.turndown(html);
      const cleanedMarkdown = cleanSpacing(markdown);

      if (onChange) {
        onChange(cleanedMarkdown);
      }
    });
  }

  return input;
}

// Cleans up spacing in markdown text by:
// - Replacing non-breaking spaces (&nbsp;) with normal spaces
// - Preserving spacing for list markers (*, [ ], numbers.)
// - Collapsing multiple spaces into a single space elsewhere
const addHtmlTableRule = (service: TurndownService) => {
  service.addRule("htmlTable", {
    filter: "table",
    replacement: (_content, node) =>
      `\n\n${(node as HTMLElement).outerHTML}\n\n`,
  });
};

const MARKDOWN_IMAGE_FLAG = "data-markdown-image";

export interface EmbedFileOptions {
  maxBytes?: number;
}

const DEFAULT_EMBED_MAX_BYTES = 1024 * 1024;

const BYTE_UNITS = ["B", "KB", "MB", "GB"];

const formatByteSize = (bytes: number): string => {
  const exponent = Math.floor(Math.log(Math.max(bytes, 1)) / Math.log(1024));
  const unitIndex = Math.min(exponent, BYTE_UNITS.length - 1);
  const size = Number((bytes / 1024 ** unitIndex).toFixed(1));

  return `${size} ${BYTE_UNITS[unitIndex]}`;
};

// Reads a file as a data URL for embedding, rejecting files over the size cap.
const embedFile = (
  file: File,
  options: EmbedFileOptions = {}
): Promise<string> => {
  const { maxBytes = DEFAULT_EMBED_MAX_BYTES } = options;

  if (file.size > maxBytes) {
    const limit = formatByteSize(maxBytes);

    return Promise.reject(new Error(`${file.name} is larger than ${limit}`));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
};

const TextAlignment = {
  Left: "left",
  Center: "center",
  Right: "right",
  Justify: "justify",
} as const;

type TextAlignment = (typeof TextAlignment)[keyof typeof TextAlignment];

interface AlignmentOption {
  alignment: TextAlignment;
  command: "justifyLeft" | "justifyCenter" | "justifyRight" | "justifyFull";
  icon: typeof RiAlignLeft;
}

const ALIGNMENT_OPTIONS: AlignmentOption[] = [
  {
    alignment: TextAlignment.Left,
    command: "justifyLeft",
    icon: RiAlignLeft,
  },
  {
    alignment: TextAlignment.Center,
    command: "justifyCenter",
    icon: RiAlignCenter,
  },
  {
    alignment: TextAlignment.Right,
    command: "justifyRight",
    icon: RiAlignRight,
  },
  {
    alignment: TextAlignment.Justify,
    command: "justifyFull",
    icon: RiAlignJustify,
  },
];

const ALIGNABLE_BLOCK_SELECTOR = "p, h1, h2, h3, h4, h5, h6, li";

// Maps a CSS text-align value to the toolbar alignment, treating start and end as LTR.
const toTextAlignment = (value: string): TextAlignment => {
  if (value === "center") return TextAlignment.Center;
  if (value === "right" || value === "end") return TextAlignment.Right;
  if (value === "justify") return TextAlignment.Justify;

  return TextAlignment.Left;
};

// Reads the alignment from inline style, or from the align attribute some browsers write.
const getBlockAlignment = (block: HTMLElement): TextAlignment => {
  const value = block.style.textAlign || block.getAttribute("align") || "";

  return toTextAlignment(value);
};

const isAlignedBlock = (node: Node): boolean => {
  return (
    node instanceof HTMLElement &&
    getBlockAlignment(node) !== TextAlignment.Left
  );
};

// Maps browser formatting tags to the ones the Markdown path renders.
const MARKDOWN_EQUIVALENT_TAGS: Record<string, string> = {
  b: "strong",
  i: "em",
  "s, strike": "del",
};

const renameElement = (element: Element, tagName: string) => {
  const renamed = document.createElement(tagName);

  renamed.replaceChildren(...Array.from(element.childNodes));
  element.replaceWith(renamed);
};

// Rewrites every block alignment as a lone inline text-align so saved HTML stays uniform.
const toAlignedHtml = (root: HTMLElement): string => {
  const clone = root.cloneNode(true) as HTMLElement;
  const blocks = [clone, ...clone.querySelectorAll<HTMLElement>("*")];

  blocks.filter(isAlignedBlock).forEach((block) => {
    const alignment = getBlockAlignment(block);

    block.removeAttribute("align");
    block.removeAttribute("style");
    block.style.textAlign = alignment;
  });

  Object.entries(MARKDOWN_EQUIVALENT_TAGS).forEach(([selector, tagName]) => {
    clone.querySelectorAll(selector).forEach((element) => {
      renameElement(element, tagName);
    });
  });

  return clone.outerHTML;
};

// Saves aligned blocks as raw HTML like tables, since Markdown cannot express alignment.
const addAlignedBlockRules = (service: TurndownService) => {
  service.addRule("alignedBlock", {
    filter: (node) => {
      const isTopLevel = !node.closest("li, td, th");

      return (
        node.matches("p, h1, h2, h3, h4, h5, h6") &&
        isTopLevel &&
        isAlignedBlock(node)
      );
    },
    replacement: (_content, node) =>
      `\n\n${toAlignedHtml(node as HTMLElement)}\n\n`,
  });

  service.addRule("alignedList", {
    filter: (node) => {
      const isTopLevel = !node.parentElement?.closest("ul, ol");
      const items = Array.from((node as HTMLElement).querySelectorAll("li"));

      return node.matches("ul, ol") && isTopLevel && items.some(isAlignedBlock);
    },
    replacement: (_content, node) =>
      `\n\n${toAlignedHtml(node as HTMLElement)}\n\n`,
  });
};

const clearBlockAlignments = (root: HTMLElement) => {
  root
    .querySelectorAll<HTMLElement>(ALIGNABLE_BLOCK_SELECTOR)
    .forEach((block) => {
      block.removeAttribute("align");
      block.style.removeProperty("text-align");
      if (!block.getAttribute("style")) block.removeAttribute("style");
    });
};

const TEXT_BLOCK_SELECTOR = "p, li, h1, h2, h3, h4, h5, h6, td, th";

// Unwraps the paragraph marked puts around inline Markdown, so it joins the caret's block.
const unwrapLoneParagraph = (root: HTMLElement) => {
  const [paragraph] = Array.from(root.children);
  const isLoneParagraph =
    root.children.length === 1 &&
    paragraph.tagName === "P" &&
    root.textContent?.trim() === paragraph.textContent?.trim();

  if (isLoneParagraph)
    root.replaceChildren(...Array.from(paragraph.childNodes));
};

// Finds the paragraph holding the caret inside the editor, if any.
const findCaretParagraph = (
  range: Range,
  editor: HTMLElement
): HTMLElement | null => {
  const caret = range.startContainer;
  const caretElement = caret instanceof Element ? caret : caret.parentElement;
  const paragraph = caretElement?.closest<HTMLElement>("p");

  return paragraph && editor.contains(paragraph) ? paragraph : null;
};

const BLOCK_STYLING_ATTRIBUTES = ["style", "align"] as const;

// Copies the block's inline styling, such as its alignment, so the next line continues it.
const copyBlockStyling = (from: HTMLElement, to: HTMLElement) => {
  for (const attribute of BLOCK_STYLING_ATTRIBUTES) {
    const value = from.getAttribute(attribute);
    if (value !== null) to.setAttribute(attribute, value);
  }
};

// Moves everything after the caret into a new paragraph, and returns it.
const splitBlockAtCaret = (block: HTMLElement, range: Range): HTMLElement => {
  const afterRange = document.createRange();
  afterRange.setStart(range.startContainer, range.startOffset);
  afterRange.setEnd(block, block.childNodes.length);

  const remainder = document.createElement("div");
  remainder.appendChild(afterRange.extractContents());

  const newBlock = document.createElement("p");
  newBlock.innerHTML = hasBlockContent(remainder)
    ? remainder.innerHTML
    : "<br>";
  copyBlockStyling(block, newBlock);

  if (!hasBlockContent(block)) block.innerHTML = "<br>";
  block.insertAdjacentElement("afterend", newBlock);

  return newBlock;
};

const placeCaretAt = (node: Node, offset: number) => {
  const selection = window.getSelection();
  const range = document.createRange();

  range.setStart(node, offset);
  range.collapse(true);
  selection?.removeAllRanges();
  selection?.addRange(range);
};

// Moves the caret to a fresh line, unless nothing precedes it on its current line.
const startLineAtCaret = (editor: HTMLElement) => {
  const range = window.getSelection()?.getRangeAt(0);
  const paragraph = range && findCaretParagraph(range, editor);
  if (!paragraph) return;

  const beforeRange = document.createRange();
  beforeRange.setStart(paragraph, 0);
  beforeRange.setEnd(range.startContainer, range.startOffset);

  const before = document.createElement("div");
  before.appendChild(beforeRange.cloneContents());
  if (!hasBlockContent(before)) return;

  const newBlock = splitBlockAtCaret(paragraph, range);
  if (!hasBlockContent(newBlock)) newBlock.replaceChildren();

  placeCaretAt(newBlock, 0);
};

// Breaks the line at the caret and moves the caret to the start of the new line.
const breakLineAtCaret = (editor: HTMLElement) => {
  const range = window.getSelection()?.getRangeAt(0);
  const paragraph = range && findCaretParagraph(range, editor);
  if (!paragraph) return;

  placeCaretAt(splitBlockAtCaret(paragraph, range), 0);
};

// Counts images, checkboxes and tokens as content, since they carry no text of their own.
const hasBlockContent = (block: HTMLElement): boolean => {
  const hasText = !!block.textContent?.trim();

  return hasText || !!block.querySelector("img, input, [data-token-start]");
};

const unwrapElements = (root: HTMLElement, selector: string) => {
  root.querySelectorAll(selector).forEach((element) => {
    element.replaceWith(...Array.from(element.childNodes));
  });
};

const setDefaultStyle = (
  element: HTMLElement,
  property: string,
  value: string
): boolean => {
  if (element.style.getPropertyValue(property).trim() === "") {
    element.style.setProperty(property, value);
    return true;
  }

  return false;
};

// Tables carry their presentation inline so Webder renders the same table the
// editor shows. Existing values are preserved so users can override them.
const applyDefaultTableStyles = (root: HTMLElement): boolean => {
  const tables = Array.from(root.querySelectorAll<HTMLTableElement>("table"));
  if (root instanceof HTMLTableElement) tables.unshift(root);

  let changed = false;

  tables.forEach((table) => {
    changed = setDefaultStyle(table, "width", "100%") || changed;
    changed = setDefaultStyle(table, "border-collapse", "collapse") || changed;
    changed = setDefaultStyle(table, "margin", "0.5rem 0") || changed;
    changed = setDefaultStyle(table, "table-layout", "fixed") || changed;
    changed = setDefaultStyle(table, "font-size", "1rem") || changed;

    table.querySelectorAll<HTMLTableCellElement>("th, td").forEach((cell) => {
      changed = setDefaultStyle(cell, "min-width", "2rem") || changed;
      changed = setDefaultStyle(cell, "padding", "6px 8px") || changed;
      changed = setDefaultStyle(cell, "border", "1px solid #d1d5db") || changed;
      changed = setDefaultStyle(cell, "vertical-align", "top") || changed;
      changed = setDefaultStyle(cell, "text-align", "left") || changed;

      if (cell.tagName === "TH") {
        changed = setDefaultStyle(cell, "font-size", "1rem") || changed;
        changed = setDefaultStyle(cell, "font-weight", "600") || changed;
        changed = setDefaultStyle(cell, "letter-spacing", "normal") || changed;
        changed = setDefaultStyle(cell, "text-transform", "none") || changed;
        changed =
          setDefaultStyle(cell, "background-color", "#e2e2e2") || changed;
      }
    });
  });

  return changed;
};

const cleanSpacing = (text: string): string => {
  return text
    .replace(/\u200B/g, "")
    .replace(/\u00A0/g, " ")
    .replace(/\[(x| )\]\s+/gi, "[$1] ")
    .split("\n")
    .map((line) => {
      return line;
    })
    .join("\n");
};

function syncCheckboxStates(container: HTMLElement) {
  const checkboxes = container.querySelectorAll(
    'input[type="checkbox"].custom-checkbox-wrapper'
  );
  checkboxes.forEach((checkbox) => {
    const input = checkbox as HTMLInputElement;
    input.dataset.checked = String(input.checked);
  });
}

// Clean up HTML so that <div> elements don't cause extra spacing in <ul> or <ol>.
// This ensures ordered and unordered lists are not wrapped with <div> or <p>,
// since semantically <ul>/<ol> should not be wrapped by those tags.
// Remove unnecessary <span> with font-size when deleting from a heading line to a paragraph
// Lists the content that keeps a paragraph intact when cleanup flattens plain text.
const FORMATTED_PARAGRAPH_SELECTOR = [
  "ul",
  "ol",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "b",
  "i",
  "u",
  "s",
  "del",
  "strike",
  "em",
  "input",
  "strong",
  "img",
  "[data-token-start]",
].join(", ");

const cleanupHtml = (html: string): string => {
  const container = document.createElement("div");
  container.innerHTML = html;

  // Token spans must never serialize as blank, or turndown's blank rule
  // drops them before their own rule can match.
  container
    .querySelectorAll<HTMLElement>(
      "[data-token-start] > span[contenteditable='false']"
    )
    .forEach((inner) => {
      if (!inner.firstChild) {
        inner.appendChild(document.createTextNode("\u200B"));
      }
    });

  Array.from(container.querySelectorAll("div")).forEach((div) => {
    if (div.closest("[data-token-start]")) return;

    if (div.querySelector("ul, ol")) {
      const frag = document.createDocumentFragment();
      while (div.firstChild) {
        frag.appendChild(div.firstChild);
      }
      div.parentNode?.replaceChild(frag, div);
    } else {
      const p = document.createElement("p");
      p.innerHTML = div.innerHTML || "<br>";
      div.parentNode?.replaceChild(p, div);
    }
  });

  Array.from(container.querySelectorAll("p")).forEach((p) => {
    if (p.querySelector("ul, ol")) {
      const frag = document.createDocumentFragment();
      while (p.firstChild) {
        frag.appendChild(p.firstChild);
      }
      p.parentNode?.replaceChild(frag, p);
    }
  });

  Array.from(container.querySelectorAll("p")).forEach((p) => {
    if (getBlockAlignment(p) !== TextAlignment.Left) return;
    if (p.querySelector(FORMATTED_PARAGRAPH_SELECTOR)) return;

    const frag = document.createDocumentFragment();
    let buffer = "";

    const walker = document.createTreeWalker(p, NodeFilter.SHOW_ALL);
    while (walker.nextNode()) {
      const node = walker.currentNode;

      if (node.nodeType === Node.TEXT_NODE) {
        buffer += node.textContent || "";
      } else if (node.nodeName.toLowerCase() === "br") {
        if (buffer.trim()) {
          const newP = document.createElement("p");
          newP.innerHTML = buffer.trim();
          frag.appendChild(newP);
          buffer = "";
        } else {
          frag.appendChild(document.createElement("br"));
        }
      }
    }

    if (buffer.trim()) {
      const newP = document.createElement("p");
      newP.innerHTML = buffer.trim();
      frag.appendChild(newP);
    }

    p.parentNode?.replaceChild(frag, p);
  });

  Array.from(container.querySelectorAll("span")).forEach((span) => {
    if (span.hasAttribute("data-token-start")) return;
    if (span.closest("[data-token-start]")) return;

    const style = span.getAttribute("style") || "";

    const hasOnlyFontStyling =
      /^(font-size:\s*[\d.]+em;\s*)?(font-weight:\s*inherit;\s*)?$/.test(
        style.replace(/\s/g, "")
      );

    const shouldRemove = hasOnlyFontStyling || !style || style.trim() === "";

    if (shouldRemove) {
      const parent = span.parentNode;
      if (parent) {
        if (span.textContent) {
          const textNode = document.createTextNode(span.textContent);
          parent.replaceChild(textNode, span);
        } else {
          parent.removeChild(span);
        }
      }
    }
  });

  container.normalize();

  return container.innerHTML;
};

// Applies an inline style such as bold or strikethrough to the word at the caret.
const applyInlineStyleToWord = (
  style: "bold" | "italic" | "underline" | "strikeThrough"
) => {
  const sel = window.getSelection();
  if (!sel || !sel.rangeCount) return;

  const range = sel.getRangeAt(0);
  const node = range.startContainer;

  if (node.nodeType !== Node.TEXT_NODE) {
    document.execCommand(style);
    return;
  }

  const text = node.textContent || "";
  let start = range.startOffset;
  let end = range.startOffset;

  while (start > 0 && /\S/.test(text[start - 1])) start--;

  while (end < text.length && /\S/.test(text[end])) end++;

  if (start === end) {
    document.execCommand(style);
    return;
  }

  const relativeOffset = range.startOffset - start;

  const wordRange = document.createRange();
  wordRange.setStart(node, start);
  wordRange.setEnd(node, end);

  sel.removeAllRanges();
  sel.addRange(wordRange);

  document.execCommand(style);

  const newNode = sel.anchorNode;
  if (newNode) {
    let textNode: Node | null = null;

    if (newNode.nodeType === Node.TEXT_NODE) {
      textNode = newNode;
    } else if (newNode.nodeType === Node.ELEMENT_NODE && newNode.firstChild) {
      textNode = newNode.firstChild;
    }

    if (textNode && textNode.nodeType === Node.TEXT_NODE) {
      const pos = Math.min(relativeOffset, textNode.textContent!.length);
      const newRange = document.createRange();
      newRange.setStart(textNode, pos);
      newRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(newRange);
    }
  }
};

const splitBrIntoParagraphs = (html: string): string => {
  const container = document.createElement("div");
  container.innerHTML = html;

  // Convert bare root-level <br> to <p><br></p>
  Array.from(container.childNodes).forEach((node) => {
    if (node.nodeName === "BR") {
      const p = document.createElement("p");
      p.innerHTML = "<br>";
      container.replaceChild(p, node);
    }
  });

  // Insert <p><br></p> between a list and the next sibling when they are
  // directly adjacent with no paragraph separator
  Array.from(container.childNodes).forEach((node) => {
    if (node.nodeName === "UL" || node.nodeName === "OL") {
      const next = (node as Element).nextElementSibling;
      if (
        next &&
        next.nodeName !== "P" &&
        next.nodeName !== "UL" &&
        next.nodeName !== "OL"
      ) {
        const p = document.createElement("p");
        p.innerHTML = "<br>";
        container.insertBefore(p, next);
      }
    }
  });

  container.querySelectorAll("p").forEach((p) => {
    if (p.querySelector("[data-token-start]")) return;

    // Skip empty paragraphs — already correct, don't re-split them
    const isEmptyParagraph =
      p.childNodes.length === 0 ||
      (p.childNodes.length === 1 && p.firstChild?.nodeName === "BR");
    if (isEmptyParagraph) return;

    if (p.querySelector("ul, ol, h1, h2, h3, h4, h5, h6, pre, input")) return;

    const fragments: Node[][] = [[]];

    p.childNodes.forEach((node) => {
      if (node.nodeName === "BR") {
        fragments.push([]);
      } else {
        fragments[fragments.length - 1].push(node.cloneNode(true));
      }
    });

    if (fragments.length <= 1) return;

    const newNodes = fragments.map((nodes) => {
      const newP = document.createElement("p");
      if (nodes.length === 0) {
        newP.innerHTML = "<br>";
      } else {
        nodes.forEach((n) => newP.appendChild(n));
      }
      return newP;
    });

    p.replaceWith(...newNodes);
  });

  return container.innerHTML;
};

const isLegalDocument = (src: string) => {
  return /^(MIT License|Apache License|GNU |BSD |ISC License|Copyright \(c\)|TERMS AND CONDITIONS|END OF TERMS)/im.test(
    src
  );
};

function buildMarkedExtensions(tokenRenderers: Record<string, TokenRenderer>) {
  return Object.entries(tokenRenderers).map(
    ([startToken, { endToken, className }]) => {
      const escapedStart = escapeRegex(startToken);
      const escapedEnd = escapeRegex(endToken);
      const safeClass =
        className ?? `custom-token-${startToken.replace(/[^a-z0-9]/gi, "")}`;

      return {
        name: safeClass,
        level: "inline" as const,
        start(src: string) {
          return src.indexOf(startToken);
        },
        tokenizer(src: string) {
          const rule = new RegExp(
            `^${escapedStart}((?:(?!${escapedEnd}).)+?)${escapedEnd}`
          );
          const match = rule.exec(src);

          if (match) {
            return {
              type: safeClass,
              raw: match[0],
              word: match[1],
            };
          }
        },
        renderer(token: any) {
          const safeWord = token.word
            .replace(/&/g, "&amp;")
            .replace(/"/g, "&quot;");

          return `<span data-token-start="${startToken}" data-token-end="${endToken}" data-token-word="${safeWord}" data-token-type="${safeClass}"><span contenteditable="false"></span></span>&#8203;`;
        },
      };
    }
  );
}

function buildTurndownRules(tokenRenderers: Record<string, TokenRenderer>) {
  return Object.entries(tokenRenderers).map(
    ([startToken, { endToken, className }]) => {
      const safeClass =
        className ?? `custom-token-${startToken.replace(/[^a-z0-9]/gi, "")}`;

      return {
        name: safeClass,
        filter(node: HTMLElement) {
          return (
            node.nodeName === "SPAN" &&
            node.dataset.tokenStart === startToken &&
            node.dataset.tokenEnd === endToken
          );
        },
        replacement(_content: string, node: HTMLElement) {
          const raw = node.dataset.tokenWord ?? "";
          const decoded = raw
            .replace(/&quot;/g, '"')
            .replace(/&amp;/g, "&")
            .replace(/&#39;/g, "'");

          const word = (decoded || node.dataset.tokenWord) ?? "";

          const next = node.nextSibling;
          if (
            next?.nodeType === Node.TEXT_NODE &&
            next.textContent === "\u200B"
          ) {
            next.textContent = "";
          }
          return `${startToken}${word}${endToken}`;
        },
      };
    }
  );
}

function useTokenPortals(
  editorRef: React.RefObject<HTMLDivElement>,
  tokenRenderers?: Record<string, TokenRenderer>
) {
  const [portals, setPortals] = useState<React.ReactPortal[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null);
  // Track which nodes already have a portal mounted
  const mountedNodes = useRef<Set<HTMLElement>>(new Set());

  const scanAndRender = useCallback(
    (source?: MutationRecord[]) => {
      if (!editorRef.current || !tokenRenderers) return;

      // If mutation came only from characterData inside a token, skip re-render
      // — the onInput handler on Badge already updated data-token-word directly
      if (source?.length) {
        const allInsideToken = source.every((m) =>
          (m.target as HTMLElement).closest?.("[data-token-start]")
        );
        if (allInsideToken) return;
      }

      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        const nodes = editorRef.current?.querySelectorAll<HTMLElement>(
          "[data-token-start] > span[contenteditable='false']"
        );
        if (!nodes) return;

        let changed = false;
        const newPortals = Array.from(nodes).map((node) => {
          const outer = node.closest<HTMLElement>("[data-token-start]")!;
          const startToken = outer.dataset.tokenStart!;
          const word = outer.dataset.tokenWord!;
          const renderer = tokenRenderers[startToken];
          if (!renderer) return null;

          // Skip re-render if this node already has a portal
          if (mountedNodes.current.has(node)) {
            // Return existing portal — find it from current state
            return (
              portals.find((p) => (p as any).containerInfo === node) ?? null
            );
          }

          changed = true;
          mountedNodes.current.add(node);

          return createPortal(
            <span style={{ display: "inline-flex", alignItems: "center" }}>
              {renderer.render(word)}
            </span>,
            node
          );
        });

        // Clean up nodes that are no longer in the DOM
        mountedNodes.current.forEach((n) => {
          if (!editorRef.current?.contains(n)) {
            mountedNodes.current.delete(n);
            changed = true;
          }
        });

        if (changed) {
          setPortals(newPortals.filter(Boolean) as React.ReactPortal[]);
        }
      }, 50);
    },
    [tokenRenderers]
  );

  useEffect(() => {
    if (!editorRef.current || !tokenRenderers) return;

    scanAndRender();

    const observer = new MutationObserver((mutations) =>
      scanAndRender(mutations)
    );
    observer.observe(editorRef.current, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      observer.disconnect();
      clearTimeout(timerRef.current);
      mountedNodes.current.clear();
    };
  }, [scanAndRender]);

  return portals;
}

function escapeRegex(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

RichEditor.ToolbarButton = RichEditorToolbarButton;
RichEditor.codeLanguage = RichEditorCodeLanguage;
RichEditor.translatedCodeLanguage = TranslatedRichEditorCodeLanguage;
RichEditor.Base = BaseRichEditor;
RichEditor.cleanupHtml = cleanupHtml;
RichEditor.cleanSpacing = cleanSpacing;
RichEditor.embedFile = embedFile;

export { RichEditor };
