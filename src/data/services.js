import { configuredEndpoints } from '../config/pdfService'

export const serviceCatalog = [
  {
    slug: 'html-to-pdf',
    tool: 'html',
    name: 'HTML to PDF',
    summary: 'Invoices, reports and certificates you already build as web pages.',
    description: 'Write or paste HTML, check the preview, then print it to PDF with Chromium.',
    reads: 'HTML, CSS and JavaScript',
    limit: '2 MB of source',
    preview: 'Live, beside the editor',
    controls: 'Paper, margins, scale, header and footer',
    endpoints: configuredEndpoints,
    highlights: [
      'CSS grid, flexbox and print styles',
      'Chart.js, canvas, SVG and web fonts',
      'Wait for a selector or a delay before printing',
      'Header and footer templates with page numbers',
    ],
  },
  {
    slug: 'md-to-pdf',
    tool: 'markdown',
    name: 'Markdown to PDF',
    summary: 'Runbooks, release notes and specs kept as plain text.',
    description: 'Write GitHub Flavored Markdown on the left and see the document on the right.',
    reads: 'GitHub Flavored Markdown',
    limit: '2 MB of source',
    preview: 'Live, scrolls with the editor',
    controls: 'Paper, margins, scale, header and footer',
    endpoints: configuredEndpoints,
    highlights: [
      'Tables, task lists and strikethrough',
      'Highlighted code blocks',
      'Preview that scrolls with the editor',
      'Margins, orientation and scale',
    ],
  },
  {
    slug: 'docx-to-pdf',
    tool: 'docx',
    name: 'DOCX to PDF',
    summary: 'Agreements, letters and forms that arrive as Word files.',
    description: 'Drop in a Word document and get a PDF with its tables, images and styles.',
    reads: 'Word .docx files',
    limit: '5 MB per file',
    preview: 'None, converts directly',
    controls: 'Paper and orientation',
    endpoints: configuredEndpoints,
    highlights: [
      'Tables, images and paragraph styles',
      'File size and type checked before upload',
      'Paper size and orientation can be changed',
    ],
  },
]

export const stats = [
  { value: '3', label: 'input formats', desc: 'HTML, Markdown and Word' },
  { value: '5', label: 'paper sizes', desc: 'A4, A3, Letter, Legal and Tabloid' },
  { value: '5 MB', label: 'largest Word file', desc: '2 MB for HTML and Markdown' },
  { value: '2', label: 'servers', desc: 'The second takes over if the first fails' },
]
