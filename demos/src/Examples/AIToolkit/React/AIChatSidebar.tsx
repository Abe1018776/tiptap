/**
 * AIChatSidebar - AI agent chat interface with streaming responses,
 * tool call visualization, and suggestion management.
 *
 * Replicates the Tiptap AI Toolkit's agent chatbot sidebar with:
 * - Real-time streaming text responses
 * - Tool call display (tiptapRead, tiptapEdit, tiptapReadSelection)
 * - Suggestion previews
 * - Comment thread management
 */

import React, { useCallback, useEffect, useRef, useState } from 'react'

import type { AIChatMessage, AIComment, AISuggestion, AIToolCall } from './ai-engine.js'
import { CheckIcon, MessageIcon, SendIcon, SparkleIcon, ToolIcon, XIcon } from './icons.jsx'

// === Sub-components (defined before usage) ===

function formatTime(timestamp: number): string {
  const diff = Date.now() - timestamp
  if (diff < 60000) {
    return 'just now'
  }
  if (diff < 3600000) {
    return `${Math.floor(diff / 60000)}m ago`
  }
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

const MessageContent: React.FC<{ content: string }> = ({ content }) => {
  // Simple markdown-like rendering
  const lines = content.split('\n')
  return (
    <>
      {lines.map((line, i) => {
        if (line.startsWith('**') && line.endsWith('**')) {
          return (
            <p key={i}>
              <strong>{line.replace(/\*\*/g, '')}</strong>
            </p>
          )
        }
        if (line.startsWith('- ')) {
          return (
            <p key={i} style={{ paddingLeft: 8 }}>
              {line}
            </p>
          )
        }
        if (line.trim() === '') {
          return <br key={i} />
        }
        return <p key={i}>{line}</p>
      })}
    </>
  )
}

function getToolCallStatusColor(status: AIToolCall['status']): string {
  if (status === 'completed') {
    return 'var(--ai-success)'
  }
  if (status === 'error') {
    return 'var(--ai-danger)'
  }
  return 'var(--ai-primary)'
}

const ToolCallDisplay: React.FC<{ toolCall: AIToolCall }> = ({ toolCall }) => {
  const statusColor = getToolCallStatusColor(toolCall.status)

  return (
    <div className="ai-tool-call">
      <div className="tool-call-header">
        <ToolIcon />
        <span>{toolCall.name}</span>
        <span style={{ marginLeft: 'auto', color: statusColor, fontSize: 11 }}>
          {toolCall.status === 'running' ? '...' : toolCall.status}
        </span>
      </div>
      {toolCall.output && <div className="tool-call-body">{toolCall.output}</div>}
    </div>
  )
}

// === Main Component ===

interface AIChatSidebarProps {
  messages: AIChatMessage[]
  suggestions: AISuggestion[]
  comments: AIComment[]
  isProcessing: boolean
  activeTab: 'chat' | 'comments'
  onTabChange: (tab: 'chat' | 'comments') => void
  onSendMessage: (message: string) => void
  onAcceptSuggestion: (id: string) => void
  onRejectSuggestion: (id: string) => void
  onAcceptAll: () => void
  onRejectAll: () => void
  onResolveComment: (id: string) => void
}

export const AIChatSidebar: React.FC<AIChatSidebarProps> = ({
  messages,
  suggestions,
  comments,
  isProcessing,
  activeTab,
  onTabChange,
  onSendMessage,
  onAcceptSuggestion: _onAcceptSuggestion,
  onRejectSuggestion: _onRejectSuggestion,
  onAcceptAll,
  onRejectAll,
  onResolveComment,
}) => {
  const [inputValue, setInputValue] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  const handleSend = useCallback(() => {
    const text = inputValue.trim()
    if (!text || isProcessing) {
      return
    }
    onSendMessage(text)
    setInputValue('')
    if (inputRef.current) {
      inputRef.current.style.height = 'auto'
    }
  }, [inputValue, isProcessing, onSendMessage])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        handleSend()
      }
    },
    [handleSend],
  )

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value)
    // Auto-resize textarea
    e.target.style.height = 'auto'
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`
  }, [])

  const pendingSuggestions = suggestions.filter(s => s.status === 'pending')

  return (
    <div className="ai-sidebar">
      {/* Header */}
      <div className="ai-sidebar-header">
        <h3>
          <SparkleIcon />
          AI Assistant
          <span className="ai-badge">Beta</span>
        </h3>
        <div className={`ai-status ${isProcessing ? 'status-working' : 'status-ready'}`}>
          <span className="status-dot" />
          {isProcessing ? 'Working...' : 'Ready'}
        </div>
      </div>

      {/* Tabs */}
      <div className="ai-sidebar-tabs">
        <button
          className={`ai-sidebar-tab ${activeTab === 'chat' ? 'active' : ''}`}
          onClick={() => onTabChange('chat')}
        >
          Chat
        </button>
        <button
          className={`ai-sidebar-tab ${activeTab === 'comments' ? 'active' : ''}`}
          onClick={() => onTabChange('comments')}
        >
          Comments {comments.filter(c => !c.resolved).length > 0 && `(${comments.filter(c => !c.resolved).length})`}
        </button>
      </div>

      {/* Loading bar */}
      {isProcessing && (
        <div className="ai-loading-bar">
          <div className="ai-loading-progress" />
        </div>
      )}

      {/* Chat Tab */}
      {activeTab === 'chat' && (
        <>
          <div className="ai-chat-messages">
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--ai-text-muted)' }}>
                <SparkleIcon />
                <p style={{ marginTop: 12, fontSize: 13 }}>Ask the AI assistant to help with your document. Try:</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 12 }}>
                  {[
                    'Proofread my document',
                    'Add comments with feedback',
                    'Summarize the content',
                    'Help me edit this section',
                  ].map(suggestion => (
                    <button
                      key={suggestion}
                      style={{
                        padding: '8px 12px',
                        border: '1px solid var(--ai-border)',
                        borderRadius: 'var(--ai-radius)',
                        background: 'var(--ai-bg)',
                        cursor: 'pointer',
                        fontSize: 12,
                        color: 'var(--ai-text-secondary)',
                        textAlign: 'left',
                        transition: 'all 150ms',
                      }}
                      onClick={() => onSendMessage(suggestion)}
                      onMouseEnter={e => {
                        ;(e.target as HTMLElement).style.borderColor = 'var(--ai-primary)'
                        ;(e.target as HTMLElement).style.color = 'var(--ai-primary)'
                      }}
                      onMouseLeave={e => {
                        ;(e.target as HTMLElement).style.borderColor = 'var(--ai-border)'
                        ;(e.target as HTMLElement).style.color = 'var(--ai-text-secondary)'
                      }}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map(msg => (
              <div key={msg.id} className={`ai-chat-message ${msg.role === 'user' ? 'user-message' : 'ai-message'}`}>
                <div className={`ai-message-avatar ${msg.role === 'user' ? 'user-avatar' : 'ai-avatar'}`}>
                  {msg.role === 'user' ? 'U' : 'AI'}
                </div>
                <div>
                  <div className="ai-message-content">
                    <MessageContent content={msg.content} />
                  </div>

                  {/* Tool calls */}
                  {msg.toolCalls?.map(tc => <ToolCallDisplay key={tc.id} toolCall={tc} />)}
                </div>
              </div>
            ))}

            {isProcessing && (
              <div className="ai-chat-message ai-message">
                <div className="ai-message-avatar ai-avatar">AI</div>
                <div className="ai-message-content">
                  <div className="ai-typing-indicator">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions Bar */}
          {pendingSuggestions.length > 0 && (
            <div className="ai-suggestions-bar">
              <span className="suggestions-label">
                <SparkleIcon />
                AI Suggestions
              </span>
              <span className="suggestions-count">
                {pendingSuggestions.length} change{pendingSuggestions.length !== 1 ? 's' : ''}
              </span>
              <button className="ai-suggestion-reject-btn" onClick={onRejectAll}>
                <XIcon />
                Reject
              </button>
              <button className="ai-suggestion-accept-btn" onClick={onAcceptAll}>
                <CheckIcon />
                Accept
              </button>
            </div>
          )}

          {/* Input */}
          <div className="ai-chat-input-area">
            <div className="ai-chat-input-wrapper">
              <textarea
                ref={inputRef}
                className="ai-chat-input"
                placeholder="Tell AI what else needs to be changed..."
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                rows={1}
                disabled={isProcessing}
              />
              <button className="ai-chat-send-btn" onClick={handleSend} disabled={!inputValue.trim() || isProcessing}>
                <SendIcon />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Comments Tab */}
      {activeTab === 'comments' && (
        <div className="ai-comments-list">
          {comments.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--ai-text-muted)' }}>
              <MessageIcon />
              <p style={{ marginTop: 12, fontSize: 13 }}>
                No comments yet. Ask AI to review your document and add feedback.
              </p>
            </div>
          )}

          {comments
            .filter(c => !c.resolved)
            .map(comment => (
              <div key={comment.id} className="ai-comment-card">
                <div className="comment-header">
                  <span className="comment-author">{comment.author}</span>
                  <span className="comment-time">{formatTime(comment.timestamp)}</span>
                </div>
                {comment.context && <div className="comment-context">"{comment.context}"</div>}
                <div className="comment-body">{comment.text}</div>
                <div className="comment-actions">
                  <button onClick={() => onResolveComment(comment.id)} className="resolve-btn">
                    Resolve
                  </button>
                  <button>Reply</button>
                </div>
              </div>
            ))}

          {comments.filter(c => c.resolved).length > 0 && (
            <>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  textTransform: 'uppercase' as const,
                  letterSpacing: '0.05em',
                  color: 'var(--ai-text-muted)',
                  padding: '12px 0 4px',
                }}
              >
                Resolved ({comments.filter(c => c.resolved).length})
              </div>
              {comments
                .filter(c => c.resolved)
                .map(comment => (
                  <div key={comment.id} className="ai-comment-card" style={{ opacity: 0.6 }}>
                    <div className="comment-header">
                      <span className="comment-author">{comment.author}</span>
                      <span className="comment-time">{formatTime(comment.timestamp)}</span>
                    </div>
                    <div className="comment-body">{comment.text}</div>
                  </div>
                ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}
