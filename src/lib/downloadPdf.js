import { generatePdf } from './pdfClient'
import { compileReceiptHtml } from './receiptPdfCompiler'

/** Prints an HTML document on A4 with pdf-lagbe and saves the result. */
export async function downloadPdf(html, filename) {
  const { blob } = await generatePdf({
    endpointMode: 'auto',
    apiPath: 'html-to-pdf',
    payload: {
      html,
      format: 'A4',
      printBackground: true,
      margin: { top: '8mm', right: '10mm', bottom: '8mm', left: '10mm' },
    },
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export async function downloadReceipt(receipt) {
  const html = await compileReceiptHtml(receipt, window.location.origin)
  await downloadPdf(html, `Receipt-${receipt.receiptNumber || receipt.id}.pdf`)
}
