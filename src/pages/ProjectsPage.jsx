import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { featuredProjects, apiDocumentation } from '../data/projects'
import { ProjectMedia } from '../components/ProjectMedia'
import { Icon } from '../components/ui/Icon'

const languages = [
  { key: 'curl', label: 'cURL' },
  { key: 'js', label: 'JavaScript' },
  { key: 'python', label: 'Python' },
]

export function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { hash } = useLocation()
  const activeTab = searchParams.get('tab') === 'api' ? 'api' : 'showcase'

  const [selectedEndpointId, setSelectedEndpointId] = useState('html-to-pdf')
  const [activeLang, setActiveLang] = useState('curl')
  const [copied, setCopied] = useState(false)

  const selectedEndpoint =
    apiDocumentation.endpoints.find((ep) => ep.id === selectedEndpointId) ||
    apiDocumentation.endpoints[0]

  // The project list renders after the route changes, so jump to a linked one here.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  const handleTabChange = (tab) => setSearchParams(tab === 'api' ? { tab: 'api' } : {})

  const getCodeSnippet = () => {
    if (activeLang === 'js') return selectedEndpoint.jsSnippet
    if (activeLang === 'python') return selectedEndpoint.pythonSnippet
    return selectedEndpoint.curlSnippet
  }

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(getCodeSnippet())
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (e) {
      console.warn('Clipboard write failed', e)
    }
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1>{activeTab === 'api' ? 'pdf-lagbe API' : 'Projects'}</h1>
        <p>
          {activeTab === 'api'
            ? 'Turn HTML, Markdown and Word files into PDF with one POST request. It is free and needs no API key, with rate limits for fair use.'
            : 'Sites, apps and one public API that we built and keep running.'}
        </p>
        <div className="tabs" role="tablist" aria-label="Projects and API">
          <button type="button" role="tab" aria-selected={activeTab === 'showcase'} onClick={() => handleTabChange('showcase')}>
            Projects <span className="count">{featuredProjects.length}</span>
          </button>
          <button type="button" role="tab" aria-selected={activeTab === 'api'} onClick={() => handleTabChange('api')}>
            API docs
          </button>
        </div>
      </header>

      {activeTab === 'showcase' && (
        <div className="cases">
          {featuredProjects.map((project) => (
            <article className="case" id={project.id} key={project.id}>
              <ProjectMedia project={project} />
              <div className="case-text">
                <h2>{project.title}</h2>
                <p className="muted">{project.kind}</p>
                <p>{project.summary}</p>
                <dl className="facts">
                  {project.facts.map((fact) => (
                    <div key={fact.label}>
                      <dt>{fact.label}</dt>
                      <dd>{fact.value}</dd>
                    </div>
                  ))}
                  <div>
                    <dt>Built with</dt>
                    <dd>{project.techStack.join(', ')}</dd>
                  </div>
                </dl>
                <div className="actions">
                  {project.hasApiDocs ? (
                    <>
                      <button type="button" className="button button-secondary" onClick={() => handleTabChange('api')}>
                        Read the API docs
                      </button>
                      <Link className="text-link" to="/convert">Try it</Link>
                    </>
                  ) : (
                    <a className="button button-secondary" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                      Visit site
                      <Icon name="arrowUpRight" />
                    </a>
                  )}
                  {project.docsUrl && (
                    <a className="text-link" href={project.docsUrl} target="_blank" rel="noopener noreferrer">Docs</a>
                  )}
                  {project.repoUrl && (
                    <a className="text-link" href={project.repoUrl} target="_blank" rel="noopener noreferrer">GitHub</a>
                  )}
                </div>
              </div>
              <ul className="case-points">
                {project.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}

      {activeTab === 'api' && (
        <div className="docs">
          <aside className="docs-side">
            <nav aria-label="API endpoints">
              {apiDocumentation.endpoints.map((ep) => (
                <button
                  key={ep.id}
                  type="button"
                  aria-current={ep.id === selectedEndpoint.id ? 'true' : undefined}
                  onClick={() => setSelectedEndpointId(ep.id)}
                >
                  <span className="method">{ep.method}</span>
                  {ep.title}
                </button>
              ))}
            </nav>
            <dl className="docs-hosts">
              <div>
                <dt>On Render</dt>
                <dd>{apiDocumentation.baseUrlRender}</dd>
              </div>
              <div>
                <dt>On Vercel</dt>
                <dd>{apiDocumentation.baseUrlVercel}</dd>
              </div>
            </dl>
            <a className="text-link" href={apiDocumentation.githubUrl} target="_blank" rel="noopener noreferrer">
              Source on GitHub
              <Icon name="arrowUpRight" />
            </a>
          </aside>

          <section className="docs-main">
            <div className="docs-title">
              <div>
                <h2>{selectedEndpoint.title}</h2>
                <p>{selectedEndpoint.description}</p>
              </div>
              <Link className="button button-secondary" to={`/convert/${selectedEndpoint.playgroundTool || 'html'}`}>
                Try in the studio
              </Link>
            </div>

            <dl className="facts">
              <div>
                <dt>Path</dt>
                <dd><code>{selectedEndpoint.method} {selectedEndpoint.path}</code></dd>
              </div>
              <div>
                <dt>You send</dt>
                <dd><code>{selectedEndpoint.contentType}</code></dd>
              </div>
              <div>
                <dt>You get</dt>
                <dd><code>{selectedEndpoint.responseType}</code></dd>
              </div>
            </dl>

            <div className="snippet">
              <div className="snippet-bar">
                <div className="snippet-langs">
                  {languages.map((language) => (
                    <button
                      key={language.key}
                      type="button"
                      aria-pressed={activeLang === language.key}
                      onClick={() => setActiveLang(language.key)}
                    >
                      {language.label}
                    </button>
                  ))}
                </div>
                <button type="button" onClick={handleCopyCode}>
                  <Icon name={copied ? 'check' : 'copy'} />
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre tabIndex={0} aria-label="Example request">
                <code>{getCodeSnippet()}</code>
              </pre>
            </div>

            {selectedEndpoint.params && selectedEndpoint.params.length > 0 && (
              <div className="docs-params">
                <h3>Request fields</h3>
                <div className="params-table-scroller">
                  <table className="params-table">
                    <thead>
                      <tr>
                        <th>Field</th>
                        <th>Type</th>
                        <th>Required</th>
                        <th>Default</th>
                        <th>Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedEndpoint.params.map((param) => (
                        <tr key={param.name}>
                          <td>
                            <code className="param-name">{param.name}</code>
                          </td>
                          <td>
                            <span className="param-type">{param.type}</span>
                          </td>
                          <td>
                            {param.required ? (
                              'Yes'
                            ) : (
                              'No'
                            )}
                          </td>
                          <td>
                            <code className="param-default">{param.default}</code>
                          </td>
                          <td className="param-desc">{param.desc}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
