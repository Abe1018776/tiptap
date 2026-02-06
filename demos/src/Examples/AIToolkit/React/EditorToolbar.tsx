/**
 * EditorToolbar - Rich text formatting toolbar
 * Includes text formatting, alignment, block elements, and zoom controls
 */

import type { Editor } from '@tiptap/core'
import React, { useCallback } from 'react'

import {
  AlignCenterIcon,
  AlignJustifyIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  CodeBlockIcon,
  CodeIcon,
  HorizontalRuleIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  MinusIcon,
  OrderedListIcon,
  PlusIcon,
  QuoteIcon,
  RedoIcon,
  StrikeIcon,
  UnderlineIcon,
  UndoIcon,
} from './icons.jsx'

interface EditorToolbarProps {
  editor: Editor | null
  zoom: number
  onZoomChange: (zoom: number) => void
}

export const EditorToolbar: React.FC<EditorToolbarProps> = ({ editor, zoom, onZoomChange }) => {
  const setHeading = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      if (!editor) {
        return
      }
      const level = parseInt(e.target.value, 10)
      if (level === 0) {
        editor.chain().focus().setParagraph().run()
      } else {
        editor
          .chain()
          .focus()
          .toggleHeading({ level: level as 1 | 2 | 3 | 4 | 5 | 6 })
          .run()
      }
    },
    [editor],
  )

  if (!editor) {
    return null
  }

  const getCurrentHeadingLevel = () => {
    for (let i = 1; i <= 6; i += 1) {
      if (editor.isActive('heading', { level: i })) {
        return i.toString()
      }
    }
    return '0'
  }

  return (
    <div className="ai-toolbar">
      <div className="ai-toolbar-group">
        <button
          className="ai-toolbar-btn"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          title="Undo"
        >
          <UndoIcon />
        </button>
        <button
          className="ai-toolbar-btn"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          title="Redo"
        >
          <RedoIcon />
        </button>
      </div>

      <div className="ai-toolbar-group">
        <select className="ai-toolbar-select" value={getCurrentHeadingLevel()} onChange={setHeading}>
          <option value="0">Paragraph</option>
          <option value="1">Heading 1</option>
          <option value="2">Heading 2</option>
          <option value="3">Heading 3</option>
        </select>
      </div>

      <div className="ai-toolbar-group">
        <button
          className={`ai-toolbar-btn ${editor.isActive('bold') ? 'is-active' : ''}`}
          onClick={() => editor.chain().focus().toggleBold().run()}
          title="Bold (Ctrl+B)"
        >
          <BoldIcon />
        </button>
        <button
          className={`ai-toolbar-btn ${editor.isActive('italic') ? 'is-active' : ''}`}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          title="Italic (Ctrl+I)"
        >
          <ItalicIcon />
        </button>
        <button
          className={`ai-toolbar-btn ${editor.isActive('strike') ? 'is-active' : ''}`}
          onClick={() => editor.chain().focus().toggleStrike().run()}
          title="Strikethrough"
        >
          <StrikeIcon />
        </button>
        <button
          className={`ai-toolbar-btn ${editor.isActive('underline') ? 'is-active' : ''}`}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          title="Underline (Ctrl+U)"
        >
          <UnderlineIcon />
        </button>
        <button
          className={`ai-toolbar-btn ${editor.isActive('code') ? 'is-active' : ''}`}
          onClick={() => editor.chain().focus().toggleCode().run()}
          title="Inline Code"
        >
          <CodeIcon />
        </button>
        <button
          className="ai-toolbar-btn"
          onClick={() => {
            const url = window.prompt('Enter URL:')
            if (url) {
              editor.chain().focus().setLink({ href: url }).run()
            }
          }}
          title="Add Link"
        >
          <LinkIcon />
        </button>
      </div>

      <div className="ai-toolbar-group">
        <button
          className={`ai-toolbar-btn ${editor.isActive({ textAlign: 'left' }) ? 'is-active' : ''}`}
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          title="Align Left"
        >
          <AlignLeftIcon />
        </button>
        <button
          className={`ai-toolbar-btn ${editor.isActive({ textAlign: 'center' }) ? 'is-active' : ''}`}
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          title="Align Center"
        >
          <AlignCenterIcon />
        </button>
        <button
          className={`ai-toolbar-btn ${editor.isActive({ textAlign: 'right' }) ? 'is-active' : ''}`}
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          title="Align Right"
        >
          <AlignRightIcon />
        </button>
        <button
          className={`ai-toolbar-btn ${editor.isActive({ textAlign: 'justify' }) ? 'is-active' : ''}`}
          onClick={() => editor.chain().focus().setTextAlign('justify').run()}
          title="Justify"
        >
          <AlignJustifyIcon />
        </button>
      </div>

      <div className="ai-toolbar-group">
        <button
          className={`ai-toolbar-btn ${editor.isActive('bulletList') ? 'is-active' : ''}`}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          title="Bullet List"
        >
          <ListIcon />
        </button>
        <button
          className={`ai-toolbar-btn ${editor.isActive('orderedList') ? 'is-active' : ''}`}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          title="Ordered List"
        >
          <OrderedListIcon />
        </button>
        <button
          className={`ai-toolbar-btn ${editor.isActive('blockquote') ? 'is-active' : ''}`}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          title="Blockquote"
        >
          <QuoteIcon />
        </button>
        <button
          className={`ai-toolbar-btn ${editor.isActive('codeBlock') ? 'is-active' : ''}`}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          title="Code Block"
        >
          <CodeBlockIcon />
        </button>
        <button
          className="ai-toolbar-btn"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
          title="Horizontal Rule"
        >
          <HorizontalRuleIcon />
        </button>
      </div>

      <div className="ai-zoom-controls">
        <button className="ai-toolbar-btn" onClick={() => onZoomChange(Math.max(50, zoom - 10))} title="Zoom Out">
          <MinusIcon />
        </button>
        <span className="ai-zoom-value">{zoom}%</span>
        <button className="ai-toolbar-btn" onClick={() => onZoomChange(Math.min(200, zoom + 10))} title="Zoom In">
          <PlusIcon />
        </button>
      </div>
    </div>
  )
}
