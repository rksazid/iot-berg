// The home page visual: one invoice standing in the water like the iceberg in
// the logo. Above the line it is the printed PDF, below it the HTML it is made
// of. The rows continue from one half to the other, and the same invoice is the
// starter template in the Document Studio.

const printedRows = [
  ['A4 paper, ream', '40', '18,000'],
  ['Exam booklet, 16 pages', '600', '21,000'],
  ['Attendance register', '30', '4,500'],
]

const source = [
  [2, 'tr'],
  [3, 'td', 'Toner cartridge'],
  [3, 'td', '6'],
  [3, 'td', '25,200'],
  [2, '/tr'],
  [2, 'tr'],
  [3, 'td', 'Delivery'],
  [3, 'td', '1'],
  [3, 'td', '1,500'],
  [2, '/tr'],
  [1, '/tbody'],
  [1, 'tfoot'],
  [2, 'tr'],
  [3, 'td', 'Total'],
  [3, 'td', '70,200'],
  [2, '/tr'],
]

export function InvoiceAboveWater() {
  return (
    <div className="berg-top">
      <svg className="berg-ice" viewBox="0 0 640 320" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 320 52 132v188Z" fill="#dbe7ee" />
        <path d="M52 132 120 320H52Z" fill="#c9dae4" />
        <path d="M520 320 596 24v296Z" fill="#dbe7ee" />
        <path d="M596 24l44 296h-44Z" fill="#c9dae4" />
      </svg>
      <div className="sheet" role="img" aria-label="Top half of a printed invoice, number 2187">
        <div className="sheet-head">
          <div>
            <p className="sheet-title">Invoice 2187</p>
            <p>Issued 6 October 2026</p>
          </div>
          <div className="sheet-from">
            <p>Rupsha Paper House</p>
            <p>Khulna, Bangladesh</p>
          </div>
        </div>
        <div className="sheet-to">
          <p>Billed to</p>
          <p>Shapla Primary School</p>
        </div>
        <div className="sheet-row sheet-labels">
          <span>Item</span>
          <span>Qty</span>
          <span>BDT</span>
        </div>
        {printedRows.map((row) => (
          <div className="sheet-row" key={row[0]}>
            {row.map((cell) => (
              <span key={cell}>{cell}</span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export function InvoiceBelowWater() {
  return (
    <div className="berg-bottom">
      <svg className="berg-ice" viewBox="0 0 640 400" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0h200l-40 400L60 170Z" fill="#0f4a69" />
        <path d="M200 0h230l-60 400H160Z" fill="#0c3f5b" />
        <path d="M430 0h210l-70 190-90 210H370Z" fill="#0a354e" />
      </svg>
      <pre className="sheet-source" role="img" aria-label="HTML source of the rest of the same invoice">
        {source.map(([depth, tag, text], index) => (
          <span key={index}>
            {'  '.repeat(depth - 1)}
            <i>{`<${tag}>`}</i>
            {text}
            {text && <i>{`</${tag}>`}</i>}
            {'\n'}
          </span>
        ))}
      </pre>
    </div>
  )
}
