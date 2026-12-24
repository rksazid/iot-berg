export const featuredProjects = [
  {
    id: 'dakhil-2012-khulna-alia',
    title: 'Dakhil 2012, Khulna Alia Madrasa',
    kind: 'Alumni portal and welfare fund',
    repoUrl: 'https://github.com/rksazid/dakhil-2012-khulna-alia',
    liveUrl: 'https://dakhil-2012-khulna-alia.vercel.app',
    image: '/projects/dakhil-2012.jpg',
    imageAlt: 'Dakhil 2012 home page in Bangla with the fund totals shown publicly',
    icon: '/projects/dakhil-2012-icon.png',
    summary:
      'A batch of madrasa classmates runs its welfare fund here. Collections, payouts and the balance are public, and members can find each other or a blood donor.',
    techStack: ['Next.js 16', 'React 19', 'TypeScript', 'Prisma', 'PostgreSQL', 'Tailwind CSS'],
    facts: [
      { label: 'Payments', value: 'bKash, Nagad, bank and cash' },
      { label: 'Exports', value: 'Excel and CSV' },
    ],
    highlights: [
      'Public totals for money collected, paid out and left in the fund',
      'Monthly ledger with one row per member, edited in place',
      'Payments wait in a queue until an admin approves them',
      'Member directory with a blood group filter for emergencies',
      'Forum and photo albums',
      'Change log that shows each record before and after an edit',
    ],
  },
  {
    id: 'easy-check-in',
    title: 'Easy Check-In',
    kind: 'Attendance by location',
    repoUrl: 'https://github.com/rksazid/easy-check-in',
    liveUrl: 'https://easy-check-in-app.vercel.app',
    docsUrl: 'https://github.com/rksazid/easy-check-in#documentation',
    image: '/projects/easy-check-in.png',
    imageAlt: 'Easy Check-In home screen with one large check in button and recent visits',
    icon: '/projects/easy-check-in-icon.png',
    summary:
      'Gyms, coworking spaces and offices use it to record who is there. Members tap once when they arrive, and admins get a daily summary in Slack.',
    techStack: ['Next.js 16', 'React 19', 'TypeScript', 'Better Auth', 'Drizzle', 'PostgreSQL', 'Leaflet'],
    facts: [
      { label: 'Works on', value: 'Web, installable, with an API for mobile apps' },
      { label: 'Location', value: 'Read only when you tap check in' },
    ],
    highlights: [
      'Check in with one tap when you are inside the place',
      'Separate roles for super admins, organization admins and members',
      'API for Flutter apps, with offline check-ins synced later',
      'Slack alerts for join requests and a daily attendance digest',
      'OpenStreetMap address search without an API key',
      'Forgotten visits close themselves after 12 hours',
    ],
  },
  {
    id: 'pdf-lagbe',
    title: 'pdf-lagbe',
    kind: 'Public PDF API',
    repoUrl: 'https://github.com/rksazid/pdf-lagbe',
    liveUrl: 'https://pdf-lagbe.onrender.com',
    summary:
      'The open source API behind our Document Studio. Send HTML, Markdown or a Word file in a POST request and get a PDF back.',
    techStack: ['Node.js', 'TypeScript', 'Express', 'Puppeteer', 'DOMPurify', 'Docker'],
    facts: [
      { label: 'Access', value: 'Free, no API key' },
      { label: 'Runs on', value: 'Render and Vercel' },
    ],
    highlights: [
      'Runs Chart.js, QR code scripts, Google Fonts and Tailwind before printing',
      'Markdown with tables, task lists and highlighted code',
      'Word files with their images and formatting',
      'HTML is sanitized and network calls are filtered',
      'Paper size, margins, scale, header and footer in the request',
      'Documents stay in memory and are not saved',
    ],
    hasApiDocs: true,
  },
  {
    id: 'quran-word-by-word',
    title: 'Al-Quran Word by Word',
    kind: 'Quran study app',
    liveUrl: 'https://quranwordbyword.onrender.com/',
    image: '/projects/quran-word-by-word.jpg',
    imageAlt: 'Surah Al-Fatihah with a Bengali meaning under each Arabic word',
    icon: '/projects/quran-icon.svg',
    summary:
      'Read the Quran with the meaning under every word, in Bengali or English. It works offline and keeps your place on your own device.',
    techStack: ['React', 'Service Workers', 'Web Audio API'],
    facts: [
      { label: 'Covers', value: 'All 30 juz' },
      { label: 'Translations', value: 'Bengali and English' },
    ],
    highlights: [
      'Meaning under each Arabic word',
      'Page by page reader with memorization tracking',
      'Installs as an app and reads offline',
      'No account and no tracking, bookmarks stay on the device',
      'Uthmani and Indo-Pak scripts, dark and light themes',
      'Dua collections, a tasbeeh counter and recitation audio',
    ],
  },
  {
    id: 'new-age-kids-school',
    title: 'New Age Kids School',
    kind: 'School site and admissions',
    liveUrl: 'https://newagekidsschool.com/',
    image: '/projects/new-age-kids-school.jpg',
    imageAlt: 'New Age Kids School notice page with admission sessions and fees',
    icon: '/projects/kids-school-icon.svg',
    summary:
      'An online school teaching Bangla, English and Arabic to children in Japan, Bangladesh and elsewhere. Families apply, get a batch and join lessons from one site.',
    techStack: ['Ruby on Rails', 'PostgreSQL', 'AWS S3', 'Bootstrap 5', 'Zoom API'],
    facts: [
      { label: 'Students', value: '350+' },
      { label: 'Batches', value: '90+' },
      { label: 'Teachers', value: '28' },
    ],
    highlights: [
      'Admission sessions with fees in USD, BDT, JPY and EUR',
      'Lesson times shown for both Japan and Bangladesh',
      'Teacher profiles',
      'Notices, photo galleries and a digital magazine',
      'Zoom links and orientation videos next to the schedule',
      'Homework and syllabus for each batch',
    ],
  },
  {
    id: 'riffats-classroom',
    title: "Riffat's Classroom",
    kind: 'English lessons for young learners',
    liveUrl: 'https://riffats-classroom.vercel.app/',
    image: '/projects/riffats-classroom.jpg',
    imageAlt: "Riffat's Classroom home page with today's grammar challenge",
    icon: '/projects/riffats-classroom-icon.svg',
    summary:
      'English teacher Riffat Nasrin runs her lessons here, with video explanations, worksheets and a new grammar challenge every day.',
    techStack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    facts: [
      { label: 'Daily challenge', value: 'Open to try without an account' },
      { label: 'For', value: 'Students and teachers' },
    ],
    highlights: [
      'Grammar topics in order, from sentence building to questions',
      'A timed daily challenge with streaks',
      'Teacher portal for lessons, courses and notices',
      'Timed quizzes and exam preparation',
    ],
  },
]

export const apiDocumentation = {
  serviceName: 'pdf-lagbe API',
  version: 'v1.2.0',
  githubUrl: 'https://github.com/rksazid/pdf-lagbe',
  baseUrlRender: 'https://pdf-lagbe.onrender.com',
  baseUrlVercel: 'https://pdf-lagbe.vercel.app',
  localUrl: 'http://localhost:3000',
  description:
    'An open source API that turns HTML, Markdown and Word files into PDF. Call it from any language that can send a POST request.',
  endpoints: [
    {
      id: 'html-to-pdf',
      method: 'POST',
      path: '/api/v1/html-to-pdf',
      title: 'HTML to PDF',
      description:
        'Prints an HTML document to PDF with headless Chromium. Scripts, web fonts and @page rules run first.',
      contentType: 'application/json',
      responseType: 'application/pdf',
      playgroundTool: 'html',
      params: [
        { name: 'html', type: 'string', required: true, default: '-', desc: 'Raw HTML markup or template string (max 2 MB).' },
        { name: 'format', type: 'string', required: false, default: '"A4"', desc: 'Paper format: "A4", "Letter", "A3", "Legal", "Tabloid".' },
        { name: 'landscape', type: 'boolean', required: false, default: 'false', desc: 'Render in landscape orientation.' },
        { name: 'margin', type: 'object', required: false, default: '1cm all sides', desc: 'Object specifying CSS margins: { top, right, bottom, left } (e.g. "12mm" or "0.5in").' },
        { name: 'printBackground', type: 'boolean', required: false, default: 'true', desc: 'Whether to render CSS background colors and images.' },
        { name: 'scale', type: 'number', required: false, default: '1.0', desc: 'Zoom/scale factor between 0.1 and 2.0.' },
        { name: 'displayHeaderFooter', type: 'boolean', required: false, default: 'false', desc: 'Display print header and footer templates.' },
        { name: 'headerTemplate', type: 'string', required: false, default: '-', desc: 'HTML snippet for page header (supports classes: date, title, pageNumber, totalPages).' },
        { name: 'footerTemplate', type: 'string', required: false, default: '-', desc: 'HTML snippet for page footer.' },
        { name: 'preferCSSPageSize', type: 'boolean', required: false, default: 'false', desc: 'Give precedence to @page size CSS declarations over the format option.' },
        { name: 'waitForSelector', type: 'string', required: false, default: '-', desc: 'CSS selector to wait for before capturing the PDF snapshot.' },
        { name: 'waitForTimeout', type: 'number', required: false, default: '-', desc: 'Additional delay in milliseconds (0 - 5000) for async charts or scripts to settle.' },
      ],
      curlSnippet: `curl -X POST https://pdf-lagbe.onrender.com/api/v1/html-to-pdf \\
  -H "Content-Type: application/json" \\
  -d '{
    "html": "<html><head><style>body{font-family:sans-serif;padding:32px;}h1{color:#0a5f94;}</style></head><body><h1>Invoice #INV-2026</h1><p>Amount: $1,450.00 USD</p></body></html>",
    "format": "A4",
    "landscape": false,
    "margin": { "top": "15mm", "right": "15mm", "bottom": "15mm", "left": "15mm" },
    "printBackground": true
  }' \\
  --output invoice.pdf`,
      jsSnippet: `// Node.js (fetch) or browser client
const response = await fetch('https://pdf-lagbe.onrender.com/api/v1/html-to-pdf', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    html: \`
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: Inter, sans-serif; padding: 2rem; color: #0f172a; }
            h1 { color: #0a5f94; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; }
          </style>
        </head>
        <body>
          <h1>Monthly report</h1>
          <p>Orders are up 12% on last month.</p>
        </body>
      </html>
    \`,
    format: 'A4',
    printBackground: true,
    scale: 1,
  }),
});

if (!response.ok) {
  throw new Error(\`Failed to generate PDF: \${response.statusText}\`);
}

const pdfBlob = await response.blob();
// In browser: window.open(URL.createObjectURL(pdfBlob));
// In Node.js: fs.writeFileSync('report.pdf', Buffer.from(await response.arrayBuffer()));`,
      pythonSnippet: `import requests

url = "https://pdf-lagbe.onrender.com/api/v1/html-to-pdf"
payload = {
    "html": """
    <html>
      <body style="font-family: sans-serif; padding: 30px;">
        <h1 style="color: #0a5f94;">Certificate of completion</h1>
        <p>Recipient: Rezaul Karim</p>
      </body>
    </html>
    """,
    "format": "A4",
    "printBackground": True,
    "margin": {"top": "1cm", "right": "1cm", "bottom": "1cm", "left": "1cm"}
}

response = requests.post(url, json=payload, headers={"Content-Type": "application/json"})

if response.status_code == 200:
    with open("certificate.pdf", "wb") as f:
        f.write(response.content)
    print("PDF saved")
else:
    print(f"Error {response.status_code}: {response.text}")`,
    },
    {
      id: 'md-to-pdf',
      method: 'POST',
      path: '/api/v1/md-to-pdf',
      title: 'Markdown to PDF',
      description:
        'Turns GitHub Flavored Markdown into a styled PDF, including tables, task lists, footnotes and highlighted code.',
      contentType: 'application/json',
      responseType: 'application/pdf',
      playgroundTool: 'markdown',
      params: [
        { name: 'markdown', type: 'string', required: true, default: '-', desc: 'Markdown source string (max 2 MB).' },
        { name: 'format', type: 'string', required: false, default: '"A4"', desc: 'Paper format: "A4", "Letter", "A3", "Legal", "Tabloid".' },
        { name: 'landscape', type: 'boolean', required: false, default: 'false', desc: 'Render in landscape orientation.' },
        { name: 'margin', type: 'object', required: false, default: '1cm all sides', desc: 'Object specifying margins: { top, right, bottom, left }.' },
        { name: 'printBackground', type: 'boolean', required: false, default: 'true', desc: 'Include background colors.' },
        { name: 'scale', type: 'number', required: false, default: '1.0', desc: 'Scale multiplier (0.1 - 2.0).' },
      ],
      curlSnippet: `curl -X POST https://pdf-lagbe.onrender.com/api/v1/md-to-pdf \\
  -H "Content-Type: application/json" \\
  -d '{
    "markdown": "# Technical Specification\\n\\n| Field | Type | Default |\\n|---|---|---|\\n| \`format\` | string | A4 |\\n\\n\`\`\`typescript\\ninterface ReportPayload {\\n  title: string;\\n  timestamp: number;\\n}\\n\`\`\`\\n\\n- [x] Draft written\\n- [ ] Reviewed",
    "format": "A4"
  }' \\
  --output specification.pdf`,
      jsSnippet: `const response = await fetch('https://pdf-lagbe.onrender.com/api/v1/md-to-pdf', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    markdown: \`
# Quarterly Changelog

## What changed
- **Backup server**: requests move to Vercel when Render fails.
- **Code blocks**: syntax highlighting added.

| Area | Status |
|------|--------|
| HTML | Released |
| Word | Released |
    \`,
    format: 'A4',
    margin: { top: '15mm', right: '15mm', bottom: '15mm', left: '15mm' }
  })
});

const pdfBlob = await response.blob();`,
      pythonSnippet: `import requests

url = "https://pdf-lagbe.onrender.com/api/v1/md-to-pdf"
payload = {
    "markdown": "# Meeting notes\\n\\n- Budget approved\\n- Next review in March",
    "format": "Letter"
}

res = requests.post(url, json=payload)
with open("blueprint.pdf", "wb") as f:
    f.write(res.content)`,
    },
    {
      id: 'docx-to-pdf',
      method: 'POST',
      path: '/api/v1/docx-to-pdf',
      title: 'Word to PDF',
      description:
        'Converts a .docx file of up to 5 MB and keeps its images, tables and text styles.',
      contentType: 'multipart/form-data',
      responseType: 'application/pdf',
      playgroundTool: 'docx',
      params: [
        { name: 'file', type: 'file (.docx)', required: true, default: '-', desc: 'Binary DOCX document file (max 5 MB).' },
        { name: 'format', type: 'string', required: false, default: '"A4"', desc: 'Optional output page size override.' },
        { name: 'landscape', type: 'string ("true"|"false")', required: false, default: '"false"', desc: 'Optional landscape orientation switch.' },
      ],
      curlSnippet: `curl -X POST https://pdf-lagbe.onrender.com/api/v1/docx-to-pdf \\
  -F "file=@annual-report.docx" \\
  -F "format=A4" \\
  --output annual-report.pdf`,
      jsSnippet: `const formData = new FormData();
formData.append('file', fileInput.files[0]);
formData.append('format', 'A4');

const response = await fetch('https://pdf-lagbe.onrender.com/api/v1/docx-to-pdf', {
  method: 'POST',
  body: formData,
});

const pdfBlob = await response.blob();`,
      pythonSnippet: `import requests

url = "https://pdf-lagbe.onrender.com/api/v1/docx-to-pdf"
files = {"file": open("contract.docx", "rb")}
data = {"format": "A4"}

response = requests.post(url, files=files, data=data)
with open("contract.pdf", "wb") as f:
    f.write(response.content)`,
    },
    {
      id: 'health-check',
      method: 'GET',
      path: '/health',
      title: 'Health check',
      description:
        'Reports whether the server and its browsers are up, how long it has been running and how much memory it uses.',
      contentType: 'none',
      responseType: 'application/json',
      playgroundTool: 'html',
      params: [],
      curlSnippet: `curl -X GET https://pdf-lagbe.onrender.com/health`,
      jsSnippet: `const status = await fetch('https://pdf-lagbe.onrender.com/health').then(r => r.json());
console.log('Engine status:', status);`,
      pythonSnippet: `import requests
res = requests.get("https://pdf-lagbe.onrender.com/health")
print(res.json())`,
    },
  ],
}
