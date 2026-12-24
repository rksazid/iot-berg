// A project's screenshot. pdf-lagbe has no interface, so it shows the request
// people actually send.
export function ProjectMedia({ project }) {
  if (project.image) {
    return (
      <div className="shot">
        <img src={project.image} alt={project.imageAlt} loading="lazy" />
      </div>
    )
  }

  return (
    <div className="shot shot-code">
      <pre>
        <span>POST</span> /api/v1/md-to-pdf{'\n'}
        <i>Content-Type: application/json</i>
        {'\n\n'}
        {'{\n  "markdown": "# Exam routine",\n  "format": "A4"\n}'}
        {'\n\n'}
        <span>200</span> <i>application/pdf</i>
      </pre>
    </div>
  )
}
