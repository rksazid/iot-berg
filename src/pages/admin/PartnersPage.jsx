import { useState, useEffect } from 'react'
import { workOrderStore } from '../../lib/workOrderStore'
import { optimizeImage } from '../../lib/imageOptimizer'
import { uploadToVercelBlob } from '../../lib/blobStorage'
import { useAuth } from '../../context/AuthContext'
import { Icon } from '../../components/ui/Icon'
import { Dialog, Field, IconButton, ImageUpload, PageHead, Status, Table } from '../../components/admin/ui'

const CATEGORIES = ['Enterprise Client', 'Institutional Partner', 'EdTech LMS', 'Community Portal', 'Technology Partner']

export function PartnersPage() {
  const { hasRole } = useAuth()
  const [partners, setPartners] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editingPartner, setEditingPartner] = useState(null)

  const [name, setName] = useState('')
  const [title, setTitle] = useState('')
  const [quote, setQuote] = useState('')
  const [websiteUrl, setWebsiteUrl] = useState('')
  const [category, setCategory] = useState('Enterprise Client')
  const [sortOrder, setSortOrder] = useState(1)
  const [active, setActive] = useState(true)
  const [logoUrl, setLogoUrl] = useState('')
  const [logoDataUrl, setLogoDataUrl] = useState('')
  const [logoStats, setLogoStats] = useState(null)

  const [isOptimizing, setIsOptimizing] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    loadPartners()
    workOrderStore.syncFromCloud().then(({ partners: synced }) => {
      if (Array.isArray(synced)) {
        setPartners([...synced].sort((a, b) => (Number(a.sortOrder) || 99) - (Number(b.sortOrder) || 99)))
      }
    })
  }, [])

  const loadPartners = () => {
    setPartners(workOrderStore.getPartners())
  }

  const handleOpenAdd = () => {
    setEditingPartner(null)
    setName('')
    setTitle('')
    setQuote('')
    setWebsiteUrl('')
    setCategory('Enterprise Client')
    setSortOrder(partners.length + 1)
    setActive(true)
    setLogoUrl('')
    setLogoDataUrl('')
    setLogoStats(null)
    setShowModal(true)
  }

  const handleOpenEdit = (partner) => {
    setEditingPartner(partner)
    setName(partner.name || '')
    setTitle(partner.title || '')
    setQuote(partner.quote || '')
    setWebsiteUrl(partner.websiteUrl || '')
    setCategory(partner.category || 'Enterprise Client')
    setSortOrder(partner.sortOrder != null ? partner.sortOrder : 1)
    setActive(partner.active !== false)
    setLogoUrl(partner.logoUrl || partner.logoDataUrl || '')
    setLogoDataUrl(partner.logoDataUrl || '')
    setLogoStats(null)
    setShowModal(true)
  }

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsOptimizing(true)
    try {
      let dataUrl = ''
      let contentType = 'image/png'

      try {
        const optimized = await optimizeImage(file, {
          maxWidth: 400,
          maxHeight: 240,
          outputType: 'image/png',
          trimWhitespace: false,
        })
        dataUrl = optimized.dataUrl
        setLogoStats({
          originalSize: Math.round(optimized.originalSizeBytes / 1024),
          optimizedSize: Math.round(optimized.sizeBytes / 1024),
          reduction: optimized.reductionPercent,
        })
      } catch (err) {
        console.warn('Logo optimization fallback:', err)
        contentType = file.type || 'image/png'
        dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = (ev) => resolve(ev.target.result)
          reader.onerror = () => reject(new Error('Failed to read image file'))
          reader.readAsDataURL(file)
        })
      }

      setLogoDataUrl(dataUrl)
      setLogoUrl(dataUrl)

      setIsUploading(true)
      const uploadRes = await uploadToVercelBlob({
        filename: `partner-logo-${Date.now()}.png`,
        base64Data: dataUrl,
        contentType,
      })
      if (uploadRes?.url) {
        setLogoUrl(uploadRes.url)
      }
    } catch (err) {
      console.error('Partner logo upload failed:', err)
      alert(`Logo not uploaded: ${err.message}`)
    } finally {
      setIsOptimizing(false)
      setIsUploading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSaving(true)
    try {
      await workOrderStore.savePartnerAsync({
        ...(editingPartner ? { id: editingPartner.id } : {}),
        name: name.trim(),
        title: title.trim(),
        quote: quote.trim(),
        websiteUrl: websiteUrl.trim(),
        category,
        sortOrder: Number(sortOrder) || 1,
        active,
        logoUrl: logoUrl || logoDataUrl || null,
        logoDataUrl: logoDataUrl || (logoUrl && logoUrl.startsWith('data:') ? logoUrl : null),
      })
      setShowModal(false)
      loadPartners()
    } catch (err) {
      console.error('Failed to save partner:', err)
      alert(`Partner not saved: ${err.message}`)
    } finally {
      setIsSaving(false)
    }
  }

  const handleToggleActive = async (partner) => {
    try {
      await workOrderStore.savePartnerAsync({
        ...partner,
        active: partner.active === false,
      })
    } catch (err) {
      alert(`Partner not updated: ${err.message}`)
    }
    loadPartners()
  }

  const handleDelete = async (id, partnerName) => {
    if (confirm(`Remove ${partnerName} from the home page?`)) {
      try {
        await workOrderStore.deletePartnerAsync(id)
      } catch (err) {
        alert(`Partner not removed: ${err.message}`)
      }
      loadPartners()
    }
  }

  const busy = isOptimizing ? 'Preparing the logo' : isUploading ? 'Uploading the logo' : null
  const canEdit = hasRole(['admin', 'manager'])

  return (
    <>
      <PageHead
        title="Partners"
        actions={
          <>
            <a href="/#trusted-partners" target="_blank" rel="noopener noreferrer" className="button button-secondary">
              See them on the home page
            </a>
            {canEdit && (
              <button type="button" className="button button-primary" onClick={handleOpenAdd}><Icon name="plus" />Add partner</button>
            )}
          </>
        }
      >
        Clients listed on the home page, in this order
      </PageHead>

      <Table
        label="Partners"
        rows={partners}
        empty="No partners yet"
        columns={[
          {
            head: 'Partner',
            className: 'is-lead',
            cell: (partner) => {
              const src = partner.logoUrl || partner.logoDataUrl
              return (
                <div className="partner-cell">
                  <span className="partner-mark">
                    {src ? (
                      <img
                        src={src}
                        alt=""
                        onError={(e) => {
                          if (partner.logoDataUrl && e.currentTarget.src !== partner.logoDataUrl) {
                            e.currentTarget.src = partner.logoDataUrl
                          }
                        }}
                      />
                    ) : (
                      (partner.name || 'IB').slice(0, 2).toUpperCase()
                    )}
                  </span>
                  <span>
                    <span className="strong">{partner.name}</span>
                    <span className="sub">{partner.title}</span>
                  </span>
                </div>
              )
            },
          },
          { head: 'Quote', className: 'is-wide', cell: (partner) => partner.quote || <span className="sub">None</span> },
          { head: 'Kind', cell: (partner) => partner.category || 'Partner' },
          { head: 'Order', className: 'is-num', cell: (partner) => <span className="num">{partner.sortOrder || 1}</span> },
          { head: 'Home page', cell: (partner) => <Status value={partner.active === false ? 'hidden' : 'shown'} /> },
          {
            head: 'Actions',
            className: 'is-actions',
            cell: (partner) => (
              <div className="row-actions">
                <button type="button" className="button button-secondary button-sm" onClick={() => handleToggleActive(partner)}>
                  {partner.active === false ? 'Show' : 'Hide'}
                </button>
                <IconButton icon="pen" label={`Edit ${partner.name}`} onClick={() => handleOpenEdit(partner)} />
                {hasRole(['admin']) && (
                  <IconButton icon="trash" label={`Delete ${partner.name}`} danger onClick={() => handleDelete(partner.id, partner.name)} />
                )}
              </div>
            ),
          },
        ]}
      />

      {showModal && (
        <Dialog narrow title={editingPartner ? `Edit ${editingPartner.name}` : 'Add partner'} onClose={() => setShowModal(false)}>
          <form onSubmit={handleSubmit}>
            <ImageUpload
              id="partner-logo-input"
              label="logo"
              src={logoUrl || logoDataUrl}
              fallbackSrc={logoDataUrl}
              stats={logoStats}
              busy={busy}
              onPick={handleLogoUpload}
              onRemove={() => {
                setLogoUrl('')
                setLogoDataUrl('')
                setLogoStats(null)
              }}
            />
            <div className="form-row">
              <Field id="partner-name" label="Name" required value={name} onChange={(e) => setName(e.target.value)} />
              <Field id="partner-category" label="Kind" as="select" value={category} onChange={(e) => setCategory(e.target.value)}>
                {CATEGORIES.map((item) => <option key={item}>{item}</option>)}
              </Field>
            </div>
            <Field id="partner-title" label="What we do for them" placeholder="Company website and hosting" required value={title} onChange={(e) => setTitle(e.target.value)} />
            <Field id="partner-quote" label="Quote (optional)" as="textarea" rows="3" value={quote} onChange={(e) => setQuote(e.target.value)} />
            <Field id="partner-url" label="Website (optional)" type="url" placeholder="https://example.com" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} />
            <div className="form-row">
              <Field id="partner-order" label="Position" type="number" min="1" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
              <Field id="partner-active" label="Home page" as="select" value={active ? 'yes' : 'no'} onChange={(e) => setActive(e.target.value === 'yes')}>
                <option value="yes">Shown</option>
                <option value="no">Hidden</option>
              </Field>
            </div>
            <div className="dialog-actions">
              <button type="button" className="button button-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button type="submit" className="button button-primary" disabled={isSaving || Boolean(busy)}>
                {isSaving ? 'Saving' : editingPartner ? 'Save changes' : 'Add partner'}
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  )
}
