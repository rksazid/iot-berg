import { useEffect, useState } from 'react'
import { workOrderStore } from '../lib/workOrderStore'
import { Icon } from './ui/Icon'

const activeOnly = (partners) => partners.filter((partner) => partner.active !== false)

function initialsOf(name) {
  return (name || 'IB')
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

export function PartnerList() {
  const [partners, setPartners] = useState(() => activeOnly(workOrderStore.getPartners()))

  useEffect(() => {
    let mounted = true
    workOrderStore.syncFromCloud().then(({ partners: synced }) => {
      if (mounted && Array.isArray(synced)) setPartners(activeOnly(synced))
    })
    return () => {
      mounted = false
    }
  }, [])

  if (!partners.length) return null

  return (
    <section id="trusted-partners" className="wrap band">
      <h2 className="band-title">Who we work with</h2>
      <ul className="partners">
        {partners.map((partner) => {
          const logo = partner.logoUrl || partner.logoDataUrl
          return (
            <li className="partner" key={partner.id}>
              <span className="partner-mark">
                {logo ? (
                  <img
                    src={logo}
                    alt=""
                    loading="lazy"
                    onError={(event) => {
                      if (partner.logoDataUrl && event.currentTarget.src !== partner.logoDataUrl) {
                        event.currentTarget.src = partner.logoDataUrl
                      }
                    }}
                  />
                ) : (
                  initialsOf(partner.name)
                )}
              </span>
              <div>
                <h3>{partner.name}</h3>
                <p className="muted">{partner.title}</p>
                {partner.quote && <p>{partner.quote}</p>}
                {partner.websiteUrl && (
                  <a className="text-link" href={partner.websiteUrl} target="_blank" rel="noopener noreferrer">
                    Visit site
                    <Icon name="arrowUpRight" />
                  </a>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
