import { Link } from 'react-router-dom'
import { serviceCatalog, stats } from '../data/services'
import { featuredProjects } from '../data/projects'
import { InvoiceAboveWater, InvoiceBelowWater } from '../components/HalfSunkInvoice'
import { PartnerList } from '../components/PartnerList'
import { ProjectMedia } from '../components/ProjectMedia'
import { Icon } from '../components/ui/Icon'

const fileHandling = [
  {
    title: 'Chromium does the printing',
    description:
      'Your page runs in a real browser first, so grid layouts, web fonts and Chart.js charts print the way they look on screen.',
  },
  {
    title: 'Files stay in memory',
    description:
      'A document is held in memory while it converts and dropped once the PDF is sent back. It is not written to disk or a database.',
  },
  {
    title: 'A second server stands by',
    description:
      'If the main server is down or busy, the studio sends the same file to a second one with another host.',
  },
]

const deliverySteps = [
  {
    title: 'Send',
    description: 'Post HTML, Markdown or a Word file, with the paper size, margins and scale you want.',
  },
  {
    title: 'Render',
    description: 'Chromium loads the document, runs its scripts and adds your header and footer.',
  },
  {
    title: 'Receive',
    description: 'The PDF comes back in the same response, ready to download, email or store.',
  },
]

const comparisonRows = [
  { key: 'reads', label: 'Reads' },
  { key: 'summary', label: 'Good for' },
  { key: 'limit', label: 'Limit' },
  { key: 'preview', label: 'Preview' },
  { key: 'controls', label: 'You control' },
]

const leadSkills =
  'Ruby on Rails, Java Spring Boot, AWS, microservices, Docker, PostgreSQL, React and Vue'

export function HomePage() {
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-sky">
          <div className="wrap hero-grid">
            <div className="hero-text">
              <h1>Web apps for schools and communities, and a free PDF converter</h1>
              <p>
                IoT-Berg is a software team led from Dhaka. We build and run portals, attendance apps and learning
                sites. Our open source converter turns HTML, Markdown and Word files into PDF.
              </p>
              <div className="actions">
                <Link className="button button-primary button-lg" to="/convert">
                  Open Document Studio
                </Link>
                <a className="button button-secondary button-lg" href="#projects">
                  See our projects
                </a>
              </div>
            </div>
            <InvoiceAboveWater />
          </div>
        </div>
        <div className="hero-water">
          <div className="wrap hero-grid">
            <dl className="hero-facts" aria-label="Converter limits">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt>{stat.label}</dt>
                  <dd className="fact-value">{stat.value}</dd>
                  <dd>{stat.desc}</dd>
                </div>
              ))}
            </dl>
            <InvoiceBelowWater />
          </div>
        </div>
      </section>

      <PartnerList />

      <section id="projects" className="wrap band">
        <div className="band-head">
          <h2 className="band-title">Projects people use today</h2>
          <Link className="text-link" to="/projects">
            All projects and API docs
            <Icon name="arrowRight" />
          </Link>
        </div>
        <div className="works">
          {featuredProjects.map((project) => (
            <article className="work" key={project.id}>
              <ProjectMedia project={project} />
              <div className="work-text">
                <h3>{project.title}</h3>
                <p className="muted">{project.kind}</p>
                <p>{project.summary}</p>
                <div className="links">
                  {project.hasApiDocs ? (
                    <>
                      <Link className="text-link" to="/projects?tab=api">API docs</Link>
                      <Link className="text-link" to="/convert">Try it</Link>
                    </>
                  ) : (
                    <>
                      <a className="text-link" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                        Visit site
                        <Icon name="arrowUpRight" />
                      </a>
                      <Link className="text-link" to={`/projects#${project.id}`}>Details</Link>
                    </>
                  )}
                  {project.repoUrl && (
                    <a className="text-link" href={project.repoUrl} target="_blank" rel="noopener noreferrer">
                      GitHub
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="architecture" className="wrap band split">
        <h2 className="band-title">What happens to a file you send us</h2>
        <dl className="ruled">
          {fileHandling.map((item) => (
            <div key={item.title}>
              <dt>{item.title}</dt>
              <dd>{item.description}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="wrap band">
        <h2 className="band-title">Three converters in one studio</h2>
        <div className="compare" role="table" aria-label="Converters compared">
          <div className="compare-row compare-head" role="row">
            <span role="columnheader" aria-label="Feature" />
            {serviceCatalog.map((service) => (
              <h3 role="columnheader" key={service.slug}>{service.name}</h3>
            ))}
          </div>
          {comparisonRows.map((row) => (
            <div className="compare-row" role="row" key={row.key}>
              <span role="rowheader">{row.label}</span>
              {serviceCatalog.map((service) => (
                <span role="cell" data-for={service.name} key={service.slug}>{service[row.key]}</span>
              ))}
            </div>
          ))}
          <div className="compare-row compare-open" role="row">
            <span role="rowheader" aria-label="Open" />
            {serviceCatalog.map((service) => (
              <span role="cell" key={service.slug}>
                <Link className="button button-secondary" to={`/convert/${service.tool}`}>
                  Open {service.name}
                </Link>
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap band">
        <h2 className="band-title">One request in, one PDF out</h2>
        <ol className="steps">
          {deliverySteps.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="leadership" className="wrap band lead">
        <img
          src="/team/rezaul-karim-portrait.jpg"
          alt="MD. Rezaul Karim in front of green hills"
          width="465"
          height="600"
          loading="lazy"
        />
        <div>
          <h2 className="band-title">MD. Rezaul Karim leads the team</h2>
          <p className="muted">Project manager and lead software engineer, Dhaka. Studied CSE at KUET.</p>
          <p>
            More than six years of building web platforms, microservices and document tools in production, now guiding
            the team from product engineering through to deployment.
          </p>
          <p className="muted">Works with {leadSkills}</p>
          <div className="actions">
            <a className="button button-secondary" href="https://rksazid.github.io/" target="_blank" rel="noopener noreferrer">
              View portfolio
              <Icon name="arrowUpRight" />
            </a>
            <a className="text-link" href="https://github.com/rksazid" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a className="text-link" href="https://www.linkedin.com/in/rksazid/" target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
          </div>
        </div>
      </section>

      <section className="sink">
        <div className="wrap sink-row">
          <div>
            <h2>Turn your first document into a PDF</h2>
            <p>Edit the sample invoice in the browser, or call the same converter from your own code.</p>
          </div>
          <div className="actions">
            <Link className="button button-light button-lg" to="/convert">
              Open Document Studio
            </Link>
            <Link className="button button-outline button-lg" to="/projects?tab=api">
              Read the API docs
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
