/**
 * AI Toolkit Editor - Full replica of the Tiptap AI Toolkit
 *
 * Features:
 * - Rich text editor with full formatting toolbar
 * - AI agent chat sidebar with streaming responses
 * - AI tools: tiptapRead, tiptapEdit, tiptapReadSelection
 * - Suggestion/diff review system (accept/reject, Google Docs-style)
 * - AI workflows: proofread, adjust text, insert content
 * - AI-powered bubble menu with context actions
 * - Comment/thread system with AI feedback
 * - Zoom controls
 * - Sleek, modern UI
 */

import './styles.scss'

import { TextAlign } from '@tiptap/extension-text-align'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import React, { useCallback, useRef, useState } from 'react'

import type { AIChatMessage, AIComment, AISuggestion } from './ai-engine.js'
import { runAdjustText, runAgent, runProofread, streamInsertContent } from './ai-engine.js'
import { AIActionsBar } from './AIActionsBar.jsx'
import { AIBubbleMenu } from './AIBubbleMenu.jsx'
import { AIChatSidebar } from './AIChatSidebar.jsx'
import { EditorToolbar } from './EditorToolbar.jsx'

// === Sample Document Content ===

const sampleContent = `
<h1>NIH R01 Research Grant Proposal</h1>

<h2>Project Title: Cognitive Enhancement Through Multimodal Intervention in Aging Populations</h2>

<p><strong>Principal Investigator:</strong> Dr. Sarah Chen, PhD</p>
<p><strong>Institution:</strong> [Institution A] — Neuroimaging Core</p>
<p><strong>Funding Mechanism:</strong> NIH R01 Research Grant</p>
<p><strong>Proposed Project Period:</strong> 24 months</p>
<p><strong>Direct Costs Requested:</strong> [To be determined]</p>

<h2>Abstract</h2>

<p>This research proposal investigates the synergistic effects of cognitive giaging interventions combining nueral plasticity-based training with physical exercise protocols and nutritional supplimentation. Our preliminary data suggests that multimodal approaches yield significantly greater improvements in executive function and memory consolidation compared to single-modality interventions.</p>

<p><strong>Keywords:</strong> Cognitive giaging, nueral plasticity, fMRI, EEG, cognitive trianang, physical exercise, nutritional supplimentation</p>

<h2>Specific Aims</h2>

<p>The overarching goal of this project is to develop and validate a comprehensive multimodal intervention protocol for cognitive enhancement in adults aged 60-85. We hypothesize that the combination of computerized cognitive training, structured aerobic exercise, and targeted nutritional supplementation will produce measurable improvements in both cognitive performance and neural biomarkers.</p>

<ul>
  <li><strong>Aim 1:</strong> Characterize baseline cognitive profiles and neural biomarkers in a cohort of 200 healthy older adults using standardized neuropsychological assessments and multimodal neuroimaging (fMRI, EEG).</li>
  <li><strong>Aim 2:</strong> Evaluate the efficacy of individual and combined intervention modalities on cognitive performance metrics over a 12-month period.</li>
  <li><strong>Aim 3:</strong> Identify neural correlates of intervention response using longitudinal neuroimaging data to establish predictive biomarkers of treatment efficacy.</li>
</ul>

<h2>Collaborating Institutions</h2>

<ul>
  <li>[Institution A] — Neuroimaging Core</li>
  <li>[Institution B] — Exercise Physiology Unit</li>
  <li>[Institution C] — Nutrition and Metabolm Laboratory</li>
</ul>

<h2>Contact Information</h2>

<p><strong>Email:</strong> <a href="mailto:tiptap@example.com">tiptap@example.com</a></p>
<p><strong>Phone:</strong> +1 777-9999-8888</p>
<p><strong>Address:</strong> Jl. Merpati No. 24, Kelurahan Menteng, Avendix 10340, Pluto</p>

<p><em>Colleague: Michael Balzary</em></p>
<p><em>Email: m.balzary@example.com</em></p>
<p><em>Phone: +1 555-0199-2345</em></p>
`

// === Extensions Configuration ===

const extensions = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    link: { openOnClick: false },
  }),
  TextAlign.configure({ types: ['heading', 'paragraph'] }),
]

// === Suggestions Preview Bar (defined before usage) ===

interface SuggestionsPreviewBarProps {
  suggestions: AISuggestion[]
  onAccept: (id: string) => void
  onReject: (id: string) => void
  onAcceptAll: () => void
  onRejectAll: () => void
}

const SuggestionsPreviewBar: React.FC<SuggestionsPreviewBarProps> = ({
  suggestions,
  onAccept: _onAccept,
  onReject: _onReject,
  onAcceptAll,
  onRejectAll,
}) => {
  const expandedIndex: number | null = null

  return (
    <div>
      <div className="ai-suggestions-bar">
        <span className="suggestions-label">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
          </svg>
          AI Suggestions
        </span>
        <span className="suggestions-count">
          {suggestions.length} change{suggestions.length !== 1 ? 's' : ''} pending
        </span>
        <button className="ai-suggestion-reject-btn" onClick={onRejectAll}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
          Reject
        </button>
        <button className="ai-suggestion-accept-btn" onClick={onAcceptAll}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 6L9 17l-5-5" />
          </svg>
          Accept
        </button>
        <button className="ai-suggestion-dismiss-btn" onClick={onRejectAll} title="Dismiss all">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Expanded suggestion detail */}
      {expandedIndex !== null && suggestions[expandedIndex] && (
        <div
          style={{
            padding: '10px 16px',
            background: 'var(--ai-bg)',
            borderTop: '1px solid var(--ai-border)',
            fontSize: 13,
          }}
        >
          <div style={{ display: 'flex', gap: 16, marginBottom: 8 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--ai-danger)', marginBottom: 4 }}>Original</div>
              <div
                style={{
                  padding: 8,
                  background: 'var(--ai-danger-light)',
                  borderRadius: 4,
                  textDecoration: 'line-through',
                }}
              >
                {suggestions[expandedIndex].originalText}
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--ai-success)', marginBottom: 4 }}>
                Suggested
              </div>
              <div style={{ padding: 8, background: 'var(--ai-success-light)', borderRadius: 4 }}>
                {suggestions[expandedIndex].newText}
              </div>
            </div>
          </div>
          {suggestions[expandedIndex].reason && (
            <div style={{ fontSize: 12, color: 'var(--ai-text-secondary)', fontStyle: 'italic' }}>
              {suggestions[expandedIndex].reason}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// === Main Component ===

export default function AIToolkitEditor() {
  // State
  const [messages, setMessages] = useState<AIChatMessage[]>([])
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([])
  const [comments, setComments] = useState<AIComment[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [activeTab, setActiveTab] = useState<'chat' | 'comments'>('chat')
  const [zoom, setZoom] = useState(100)
  const isAborted = useRef(false)

  // Editor setup
  const editor = useEditor({
    extensions,
    content: sampleContent,
    editorProps: {
      attributes: {
        'data-placeholder': 'Start writing or ask AI for help...',
      },
    },
  })

  // === Message Handling ===

  const addUserMessage = useCallback((text: string): AIChatMessage => {
    const msg: AIChatMessage = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      content: text,
      timestamp: Date.now(),
    }
    setMessages(prev => [...prev, msg])
    return msg
  }, [])

  const addAssistantMessage = useCallback((): AIChatMessage => {
    const msg: AIChatMessage = {
      id: `msg-${Date.now()}-assistant`,
      role: 'assistant',
      content: '',
      toolCalls: [],
      timestamp: Date.now(),
    }
    setMessages(prev => [...prev, msg])
    return msg
  }, [])

  const updateLastAssistantMessage = useCallback((updater: (msg: AIChatMessage) => AIChatMessage) => {
    setMessages(prev => {
      const newMessages = [...prev]
      for (let i = newMessages.length - 1; i >= 0; i -= 1) {
        if (newMessages[i].role === 'assistant') {
          newMessages[i] = updater(newMessages[i])
          break
        }
      }
      return newMessages
    })
  }, [])

  // === Send Chat Message (Agent Mode) ===

  const handleSendMessage = useCallback(
    async (text: string) => {
      if (!editor || isProcessing) {
        return
      }

      isAborted.current = false
      setIsProcessing(true)
      addUserMessage(text)
      addAssistantMessage()

      try {
        const generator = runAgent(text, {
          editor,
          onToolCall: tc => {
            updateLastAssistantMessage(msg => ({
              ...msg,
              toolCalls: [...(msg.toolCalls || []), tc],
            }))
          },
          onSuggestion: sug => {
            setSuggestions(prev => [...prev, sug])
          },
          onComment: comment => {
            setComments(prev => [...prev, comment])
          },
        })

        // eslint-disable-next-line no-restricted-syntax
        for await (const event of generator) {
          if (isAborted.current) {
            break
          }

          switch (event.type) {
            case 'text':
              updateLastAssistantMessage(msg => ({
                ...msg,
                content: event.data as string,
              }))
              break
            case 'tool_call':
              updateLastAssistantMessage(msg => {
                const toolCall = event.data as {
                  id: string
                  name: string
                  input: Record<string, unknown>
                  output?: string
                  status: string
                }
                const existing = msg.toolCalls?.findIndex(tc => tc.id === toolCall.id) ?? -1
                const newToolCalls = [...(msg.toolCalls || [])]
                if (existing >= 0) {
                  newToolCalls[existing] = toolCall as any
                } else {
                  newToolCalls.push(toolCall as any)
                }
                return { ...msg, toolCalls: newToolCalls }
              })
              break
            case 'suggestion':
              setSuggestions(prev => [...prev, event.data as AISuggestion])
              break
            case 'comment':
              setComments(prev => [...prev, event.data as AIComment])
              setActiveTab('comments')
              break
            default:
              break
          }
        }
      } catch (err) {
        console.error('Agent error:', err)
        updateLastAssistantMessage(msg => ({
          ...msg,
          content: `${msg.content}\n\n[An error occurred while processing your request.]`,
        }))
      } finally {
        setIsProcessing(false)
      }
    },
    [editor, isProcessing, addUserMessage, addAssistantMessage, updateLastAssistantMessage],
  )

  // === Proofread Workflow ===

  const handleProofread = useCallback(async () => {
    if (!editor || isProcessing) {
      return
    }

    setIsProcessing(true)
    addUserMessage('Proofread my document')
    addAssistantMessage()

    try {
      let statusText = ''
      const generator = runProofread(editor)

      // eslint-disable-next-line no-restricted-syntax
      for await (const event of generator) {
        switch (event.type) {
          case 'status': {
            statusText = event.data as string
            const currentStatus = statusText
            updateLastAssistantMessage(msg => ({ ...msg, content: currentStatus }))
            break
          }
          case 'suggestion':
            setSuggestions(prev => [...prev, { ...(event.data as AISuggestion), status: 'pending', from: 0, to: 0 }])
            break
          case 'done': {
            const result = event.data as { count: number }
            if (result.count > 0) {
              updateLastAssistantMessage(msg => ({
                ...msg,
                content: `Proofreading complete! Found ${result.count} issue(s). Review the suggestions in the bar below to accept or reject changes.`,
                toolCalls: [
                  {
                    id: `tc-proof-${Date.now()}`,
                    name: 'tiptapEdit',
                    input: { mode: 'proofread' },
                    output: `Applied ${result.count} correction(s) as suggestions`,
                    status: 'completed' as const,
                  },
                ],
              }))
            } else {
              updateLastAssistantMessage(msg => ({
                ...msg,
                content: 'Proofreading complete! No issues found. Your document looks great!',
              }))
            }
            break
          }
          default:
            break
        }
      }
    } catch (err) {
      console.error('Proofread error:', err)
    } finally {
      setIsProcessing(false)
    }
  }, [editor, isProcessing, addUserMessage, addAssistantMessage, updateLastAssistantMessage])

  // === Adjust Text Workflow ===

  const handleAdjustText = useCallback(
    async (instruction: string) => {
      if (!editor || isProcessing) {
        return
      }

      setIsProcessing(true)
      addUserMessage(`Adjust text: ${instruction}`)
      addAssistantMessage()

      try {
        const generator = runAdjustText(editor, instruction)

        // eslint-disable-next-line no-restricted-syntax
        for await (const event of generator) {
          switch (event.type) {
            case 'status':
              updateLastAssistantMessage(msg => ({ ...msg, content: event.data as string }))
              break
            case 'result': {
              const result = event.data as { original: string; adjusted: string }
              updateLastAssistantMessage(msg => ({
                ...msg,
                content: `Text adjusted! Here's what changed:\n\n**Original:** "${result.original.substring(0, 100)}..."\n\n**Adjusted:** "${result.adjusted.substring(0, 100)}..."`,
                toolCalls: [
                  {
                    id: `tc-adjust-${Date.now()}`,
                    name: 'tiptapReadSelection',
                    input: {},
                    output: 'Read selected text',
                    status: 'completed' as const,
                  },
                  {
                    id: `tc-adjust-${Date.now()}-2`,
                    name: 'tiptapEdit',
                    input: { instruction },
                    output: 'Text adjusted successfully',
                    status: 'completed' as const,
                  },
                ],
              }))

              // Add as suggestion
              setSuggestions(prev => [
                ...prev,
                {
                  id: `sug-adjust-${Date.now()}`,
                  type: 'replace',
                  originalText: result.original.substring(0, 200),
                  newText: result.adjusted.substring(0, 200),
                  reason: instruction,
                  from: 0,
                  to: 0,
                  status: 'pending',
                },
              ])
              break
            }
            default:
              break
          }
        }
      } catch (err) {
        console.error('Adjust error:', err)
      } finally {
        setIsProcessing(false)
      }
    },
    [editor, isProcessing, addUserMessage, addAssistantMessage, updateLastAssistantMessage],
  )

  // === Add Comment ===

  const handleAddComment = useCallback(async () => {
    if (!editor || isProcessing) {
      return
    }
    handleSendMessage('Review my document and add comments with feedback')
  }, [editor, isProcessing, handleSendMessage])

  // === Insert Content Workflow ===

  const handleInsertContent = useCallback(
    async (prompt: string) => {
      if (!editor || isProcessing) {
        return
      }

      setIsProcessing(true)
      addUserMessage(`Insert: ${prompt}`)
      addAssistantMessage()

      try {
        let accumulated = ''
        const generator = streamInsertContent(editor, prompt)

        updateLastAssistantMessage(msg => ({
          ...msg,
          content: 'Generating content...',
          toolCalls: [
            {
              id: `tc-insert-${Date.now()}`,
              name: 'tiptapEdit',
              input: { type: 'insert', prompt },
              status: 'running' as const,
            },
          ],
        }))

        // eslint-disable-next-line no-restricted-syntax
        for await (const event of generator) {
          if (event.type === 'chunk') {
            accumulated += event.data
            const currentAccumulated = accumulated
            updateLastAssistantMessage(msg => ({
              ...msg,
              content: `Streaming content:\n\n${currentAccumulated}`,
            }))
          } else if (event.type === 'done') {
            // Insert into editor
            editor.chain().focus().insertContent(`<p>${event.data}</p>`).run()

            const finalAccumulated = accumulated
            updateLastAssistantMessage(msg => ({
              ...msg,
              content: `Content inserted successfully!\n\n${finalAccumulated}`,
              toolCalls: [
                {
                  id: `tc-insert-${Date.now()}`,
                  name: 'tiptapEdit',
                  input: { type: 'insert', prompt },
                  output: `Inserted ${finalAccumulated.length} characters`,
                  status: 'completed' as const,
                },
              ],
            }))
          }
        }
      } catch (err) {
        console.error('Insert error:', err)
      } finally {
        setIsProcessing(false)
      }
    },
    [editor, isProcessing, addUserMessage, addAssistantMessage, updateLastAssistantMessage],
  )

  // === Justify Edit ===

  const handleJustifyEdit = useCallback(async () => {
    if (!editor || isProcessing) {
      return
    }
    handleSendMessage('Explain and justify the recent edits made to this document')
  }, [editor, isProcessing, handleSendMessage])

  // === Suggestion Management ===

  const handleAcceptSuggestion = useCallback(
    (id: string) => {
      setSuggestions(prev =>
        prev.map(s => {
          if (s.id === id && s.status === 'pending') {
            // Apply the edit to the document
            if (editor && s.originalText && s.newText) {
              const content = editor.getHTML()
              const updated = content.replace(s.originalText, s.newText)
              if (updated !== content) {
                editor.commands.setContent(updated)
              }
            }
            return { ...s, status: 'accepted' as const }
          }
          return s
        }),
      )
    },
    [editor],
  )

  const handleRejectSuggestion = useCallback((id: string) => {
    setSuggestions(prev => prev.map(s => (s.id === id ? { ...s, status: 'rejected' as const } : s)))
  }, [])

  const handleAcceptAll = useCallback(() => {
    const pending = suggestions.filter(s => s.status === 'pending')
    if (!editor || pending.length === 0) {
      return
    }

    let content = editor.getHTML()
    // eslint-disable-next-line no-restricted-syntax
    for (const s of pending) {
      if (s.originalText && s.newText) {
        content = content.replace(s.originalText, s.newText)
      }
    }
    editor.commands.setContent(content)
    setSuggestions(prev => prev.map(s => (s.status === 'pending' ? { ...s, status: 'accepted' as const } : s)))
  }, [editor, suggestions])

  const handleRejectAll = useCallback(() => {
    setSuggestions(prev => prev.map(s => (s.status === 'pending' ? { ...s, status: 'rejected' as const } : s)))
  }, [])

  // === Comment Management ===

  const handleResolveComment = useCallback((id: string) => {
    setComments(prev => prev.map(c => (c.id === id ? { ...c, resolved: true } : c)))
  }, [])

  // === Bubble Menu AI Action ===

  const handleBubbleAIAction = useCallback(
    (action: string, instruction?: string) => {
      if (action === 'proofread') {
        handleProofread()
      } else if (action === 'adjust' && instruction) {
        handleAdjustText(instruction)
      } else if (action === 'improve' && instruction) {
        handleAdjustText(instruction)
      } else if (action === 'summarize') {
        handleSendMessage('Summarize the selected text')
      }
    },
    [handleProofread, handleAdjustText, handleSendMessage],
  )

  return (
    <div className="ai-toolkit-app">
      {/* Editor Panel */}
      <div className="ai-editor-panel">
        {/* Formatting Toolbar */}
        <EditorToolbar editor={editor} zoom={zoom} onZoomChange={setZoom} />

        {/* AI Actions Bar */}
        <AIActionsBar
          editor={editor}
          onProofread={handleProofread}
          onAdjustText={handleAdjustText}
          onAddComment={handleAddComment}
          onInsertContent={handleInsertContent}
          onJustifyEdit={handleJustifyEdit}
          isProcessing={isProcessing}
        />

        {/* Editor */}
        <div className="ai-editor-content" style={{ fontSize: `${zoom}%` }}>
          <EditorContent editor={editor} />
        </div>

        {/* Suggestions Bar */}
        {suggestions.filter(s => s.status === 'pending').length > 0 && (
          <SuggestionsPreviewBar
            suggestions={suggestions.filter(s => s.status === 'pending')}
            onAccept={handleAcceptSuggestion}
            onReject={handleRejectSuggestion}
            onAcceptAll={handleAcceptAll}
            onRejectAll={handleRejectAll}
          />
        )}

        {/* Bubble Menu */}
        {editor && <AIBubbleMenu editor={editor} onAIAction={handleBubbleAIAction} isProcessing={isProcessing} />}
      </div>

      {/* AI Chat Sidebar */}
      <AIChatSidebar
        messages={messages}
        suggestions={suggestions}
        comments={comments}
        isProcessing={isProcessing}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onSendMessage={handleSendMessage}
        onAcceptSuggestion={handleAcceptSuggestion}
        onRejectSuggestion={handleRejectSuggestion}
        onAcceptAll={handleAcceptAll}
        onRejectAll={handleRejectAll}
        onResolveComment={handleResolveComment}
      />
    </div>
  )
}
