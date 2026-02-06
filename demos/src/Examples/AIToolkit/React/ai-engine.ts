/**
 * AI Engine - Simulates AI agent capabilities for the Tiptap AI Toolkit replica
 *
 * Implements the core AI tools: tiptapRead, tiptapEdit, tiptapReadSelection
 * Plus workflows: proofread, adjust text, insert content, add comments
 */

import type { Editor } from '@tiptap/core'

// === Types ===

export interface AIChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  toolCalls?: AIToolCall[]
  timestamp: number
}

export interface AIToolCall {
  id: string
  name: string
  input: Record<string, unknown>
  output?: string
  status: 'pending' | 'running' | 'completed' | 'error'
}

export interface AISuggestion {
  id: string
  type: 'replace' | 'insert' | 'delete'
  from: number
  to: number
  originalText: string
  newText: string
  reason?: string
  status: 'pending' | 'accepted' | 'rejected'
}

export interface AIComment {
  id: string
  text: string
  context: string
  from: number
  to: number
  author: string
  timestamp: number
  resolved: boolean
}

// === AI Tools Implementation ===

export function tiptapRead(editor: Editor, from: number = 0, chunkSize: number = 32000): string {
  const doc = editor.getHTML()
  return doc.substring(from, from + chunkSize)
}

export function tiptapReadSelection(editor: Editor): { text: string; html: string; from: number; to: number } | null {
  const { from, to } = editor.state.selection
  if (from === to) {
    return null
  }

  const text = editor.state.doc.textBetween(from, to, ' ')
  const slice = editor.state.doc.slice(from, to)
  let html = ''
  slice.content.forEach(node => {
    html += node.textContent
  })

  return { text, html, from, to }
}

export function tiptapEdit(
  editor: Editor,
  operations: Array<{ type: 'replace'; from: number; to: number; content: string }>,
): void {
  const tr = editor.state.tr
  let offset = 0

  // eslint-disable-next-line no-restricted-syntax
  for (const op of operations) {
    if (op.type === 'replace') {
      const from = op.from + offset
      const to = op.to + offset
      const node = editor.state.schema.text(op.content)
      tr.replaceWith(from, to, node)
      offset += op.content.length - (op.to - op.from)
    }
  }

  editor.view.dispatch(tr)
}

// === Simulated AI Response Generator ===

const delay = (ms: number) =>
  new Promise<void>(resolve => {
    setTimeout(resolve, ms)
  })

// eslint-disable-next-line no-restricted-syntax
async function* streamText(text: string, speed: number = 20): AsyncGenerator<string> {
  const words = text.split(' ')
  for (let i = 0; i < words.length; i += 1) {
    yield (i === 0 ? '' : ' ') + words[i]
    // eslint-disable-next-line no-await-in-loop
    await delay(speed + Math.random() * speed)
  }
}

// === Proofread Engine ===

interface ProofreadResult {
  original: string
  corrected: string
  from: number
  to: number
  reason: string
}

function findProofreadIssues(text: string): ProofreadResult[] {
  const issues: ProofreadResult[] = []

  // Common typos and corrections
  const corrections: Array<[RegExp, string, string]> = [
    [/\bteh\b/gi, 'the', 'Corrected common typo "teh" to "the"'],
    [/\brecieve\b/gi, 'receive', 'Fixed spelling: "recieve" → "receive"'],
    [/\boccured\b/gi, 'occurred', 'Fixed spelling: "occured" → "occurred"'],
    [/\bseperately\b/gi, 'separately', 'Fixed spelling: "seperately" → "separately"'],
    [/\bneccessary\b/gi, 'necessary', 'Fixed spelling: "neccessary" → "necessary"'],
    [/\baccommodate\b/gi, 'accommodate', 'Fixed spelling'],
    [/\buntill\b/gi, 'until', 'Fixed spelling: "untill" → "until"'],
    [/\bwich\b/gi, 'which', 'Fixed spelling: "wich" → "which"'],
    [/\bthier\b/gi, 'their', 'Fixed spelling: "thier" → "their"'],
    [/\balot\b/gi, 'a lot', 'Fixed: "alot" should be two words "a lot"'],
    [/\bneural plasticity\b/gi, 'neural plasticity', 'Correct term maintained'],
    [/\bgiaging\b/gi, 'aging', 'Fixed spelling: "giaging" → "aging"'],
    [/\bnueral\b/gi, 'neural', 'Fixed spelling: "nueral" → "neural"'],
    [/\btrianang\b/gi, 'training', 'Fixed spelling: "trianang" → "training"'],
    [/\bsupplementation\b/gi, 'supplementation', 'Correct spelling maintained'],
    [/\bsupplimentation\b/gi, 'supplementation', 'Fixed spelling: "supplimentation" → "supplementation"'],
    [/\bMetabolm\b/g, 'Metabolism', 'Fixed spelling: "Metabolm" → "Metabolism"'],
    [/\bAvendix\b/g, 'Appendix', 'Fixed: "Avendix" → "Appendix" (likely intended)'],
  ]

  // eslint-disable-next-line no-restricted-syntax
  for (const [pattern, replacement, reason] of corrections) {
    // Reset lastIndex
    pattern.lastIndex = 0
    let match = pattern.exec(text)
    while (match !== null) {
      if (match[0] !== replacement) {
        issues.push({
          original: match[0],
          corrected: replacement,
          from: match.index,
          to: match.index + match[0].length,
          reason,
        })
      }
      match = pattern.exec(text)
    }
  }

  return issues
}

// === Helper functions (defined before usage) ===

function makeMoreFormal(text: string): string {
  return text
    .replace(/\bdon't\b/gi, 'do not')
    .replace(/\bcan't\b/gi, 'cannot')
    .replace(/\bwon't\b/gi, 'will not')
    .replace(/\bit's\b/gi, 'it is')
    .replace(/\bI'm\b/gi, 'I am')
    .replace(/\bwe're\b/gi, 'we are')
    .replace(/\bthey're\b/gi, 'they are')
    .replace(/\bkinda\b/gi, 'somewhat')
    .replace(/\bgonna\b/gi, 'going to')
    .replace(/\bwanna\b/gi, 'want to')
    .replace(/\bgotta\b/gi, 'have to')
    .replace(/\bget\b/gi, 'obtain')
    .replace(/\bbig\b/gi, 'substantial')
    .replace(/\bgood\b/gi, 'excellent')
}

function makeMoreCasual(text: string): string {
  return text
    .replace(/\bdo not\b/gi, "don't")
    .replace(/\bcannot\b/gi, "can't")
    .replace(/\bwill not\b/gi, "won't")
    .replace(/\bIt is\b/gi, "It's")
    .replace(/\bFurthermore\b/gi, 'Also')
    .replace(/\bHowever\b/gi, 'But')
    .replace(/\bTherefore\b/gi, 'So')
    .replace(/\butilize\b/gi, 'use')
    .replace(/\bobtain\b/gi, 'get')
    .replace(/\bsubstantial\b/gi, 'big')
    .replace(/\bexcellent\b/gi, 'great')
}

function makeConcise(text: string): string {
  return text
    .replace(/\bin order to\b/gi, 'to')
    .replace(/\bat this point in time\b/gi, 'now')
    .replace(/\bdue to the fact that\b/gi, 'because')
    .replace(/\bin the event that\b/gi, 'if')
    .replace(/\bfor the purpose of\b/gi, 'for')
    .replace(/\bit is important to note that\b/gi, '')
    .replace(/\bas a matter of fact\b/gi, '')
    .replace(/\bbasically\b/gi, '')
    .replace(/\bactually\b/gi, '')
    .replace(/\breally\b/gi, '')
    .replace(/  +/g, ' ')
    .trim()
}

function expandText(text: string): string {
  const sentences = text.split('. ').filter(s => s.trim())
  if (sentences.length <= 1) {
    return `${text} This point deserves further elaboration and consideration in the broader context.`
  }

  const expanded = sentences.map((s, i) => {
    if (i === Math.floor(sentences.length / 2)) {
      return `${s}. It is worth noting that this has significant implications`
    }
    return s
  })

  return expanded.join('. ')
}

function generalAdjust(text: string, _instruction: string): string {
  // Generic text improvement
  return text.replace(/  +/g, ' ').replace(/\.\./g, '.').trim()
}

// === AI Workflow Functions ===

// eslint-disable-next-line no-restricted-syntax
export async function* runProofread(
  editor: Editor,
): AsyncGenerator<{ type: 'status' | 'suggestion' | 'done'; data: unknown }> {
  const text = editor.state.doc.textContent
  yield { type: 'status', data: 'Reading document...' }
  // eslint-disable-next-line no-await-in-loop
  await delay(500)

  yield { type: 'status', data: 'Analyzing text for errors...' }
  // eslint-disable-next-line no-await-in-loop
  await delay(800)

  const issues = findProofreadIssues(text)

  if (issues.length === 0) {
    yield { type: 'status', data: 'No issues found! Document looks great.' }
    yield { type: 'done', data: { count: 0 } }
    return
  }

  yield { type: 'status', data: `Found ${issues.length} issue(s). Applying corrections...` }
  // eslint-disable-next-line no-await-in-loop
  await delay(300)

  // eslint-disable-next-line no-restricted-syntax
  for (const issue of issues) {
    yield {
      type: 'suggestion',
      data: {
        id: `proof-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type: 'replace',
        originalText: issue.original,
        newText: issue.corrected,
        reason: issue.reason,
      } as Partial<AISuggestion>,
    }
    // eslint-disable-next-line no-await-in-loop
    await delay(200)
  }

  yield { type: 'done', data: { count: issues.length } }
}

// eslint-disable-next-line no-restricted-syntax
export async function* runAdjustText(
  editor: Editor,
  instruction: string,
): AsyncGenerator<{ type: 'status' | 'result' | 'done'; data: unknown }> {
  const selection = tiptapReadSelection(editor)

  yield { type: 'status', data: 'Reading selected text...' }
  // eslint-disable-next-line no-await-in-loop
  await delay(400)

  const targetText = selection ? selection.text : editor.state.doc.textContent.substring(0, 500)

  yield { type: 'status', data: `Adjusting text: "${instruction}"...` }
  // eslint-disable-next-line no-await-in-loop
  await delay(600)

  let adjustedText = targetText

  // Simulate different adjustments
  const lowerInstruction = instruction.toLowerCase()
  if (lowerInstruction.includes('formal') || lowerInstruction.includes('professional')) {
    adjustedText = makeMoreFormal(targetText)
  } else if (lowerInstruction.includes('casual') || lowerInstruction.includes('friendly')) {
    adjustedText = makeMoreCasual(targetText)
  } else if (lowerInstruction.includes('concise') || lowerInstruction.includes('shorter')) {
    adjustedText = makeConcise(targetText)
  } else if (
    lowerInstruction.includes('expand') ||
    lowerInstruction.includes('longer') ||
    lowerInstruction.includes('elaborate')
  ) {
    adjustedText = expandText(targetText)
  } else {
    adjustedText = generalAdjust(targetText, instruction)
  }

  yield { type: 'result', data: { original: targetText, adjusted: adjustedText } }
  yield { type: 'done', data: null }
}

// === AI Chat Agent Helper Functions (defined before usage) ===

function generateAIComments(content: string): AIComment[] {
  const comments: AIComment[] = []
  const now = Date.now()

  if (content.length > 100) {
    comments.push({
      id: `comment-${now}-1`,
      text: 'Consider adding a more descriptive introduction to set the context for the reader.',
      context: `${content.substring(0, 60)}...`,
      from: 0,
      to: 60,
      author: 'AI Assistant',
      timestamp: now,
      resolved: false,
    })
  }

  if (content.length > 300) {
    comments.push({
      id: `comment-${now}-2`,
      text: 'This section could benefit from more concrete examples or data points to support the claims.',
      context: `${content.substring(100, 160)}...`,
      from: 100,
      to: 160,
      author: 'AI Assistant',
      timestamp: now + 1000,
      resolved: false,
    })
  }

  if (content.length > 500) {
    comments.push({
      id: `comment-${now}-3`,
      text: 'Consider breaking this into smaller paragraphs for better readability.',
      context: `${content.substring(300, 360)}...`,
      from: 300,
      to: 360,
      author: 'AI Assistant',
      timestamp: now + 2000,
      resolved: false,
    })
  }

  return comments
}

function extractKeyPhrases(content: string): string[] {
  const words = content
    .toLowerCase()
    .split(/\W+/)
    .filter(w => w.length > 4)
  const freq: Record<string, number> = {}
  // eslint-disable-next-line no-restricted-syntax
  for (const w of words) {
    freq[w] = (freq[w] || 0) + 1
  }

  return Object.entries(freq)
    .filter(([, count]) => count > 1)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 10)
    .map(([word]) => word)
}

function categorizeContent(content: string): string {
  const lower = content.toLowerCase()
  if (lower.includes('research') || lower.includes('study') || lower.includes('hypothesis')) {
    return 'a research document or academic paper'
  }
  if (lower.includes('meeting') || lower.includes('agenda') || lower.includes('minutes')) {
    return 'meeting notes or an agenda'
  }
  if (lower.includes('proposal') || lower.includes('budget') || lower.includes('project')) {
    return 'a project proposal or plan'
  }
  if (lower.includes('dear') || lower.includes('sincerely') || lower.includes('regards')) {
    return 'a formal letter or correspondence'
  }
  return 'a general document or article'
}

function generateSummary(content: string): string {
  const words = content.split(/\s+/)
  const wordCount = words.length
  const sentences = content.split(/[.!?]+/).filter(s => s.trim())

  if (wordCount < 20) {
    return '**Summary:** The document is very short and contains a brief statement.'
  }

  const keyPhrases = extractKeyPhrases(content)

  let summary = `**Document Summary**\n\n`
  summary += `This document contains approximately ${wordCount} words across ${sentences.length} sentences. `

  if (keyPhrases.length > 0) {
    summary += `Key topics include: ${keyPhrases.slice(0, 5).join(', ')}. `
  }

  summary += `\n\nThe document appears to be ${categorizeContent(content)}.`

  return summary
}

// === AI Chat Agent ===

interface AgentContext {
  editor: Editor
  onToolCall?: (toolCall: AIToolCall) => void
  onSuggestion?: (suggestion: AISuggestion) => void
  onComment?: (comment: AIComment) => void
}

const agentResponses: Record<string, string> = {
  proofread: "I'll proofread your document and highlight any spelling or grammar issues I find.",
  edit: "I'll make those edits for you. Let me read the document first to understand the context.",
  summarize: "Here's a summary of your document based on the key points I identified.",
  improve: "I'll suggest improvements to make the text clearer and more engaging.",
  translate: "I'll translate the selected text while preserving the formatting.",
  comment: "I've added my feedback as comments on the relevant sections.",
  format: "I'll help restructure the document for better readability.",
  default: 'I understand your request. Let me analyze the document and work on that for you.',
}

function getResponseForIntent(message: string): { intent: string; response: string } {
  const lower = message.toLowerCase()

  if (lower.includes('proofread') || lower.includes('spell') || lower.includes('grammar')) {
    return { intent: 'proofread', response: agentResponses.proofread }
  }
  if (lower.includes('edit') || lower.includes('change') || lower.includes('replace') || lower.includes('fix')) {
    return { intent: 'edit', response: agentResponses.edit }
  }
  if (lower.includes('summarize') || lower.includes('summary') || lower.includes('tldr')) {
    return { intent: 'summarize', response: agentResponses.summarize }
  }
  if (lower.includes('improve') || lower.includes('better') || lower.includes('enhance')) {
    return { intent: 'improve', response: agentResponses.improve }
  }
  if (lower.includes('translate')) {
    return { intent: 'translate', response: agentResponses.translate }
  }
  if (lower.includes('comment') || lower.includes('feedback') || lower.includes('review')) {
    return { intent: 'comment', response: agentResponses.comment }
  }
  if (lower.includes('format') || lower.includes('restructure') || lower.includes('organize')) {
    return { intent: 'format', response: agentResponses.format }
  }

  return { intent: 'default', response: agentResponses.default }
}

// eslint-disable-next-line no-restricted-syntax
export async function* runAgent(
  message: string,
  ctx: AgentContext,
): AsyncGenerator<{ type: 'text' | 'tool_call' | 'suggestion' | 'comment' | 'done'; data: unknown }> {
  const { intent, response } = getResponseForIntent(message)

  // Stream the initial response
  const words = response.split(' ')
  let accumulated = ''
  for (let i = 0; i < words.length; i += 1) {
    accumulated += (i === 0 ? '' : ' ') + words[i]
    yield { type: 'text', data: accumulated }
    // eslint-disable-next-line no-await-in-loop
    await delay(30 + Math.random() * 30)
  }

  // Execute tool calls based on intent
  if (intent === 'proofread') {
    const readToolCall: AIToolCall = {
      id: `tc-${Date.now()}-1`,
      name: 'tiptapRead',
      input: { from: 0 },
      status: 'running',
    }
    yield { type: 'tool_call', data: readToolCall }
    await delay(500)

    const docContent = tiptapRead(ctx.editor)
    readToolCall.output = `Read ${docContent.length} characters from document`
    readToolCall.status = 'completed'
    yield { type: 'tool_call', data: readToolCall }
    await delay(300)

    // Run proofread
    const text = ctx.editor.state.doc.textContent
    const issues = findProofreadIssues(text)

    if (issues.length > 0) {
      const editToolCall: AIToolCall = {
        id: `tc-${Date.now()}-2`,
        name: 'tiptapEdit',
        input: { operations: issues.map(i => ({ type: 'replace', find: i.original, replace: i.corrected })) },
        status: 'running',
      }
      yield { type: 'tool_call', data: editToolCall }
      await delay(400)

      // eslint-disable-next-line no-restricted-syntax
      for (const issue of issues) {
        yield {
          type: 'suggestion',
          data: {
            id: `sug-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: 'replace',
            originalText: issue.original,
            newText: issue.corrected,
            reason: issue.reason,
            from: 0,
            to: 0,
            status: 'pending',
          } as AISuggestion,
        }
        // eslint-disable-next-line no-await-in-loop
        await delay(150)
      }

      editToolCall.output = `Applied ${issues.length} corrections`
      editToolCall.status = 'completed'
      yield { type: 'tool_call', data: editToolCall }

      // Final message
      let finalMsg = `${accumulated}\n\nI found and corrected ${issues.length} issue(s):`
      // eslint-disable-next-line no-restricted-syntax
      for (const issue of issues) {
        finalMsg += `\n- "${issue.original}" → "${issue.corrected}" (${issue.reason})`
      }
      yield { type: 'text', data: finalMsg }
    } else {
      const finalMsg = `${accumulated}\n\nGreat news! I didn't find any spelling or grammar issues in your document.`
      yield { type: 'text', data: finalMsg }
    }
  } else if (intent === 'comment') {
    const readToolCall: AIToolCall = {
      id: `tc-${Date.now()}-1`,
      name: 'tiptapRead',
      input: { from: 0 },
      status: 'running',
    }
    yield { type: 'tool_call', data: readToolCall }
    await delay(600)
    readToolCall.status = 'completed'
    readToolCall.output = 'Document read successfully'
    yield { type: 'tool_call', data: readToolCall }
    await delay(300)

    // Generate comments based on content
    const content = ctx.editor.state.doc.textContent
    const comments: AIComment[] = generateAIComments(content)

    // eslint-disable-next-line no-restricted-syntax
    for (const comment of comments) {
      yield { type: 'comment', data: comment }
      // eslint-disable-next-line no-await-in-loop
      await delay(300)
    }

    const finalMsg = `${accumulated}\n\nI've added ${comments.length} comment(s) with feedback on your document.`
    yield { type: 'text', data: finalMsg }
  } else if (intent === 'summarize') {
    const readToolCall: AIToolCall = {
      id: `tc-${Date.now()}-1`,
      name: 'tiptapRead',
      input: { from: 0 },
      status: 'running',
    }
    yield { type: 'tool_call', data: readToolCall }
    await delay(500)
    readToolCall.status = 'completed'
    yield { type: 'tool_call', data: readToolCall }
    await delay(200)

    const content = ctx.editor.state.doc.textContent
    const summary = generateSummary(content)
    const finalMsg = `${accumulated}\n\n${summary}`
    yield { type: 'text', data: finalMsg }
  } else if (intent === 'edit') {
    const selectionTool: AIToolCall = {
      id: `tc-${Date.now()}-1`,
      name: 'tiptapReadSelection',
      input: {},
      status: 'running',
    }
    yield { type: 'tool_call', data: selectionTool }
    await delay(400)

    const selection = tiptapReadSelection(ctx.editor)
    if (selection) {
      selectionTool.output = `Selected text: "${selection.text.substring(0, 100)}..."`
    } else {
      selectionTool.output = 'No text selected'
    }
    selectionTool.status = 'completed'
    yield { type: 'tool_call', data: selectionTool }

    const finalMsg = `${accumulated}\n\nI've analyzed the content. Select specific text and tell me what changes you'd like to make, or describe the edit you want to apply.`
    yield { type: 'text', data: finalMsg }
  } else {
    // Generic response with document reading
    const readToolCall: AIToolCall = {
      id: `tc-${Date.now()}-1`,
      name: 'tiptapRead',
      input: { from: 0 },
      status: 'running',
    }
    yield { type: 'tool_call', data: readToolCall }
    await delay(600)
    readToolCall.status = 'completed'
    readToolCall.output = 'Document analyzed successfully'
    yield { type: 'tool_call', data: readToolCall }

    const finalMsg = `${accumulated}\n\nI've read and analyzed the document. What specific changes would you like me to make?`
    yield { type: 'text', data: finalMsg }
  }

  yield { type: 'done', data: null }
}

// === Custom Component Streaming (simulated) ===

// eslint-disable-next-line no-restricted-syntax
export async function* streamInsertContent(
  _editor: Editor,
  prompt: string,
): AsyncGenerator<{ type: 'chunk' | 'done'; data: string }> {
  const responses: Record<string, string> = {
    paragraph:
      'The advancement of technology continues to reshape our understanding of the world. From artificial intelligence to quantum computing, these innovations are opening new frontiers in science, medicine, and human creativity.',
    list: '- Improved efficiency in document editing\n- Real-time AI-powered suggestions\n- Seamless collaboration features\n- Advanced content analysis\n- Smart formatting assistance',
    heading: 'Key Findings and Recommendations',
    conclusion:
      'In conclusion, the integration of AI-powered tools into the content creation workflow represents a significant step forward. By combining human creativity with machine intelligence, we can achieve results that neither could accomplish alone.',
    default:
      'AI-powered document editing combines the precision of machine learning with the nuance of human intent. The toolkit enables real-time editing, intelligent suggestions, and automated formatting, all while maintaining the creative control that authors need.',
  }

  const lower = prompt.toLowerCase()
  let text = responses.default
  if (lower.includes('list') || lower.includes('bullet')) {
    text = responses.list
  } else if (lower.includes('heading') || lower.includes('title')) {
    text = responses.heading
  } else if (lower.includes('conclusion') || lower.includes('closing')) {
    text = responses.conclusion
  } else if (lower.includes('paragraph') || lower.includes('text')) {
    text = responses.paragraph
  }

  // Stream token by token
  // eslint-disable-next-line no-restricted-syntax
  for await (const chunk of streamText(text, 25)) {
    yield { type: 'chunk', data: chunk }
  }
  yield { type: 'done', data: text }
}
