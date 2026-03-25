"use client";

import { Box, IconButton, Divider, Tooltip, Typography } from "@mui/material";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Link from "@tiptap/extension-link";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Highlight from "@tiptap/extension-highlight";

import FormatBoldIcon from "@mui/icons-material/FormatBold";
import FormatItalicIcon from "@mui/icons-material/FormatItalic";
import FormatUnderlinedIcon from "@mui/icons-material/FormatUnderlined";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import FormatListNumberedIcon from "@mui/icons-material/FormatListNumbered";
import FormatQuoteIcon from "@mui/icons-material/FormatQuote";
import CodeIcon from "@mui/icons-material/Code";
import FormatAlignLeftIcon from "@mui/icons-material/FormatAlignLeft";
import FormatAlignCenterIcon from "@mui/icons-material/FormatAlignCenter";
import LinkIcon from "@mui/icons-material/Link";
import HighlightIcon from "@mui/icons-material/Highlight";
import { useEffect, useRef } from "react";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  error?: boolean;
  helperText?: string;
  maxLength?: number;
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder = "Describe your idea...",
  error = false,
  helperText,
  maxLength = 5000,
}: RichTextEditorProps) {
  const isSettingContent = useRef(false);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Placeholder.configure({ placeholder }),
      Link.configure({ openOnClick: false }),
      Underline,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Highlight,
    ],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      if (isSettingContent.current) return;
      const html = editor.getHTML();
      if (html.length <= maxLength) {
        onChange(html);
      }
    },
  });

  // Sync external value changes
  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      isSettingContent.current = true;
      editor.commands.setContent(value);
      isSettingContent.current = false;
    }
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!editor) return null;

  const charCount = editor.getText().length;

  const ToolbarButton = ({
    icon,
    label,
    isActive,
    onClick,
  }: {
    icon: React.ReactNode;
    label: string;
    isActive?: boolean;
    onClick: () => void;
  }) => (
    <Tooltip title={label} arrow>
      <IconButton
        size="small"
        onClick={onClick}
        sx={{
          borderRadius: 1,
          bgcolor: isActive ? "primary.main" : "transparent",
          color: isActive ? "white" : "text.secondary",
          "&:hover": {
            bgcolor: isActive ? "primary.dark" : "action.hover",
          },
          width: 32,
          height: 32,
        }}
      >
        {icon}
      </IconButton>
    </Tooltip>
  );

  return (
    <Box
      sx={{
        border: "1px solid",
        borderColor: error ? "error.main" : "grey.300",
        borderRadius: 2,
        overflow: "hidden",
        "&:focus-within": {
          borderColor: error ? "error.main" : "primary.main",
          borderWidth: 2,
        },
        transition: "border-color 0.2s",
      }}
    >
      {/* Toolbar */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 0.25,
          p: 0.75,
          bgcolor: "grey.50",
          borderBottom: "1px solid",
          borderColor: "grey.200",
        }}
      >
        <ToolbarButton
          icon={<FormatBoldIcon sx={{ fontSize: 18 }} />}
          label="Bold"
          isActive={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        />
        <ToolbarButton
          icon={<FormatItalicIcon sx={{ fontSize: 18 }} />}
          label="Italic"
          isActive={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        />
        <ToolbarButton
          icon={<FormatUnderlinedIcon sx={{ fontSize: 18 }} />}
          label="Underline"
          isActive={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        />
        <ToolbarButton
          icon={<HighlightIcon sx={{ fontSize: 18 }} />}
          label="Highlight"
          isActive={editor.isActive("highlight")}
          onClick={() => editor.chain().focus().toggleHighlight().run()}
        />

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <ToolbarButton
          icon={<FormatListBulletedIcon sx={{ fontSize: 18 }} />}
          label="Bullet List"
          isActive={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        />
        <ToolbarButton
          icon={<FormatListNumberedIcon sx={{ fontSize: 18 }} />}
          label="Numbered List"
          isActive={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        />

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <ToolbarButton
          icon={<FormatQuoteIcon sx={{ fontSize: 18 }} />}
          label="Quote"
          isActive={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        />
        <ToolbarButton
          icon={<CodeIcon sx={{ fontSize: 18 }} />}
          label="Code Block"
          isActive={editor.isActive("codeBlock")}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        />

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />

        <ToolbarButton
          icon={<FormatAlignLeftIcon sx={{ fontSize: 18 }} />}
          label="Align Left"
          isActive={editor.isActive({ textAlign: "left" })}
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
        />
        <ToolbarButton
          icon={<FormatAlignCenterIcon sx={{ fontSize: 18 }} />}
          label="Align Center"
          isActive={editor.isActive({ textAlign: "center" })}
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
        />
        <ToolbarButton
          icon={<LinkIcon sx={{ fontSize: 18 }} />}
          label="Add Link"
          isActive={editor.isActive("link")}
          onClick={() => {
            const url = window.prompt("Enter URL:");
            if (url) {
              editor.chain().focus().setLink({ href: url }).run();
            }
          }}
        />
      </Box>

      {/* Editor area */}
      <Box
        sx={{
          px: 2,
          py: 1.5,
          minHeight: 150,
          maxHeight: 400,
          overflowY: "auto",
          bgcolor: "white",
          "& .tiptap": {
            outline: "none",
            minHeight: 120,
            fontSize: 14,
            lineHeight: 1.7,
            "& p.is-editor-empty:first-child::before": {
              content: "attr(data-placeholder)",
              color: "#9ca3af",
              float: "left",
              height: 0,
              pointerEvents: "none",
            },
            "& p": { margin: "0 0 8px 0" },
            "& h2": { fontSize: 20, fontWeight: 700, margin: "16px 0 8px" },
            "& h3": { fontSize: 16, fontWeight: 600, margin: "12px 0 6px" },
            "& ul, & ol": { paddingLeft: 24, margin: "8px 0" },
            "& blockquote": {
              borderLeft: "3px solid #6366f1",
              paddingLeft: 12,
              margin: "8px 0",
              color: "#64748b",
            },
            "& code": {
              bgcolor: "#f1f5f9",
              borderRadius: 1,
              padding: "2px 6px",
              fontSize: 13,
              fontFamily: "monospace",
            },
            "& pre": {
              bgcolor: "#1e293b",
              color: "#e2e8f0",
              borderRadius: 2,
              padding: "12px 16px",
              margin: "8px 0",
              "& code": { bgcolor: "transparent", color: "inherit", padding: 0 },
            },
            "& a": { color: "#6366f1", textDecoration: "underline" },
            "& mark": { bgcolor: "#fef08a", borderRadius: 1, px: 0.5 },
          },
        }}
      >
        <EditorContent editor={editor} />
      </Box>

      {/* Footer: char count + helper */}
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        px={2}
        py={0.5}
        bgcolor="grey.50"
        borderTop="1px solid"
        borderColor="grey.200"
      >
        {helperText ? (
          <Typography variant="caption" color={error ? "error" : "text.secondary"}>
            {helperText}
          </Typography>
        ) : (
          <Box />
        )}
        <Typography
          variant="caption"
          color={charCount > maxLength * 0.9 ? "error" : "text.disabled"}
        >
          {charCount} / {maxLength}
        </Typography>
      </Box>
    </Box>
  );
}
