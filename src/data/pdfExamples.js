// The same invoice stands in the home page hero, so opening the studio
// continues the example people have just seen.
export const starterTemplate = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Invoice 2187</title>
    <style>
      * { box-sizing: border-box; margin: 0; }
      body {
        padding: 48px;
        color: #0e1c27;
        font: 14px/1.5 'IBM Plex Sans', 'Segoe UI', Helvetica, Arial, sans-serif;
      }
      header { display: flex; justify-content: space-between; margin-bottom: 48px; }
      h1 { font-size: 28px; font-weight: 500; line-height: 1.2; }
      .muted { color: #5b6b77; }
      .right { text-align: right; }
      .to { margin-bottom: 40px; }
      table { width: 100%; border-collapse: collapse; }
      th, td { padding: 12px 0; border-bottom: 1px solid #dfe6ea; text-align: left; }
      th { color: #5b6b77; font-weight: 400; }
      td + td, th + th { text-align: right; font-variant-numeric: tabular-nums; }
      tfoot td { border-bottom: 0; padding-top: 20px; font-size: 18px; font-weight: 500; }
      .note { margin-top: 48px; }
    </style>
  </head>
  <body>
    <header>
      <div>
        <h1>Invoice 2187</h1>
        <p class="muted">Issued 6 October 2026</p>
      </div>
      <div class="right">
        <p>Rupsha Paper House</p>
        <p class="muted">Khulna, Bangladesh</p>
      </div>
    </header>

    <p class="muted">Billed to</p>
    <p class="to">Shapla Primary School</p>

    <table>
      <thead>
        <tr><th>Item</th><th>Qty</th><th>BDT</th></tr>
      </thead>
      <tbody>
        <tr><td>A4 paper, ream</td><td>40</td><td>18,000</td></tr>
        <tr><td>Exam booklet, 16 pages</td><td>600</td><td>21,000</td></tr>
        <tr><td>Attendance register</td><td>30</td><td>4,500</td></tr>
        <tr><td>Toner cartridge</td><td>6</td><td>25,200</td></tr>
        <tr><td>Delivery</td><td>1</td><td>1,500</td></tr>
      </tbody>
      <tfoot>
        <tr><td>Total</td><td></td><td>70,200</td></tr>
      </tfoot>
    </table>

    <p class="note muted">Please pay by 20 October 2026. Quote the invoice number with your transfer.</p>
  </body>
</html>`

export const headerTemplateExample = `<div style="width:100%;font-size:9px;padding:0 24px;color:#5b6b77;font-family:sans-serif;display:flex;justify-content:space-between;">
  <span>Invoice 2187</span>
  <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
</div>`

export const footerTemplateExample = `<div style="width:100%;font-size:9px;padding:0 24px;color:#5b6b77;font-family:sans-serif;text-align:center;">
  Rupsha Paper House, Khulna
</div>`
