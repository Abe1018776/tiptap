/**
 * AIActionsBar - AI-powered action buttons with dropdown menus
 * Replicates the Tiptap AI Toolkit examples dropdown with:
 * - Add AI comment
 * - Add new paragraph
 * - Proofread
 * - Adjust text selection
 * - Add custom component
 * - Justify edit
 */

import type { Editor } from '@tiptap/core'
import React, { useCallback, useEffect, useRef, useState } from 'react'

import { ChevronDownIcon, EditIcon, FileTextIcon, MessageIcon, SearchIcon, SparkleIcon, WandIcon } from './icons.jsx'

interface AIActionsBarProps {
  editor: Editor | null
  onProofread: () => void
  onAdjustText: (instruction: string) => void
  onAddComment: () => void
  onInsertContent: (prompt: string) => void
  onJustifyEdit: () => void
  isProcessing: boolean
}

export const AIActionsBar: React.FC<AIActionsBarProps> = ({
  editor: _editor,
  onProofread,
  onAdjustText,
  onAddComment,
  onInsertContent,
  onJustifyEdit,
  isProcessing,
}) => {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setActiveDropdown(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleAction = useCallback(
    (action: string) => {
      setActiveDropdown(null)
      switch (action) {
        case 'proofread':
          onProofread()
          break
        case 'add-comment':
          onAddComment()
          break
        case 'add-paragraph':
          onInsertContent('paragraph')
          break
        case 'adjust-formal':
          onAdjustText('Make this more formal and professional')
          break
        case 'adjust-casual':
          onAdjustText('Make this more casual and friendly')
          break
        case 'adjust-concise':
          onAdjustText('Make this more concise')
          break
        case 'adjust-expand':
          onAdjustText('Expand and elaborate on this')
          break
        case 'justify':
          onJustifyEdit()
          break
        case 'insert-list':
          onInsertContent('list')
          break
        case 'insert-heading':
          onInsertContent('heading')
          break
        case 'insert-conclusion':
          onInsertContent('conclusion')
          break
        default:
          break
      }
    },
    [onProofread, onAdjustText, onAddComment, onInsertContent, onJustifyEdit],
  )

  return (
    <div className="ai-actions-bar" ref={dropdownRef}>
      {/* AI Toolkit Examples Dropdown */}
      <div className="ai-examples-dropdown">
        <button
          className="ai-examples-btn"
          onClick={() => setActiveDropdown(activeDropdown === 'examples' ? null : 'examples')}
          disabled={isProcessing}
        >
          <SparkleIcon />
          AI Toolkit examples
          <ChevronDownIcon className="dropdown-arrow" />
        </button>

        {activeDropdown === 'examples' && (
          <div className="ai-dropdown-menu" style={{ minWidth: '260px' }}>
            <button className="ai-dropdown-item" onClick={() => handleAction('add-comment')}>
              <MessageIcon />
              <span className="dropdown-item-label">Add AI comment</span>
            </button>
            <button className="ai-dropdown-item" onClick={() => handleAction('add-paragraph')}>
              <FileTextIcon />
              <span className="dropdown-item-label">Add new paragraph</span>
            </button>
            <button className="ai-dropdown-item" onClick={() => handleAction('proofread')}>
              <SearchIcon />
              <span className="dropdown-item-label">Proofread</span>
            </button>

            <div className="ai-dropdown-separator" />

            <button className="ai-dropdown-item" onClick={() => handleAction('adjust-formal')}>
              <WandIcon />
              <span className="dropdown-item-label">Adjust text selection</span>
            </button>
            <button className="ai-dropdown-item" onClick={() => handleAction('insert-list')}>
              <EditIcon />
              <span className="dropdown-item-label">Add custom component</span>
            </button>
            <button className="ai-dropdown-item" onClick={() => handleAction('justify')}>
              <SparkleIcon />
              <span className="dropdown-item-label">Justify edit</span>
            </button>
          </div>
        )}
      </div>

      {/* Quick action buttons */}
      <div className="ai-action-dropdown">
        <button
          className="ai-action-btn"
          onClick={() => setActiveDropdown(activeDropdown === 'adjust' ? null : 'adjust')}
          disabled={isProcessing}
        >
          <WandIcon />
          Adjust text
          <ChevronDownIcon className="dropdown-arrow" />
        </button>

        {activeDropdown === 'adjust' && (
          <div className="ai-dropdown-menu">
            <div className="ai-dropdown-header">Tone</div>
            <button className="ai-dropdown-item" onClick={() => handleAction('adjust-formal')}>
              <span className="dropdown-item-label">Make formal</span>
              <span className="dropdown-item-shortcut">Pro</span>
            </button>
            <button className="ai-dropdown-item" onClick={() => handleAction('adjust-casual')}>
              <span className="dropdown-item-label">Make casual</span>
              <span className="dropdown-item-shortcut">Cas</span>
            </button>
            <div className="ai-dropdown-separator" />
            <div className="ai-dropdown-header">Length</div>
            <button className="ai-dropdown-item" onClick={() => handleAction('adjust-concise')}>
              <span className="dropdown-item-label">Make concise</span>
            </button>
            <button className="ai-dropdown-item" onClick={() => handleAction('adjust-expand')}>
              <span className="dropdown-item-label">Expand & elaborate</span>
            </button>
          </div>
        )}
      </div>

      <button className="ai-action-btn" onClick={() => handleAction('proofread')} disabled={isProcessing}>
        <SearchIcon />
        Proofread
      </button>

      <button className="ai-action-btn" onClick={() => handleAction('add-comment')} disabled={isProcessing}>
        <MessageIcon />
        Add comment
      </button>

      {/* + Custom component button */}
      <button
        className="ai-action-btn"
        onClick={() => setActiveDropdown(activeDropdown === 'insert' ? null : 'insert')}
        disabled={isProcessing}
        style={{ marginLeft: 'auto' }}
      >
        + Custom component
      </button>

      {activeDropdown === 'insert' && (
        <div className="ai-dropdown-menu" style={{ right: 0, left: 'auto' }}>
          <button className="ai-dropdown-item" onClick={() => handleAction('add-paragraph')}>
            <FileTextIcon />
            <span className="dropdown-item-label">New paragraph</span>
          </button>
          <button className="ai-dropdown-item" onClick={() => handleAction('insert-heading')}>
            <span className="dropdown-item-label">Heading</span>
          </button>
          <button className="ai-dropdown-item" onClick={() => handleAction('insert-list')}>
            <span className="dropdown-item-label">Bullet list</span>
          </button>
          <button className="ai-dropdown-item" onClick={() => handleAction('insert-conclusion')}>
            <span className="dropdown-item-label">Conclusion</span>
          </button>
        </div>
      )}
    </div>
  )
}
