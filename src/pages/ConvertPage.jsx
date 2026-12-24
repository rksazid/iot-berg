import { Link, Navigate, useParams } from 'react-router-dom'
import { serviceCatalog } from '../data/services'
import { PdfPlayground } from '../components/pdf/PdfPlayground'
import { MdPlayground } from '../components/pdf/MdPlayground'
import { DocxPlayground } from '../components/pdf/DocxPlayground'

const tools = [
  { key: 'html', label: 'HTML', Component: PdfPlayground },
  { key: 'markdown', label: 'Markdown', Component: MdPlayground },
  { key: 'docx', label: 'Word', Component: DocxPlayground },
]

export function ConvertPage() {
  const { tool } = useParams()

  if (tool && !tools.some((t) => t.key === tool)) {
    return <Navigate to="/convert/html" replace />
  }

  const current = tools.find((t) => t.key === tool) ?? tools[0]
  const service = serviceCatalog.find((s) => s.tool === current.key)
  const Playground = current.Component

  return (
    <div className="page page-tool">
      <header className="page-head">
        <h1>{service.name}</h1>
        <p>{service.description}</p>
        <nav className="tabs" aria-label="Converter formats">
          {tools.map((t) => (
            <Link key={t.key} to={`/convert/${t.key}`} aria-current={t.key === current.key ? 'page' : undefined}>
              {t.label}
            </Link>
          ))}
        </nav>
      </header>

      {/* key remounts the playground on tab change so each tool starts clean */}
      <Playground key={current.key} />

      <section className="tool-notes" aria-label={`About ${service.name}`}>
        <div>
          <h2>What it supports</h2>
          <ul>
            {service.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Where files go</h2>
          <dl>
            {service.endpoints.map((endpoint) => (
              <div key={endpoint.value}>
                <dt>{endpoint.name}</dt>
                <dd>{endpoint.value}</dd>
              </div>
            ))}
          </dl>
          <p>Files are converted in memory and not stored.</p>
        </div>
        <div>
          <h2>Need more?</h2>
          <p>For higher volume, a server of your own or custom fonts, talk to the team.</p>
          <a className="text-link" href="mailto:rksazid@gmail.com">Email the team lead</a>
        </div>
      </section>
    </div>
  )
}
