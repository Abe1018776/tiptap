/**
 * SVG Icons for the AI Toolkit Editor
 * Clean, minimal icon set
 */

import React from 'react'

// Helper to create icon components
const icon = (path: string, viewBox = '0 0 24 24') => {
  const Icon: React.FC<{ className?: string }> = ({ className }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={path} />
    </svg>
  )
  return Icon
}

const filledIcon = (children: React.ReactNode, viewBox = '0 0 24 24') => {
  const Icon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={viewBox} className={className}>
      {children}
    </svg>
  )
  return Icon
}

// Formatting icons
export const BoldIcon = icon('M6 4h8a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z M6 12h9a4 4 0 0 1 4 4 4 4 0 0 1-4 4H6z')
export const ItalicIcon = icon('M19 4h-9 M14 20H5 M15 4L9 20')
export const StrikeIcon = icon('M16 4H9a3 3 0 0 0-3 3v0a3 3 0 0 0 3 3h6a3 3 0 0 1 3 3v0a3 3 0 0 1-3 3H8 M4 12h16')
export const UnderlineIcon = icon('M6 3v7a6 6 0 0 0 6 6 6 6 0 0 0 6-6V3 M4 21h16')
export const CodeIcon = icon('M16 18l6-6-6-6 M8 6l-6 6 6 6')

// Block icons
export const HeadingIcon = icon('M6 4v16 M18 4v16 M6 12h12')
export const ListIcon = icon('M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01')
export const OrderedListIcon = icon('M10 6h11 M10 12h11 M10 18h11 M4 6h1v4 M4 10h2 M6 18H4c0-1 2-2 2-3s-1-1.5-2-1')
export const QuoteIcon = icon(
  'M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V21z M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3z',
)
export const CodeBlockIcon = icon('M4 17l6-6-6-6 M12 19h8')
export const HorizontalRuleIcon = icon('M5 12h14')

// Action icons
export const UndoIcon = icon('M3 7v6h6 M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6.69 3L3 13')
export const RedoIcon = icon('M21 7v6h-6 M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6.69 3L21 13')

// AI icons
export const SparkleIcon = filledIcon(
  <>
    <path
      d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </>,
)

export const WandIcon = icon(
  'M15 4V2 M15 16v-2 M8 9h2 M20 9h2 M17.8 11.8L19 13 M17.8 6.2L19 5 M11.8 11.8L13 13 M11.8 6.2L13 5 M15 9m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0 M3 21l9-9',
)

export const CheckIcon = icon('M20 6L9 17l-5-5')
export const XIcon = icon('M18 6L6 18 M6 6l12 12')
export const SendIcon = icon('M22 2L11 13 M22 2l-7 20-4-9-9-4z')
export const MessageIcon = icon('M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z')
export const SearchIcon = icon('M11 17.25a6.25 6.25 0 1 1 0-12.5 6.25 6.25 0 0 1 0 12.5z M16 16l4.5 4.5')
export const ToolIcon = icon(
  'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z',
)
export const FileTextIcon = icon(
  'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8',
)
export const EditIcon = icon(
  'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7 M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z',
)
export const CopyIcon = icon(
  'M20 9h-9a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2z M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1',
)

// Navigation icons
export const ChevronDownIcon = icon('M6 9l6 6 6-6')
export const ChevronRightIcon = icon('M9 18l6-6-6-6')
export const SidebarIcon = icon('M19 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2z M9 3v18')
export const PlusIcon = icon('M12 5v14 M5 12h14')
export const MinusIcon = icon('M5 12h14')

// Align icons
export const AlignLeftIcon = icon('M17 10H3 M21 6H3 M21 14H3 M17 18H3')
export const AlignCenterIcon = icon('M18 10H6 M21 6H3 M21 14H3 M18 18H6')
export const AlignRightIcon = icon('M21 10H7 M21 6H3 M21 14H3 M21 18H7')
export const AlignJustifyIcon = icon('M21 10H3 M21 6H3 M21 14H3 M21 18H3')

// Link
export const LinkIcon = icon(
  'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71 M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
)
