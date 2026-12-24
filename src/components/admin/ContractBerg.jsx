import { BERG, above, waterlineFor } from '../../lib/waterline'
import { formatCurrencyBDT } from '../../lib/numberToWords'

const RIDGES = ['39,0 53,17 47,44 34,38', '63,11 83,31 72,46 57,40', '13,24 21,30 26,48 8,44']
const KEELS = ['47,44 72,46 59,91 47,100', '8,44 26,48 30,85 11,63']
const toPath = (points) => points.map((point) => point.join(',')).join(' ')

/** Contract value as an iceberg. The area above the water is the share clients have paid. */
export function ContractBerg({ total, received, due }) {
  const share = total > 0 ? Math.min(1, received / total) : 0
  const line = waterlineFor(share)
  const percent = Math.round(share * 100)

  return (
    <figure
      className="berg"
      style={{ '--line': line / 100 }}
      role="img"
      aria-label={`${formatCurrencyBDT(received)} received, ${percent}% of ${formatCurrencyBDT(total)}. ${formatCurrencyBDT(due)} still due.`}
    >
      <div className="berg-sea" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <clipPath id="berg-dry"><polygon points={toPath(above(BERG, line))} /></clipPath>
          <clipPath id="berg-wet"><rect x="0" y={line} width="100" height="100" /></clipPath>
        </defs>
        <g clipPath="url(#berg-wet)">
          <polygon points={toPath(BERG)} fill="#1f6a8e" />
          {KEELS.map((points) => <polygon key={points} points={points} fill="#18587a" />)}
          {RIDGES.map((points) => <polygon key={points} points={points} fill="#2b7ba1" />)}
        </g>
        <g clipPath="url(#berg-dry)">
          <polygon points={toPath(BERG)} fill="#a9d3e3" />
          {KEELS.map((points) => <polygon key={points} points={points} fill="#94c4d7" />)}
          {RIDGES.map((points) => <polygon key={points} points={points} fill="#d3eaf2" />)}
        </g>
      </svg>
      <p className="berg-label is-dry"><span>Received, {percent}%</span><strong>{formatCurrencyBDT(received)}</strong></p>
      <p className="berg-label is-wet"><strong>{formatCurrencyBDT(due)}</strong><span>Still due</span></p>
    </figure>
  )
}
