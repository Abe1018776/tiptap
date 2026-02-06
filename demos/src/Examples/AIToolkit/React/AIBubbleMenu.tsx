/**
 * AIBubbleMenu - Context-aware floating menu that appears on text selection
 * Includes formatting options + AI actions (improve, proofread, adjust, etc.)
 *
 * Custom implementation that positions near the editor selection without
 * depending on the BubbleMenu extension package.
 */

import type { Editor } from '@tiptap/core'
import React, { useCallback, useEffect, useRef, useState } from 'react'

import { BoldIcon, ChevronDownIcon, ItalicIcon, SparkleIcon, StrikeIcon, UnderlineIcon } from './icons.jsx'

interface AIBubbleMenuProps {
  editor: Editor
  onAIAction: (action: string, instruction?: string) => void
  isProcessing: boolean
}

export const AIBubbleMenu: React.FC<AIBubbleMenuProps> = ({ editor, onAIAction, isProcessing }) => {
  const [showAIMenu, setShowAIMenu] = useState(false)
  const [visible, setVisible] = useState(false)
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const menuRef = useRef<HTMLDivElement>(null)

  // Track selection changes to show/hide the bubble menu
  useEffect(() => {
    const updatePosition = () => {
      const { from, to } = editor.state.selection
      const hasSelection = from !== to

      if (!hasSelection) {
        setVisible(false)
        setShowAIMenu(false)
        return
      }

      // Get the coordinates of the selection
      const coords = editor.view.coordsAtPos(from)
      const endCoords = editor.view.coordsAtPos(to)
      const editorRect = editor.view.dom.getBoundingClientRect()

      // Position above the selection, centered
      const midX = (coords.left + endCoords.left) / 2
      const top = coords.top - editorRect.top - 50
      const left = midX - editorRect.left

      setPosition({ top, left })
      setVisible(true)
    }

    editor.on('selectionUpdate', updatePosition)
    editor.on('blur', () => {
      // Delay hiding to allow button clicks
      setTimeout(() => {
        if (!menuRef.current?.contains(document.activeElement)) {
          setVisible(false)
          setShowAIMenu(false)
        }
      }, 200)
    })

    return () => {
      editor.off('selectionUpdate', updatePosition)
    }
  }, [editor])

  // Close AI submenu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowAIMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleAIAction = useCallback(
    (action: string, instruction?: string) => {
      setShowAIMenu(false)
      setVisible(false)
      onAIAction(action, instruction)
    },
    [onAIAction],
  )

  if (!visible) {
    return null
  }

  return (
    <div
      ref={menuRef}
      className="ai-bubble-menu"
      style={{
        position: 'absolute',
        top: position.top,
        left: position.left,
        transform: 'translateX(-50%)',
        zIndex: 50,
      }}
    >
      {/* Formatting buttons */}
      <button
        className={`bubble-btn ${editor.isActive('bold') ? 'is-active' : ''}`}
        onClick={() => editor.chain().focus().toggleBold().run()}
        title="Bold"
      >
        <BoldIcon />
      </button>
      <button
        className={`bubble-btn ${editor.isActive('italic') ? 'is-active' : ''}`}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        title="Italic"
      >
        <ItalicIcon />
      </button>
      <button
        className={`bubble-btn ${editor.isActive('underline') ? 'is-active' : ''}`}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        title="Underline"
      >
        <UnderlineIcon />
      </button>
      <button
        className={`bubble-btn ${editor.isActive('strike') ? 'is-active' : ''}`}
        onClick={() => editor.chain().focus().toggleStrike().run()}
        title="Strikethrough"
      >
        <StrikeIcon />
      </button>

      <div className="bubble-separator" />

      {/* AI Action Button */}
      <div style={{ position: 'relative' }}>
        <button className="bubble-ai-btn" onClick={() => setShowAIMenu(!showAIMenu)} disabled={isProcessing}>
          <SparkleIcon />
          AI
          <ChevronDownIcon />
        </button>

        {showAIMenu && (
          <div
            className="ai-dropdown-menu"
            style={{
              position: 'absolute',
              top: 'calc(100% + 8px)',
              right: 0,
              minWidth: '200px',
            }}
          >
            <button
              className="ai-dropdown-item"
              onClick={() => handleAIAction('improve', 'Improve this text for clarity and readability')}
            >
              <SparkleIcon />
              <span className="dropdown-item-label">Improve writing</span>
            </button>
            <button className="ai-dropdown-item" onClick={() => handleAIAction('proofread')}>
              <span className="dropdown-item-label">Fix grammar & spelling</span>
            </button>

            <div className="ai-dropdown-separator" />
            <div className="ai-dropdown-header">Change tone</div>

            <button
              className="ai-dropdown-item"
              onClick={() => handleAIAction('adjust', 'Make this more professional and formal')}
            >
              <span className="dropdown-item-label">Professional</span>
            </button>
            <button
              className="ai-dropdown-item"
              onClick={() => handleAIAction('adjust', 'Make this more casual and conversational')}
            >
              <span className="dropdown-item-label">Casual</span>
            </button>
            <button
              className="ai-dropdown-item"
              onClick={() => handleAIAction('adjust', 'Make this more confident and assertive')}
            >
              <span className="dropdown-item-label">Confident</span>
            </button>

            <div className="ai-dropdown-separator" />
            <div className="ai-dropdown-header">Transform</div>

            <button
              className="ai-dropdown-item"
              onClick={() => handleAIAction('adjust', 'Make this shorter and more concise')}
            >
              <span className="dropdown-item-label">Make shorter</span>
            </button>
            <button
              className="ai-dropdown-item"
              onClick={() => handleAIAction('adjust', 'Expand and elaborate on this text')}
            >
              <span className="dropdown-item-label">Make longer</span>
            </button>
            <button className="ai-dropdown-item" onClick={() => handleAIAction('summarize')}>
              <span className="dropdown-item-label">Summarize</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
