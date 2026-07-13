import { useState, useEffect, useRef } from 'react'
import { sponsorsAPI } from '../services/api'
import GlassCard from '../components/GlassCard'
import NeonButton from '../components/NeonButton'
import NeonInput from '../components/NeonInput'
import ConfirmModal from '../components/ConfirmModal'

interface Sponsor {
  id: string
  name: string
  logo: string
  website: string
  displayOrder: number
  enabled: boolean
}

export default function SponsorsPage() {
  const [sponsors, setSponsors] = useState<Sponsor[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Sponsor | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', logo: '', website: '', displayOrder: 0, enabled: true })
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const loadSponsors = () => {
    setLoading(true)
    sponsorsAPI.list()
      .then((res) => setSponsors(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { loadSponsors() }, [])

  const resetForm = () => {
    setForm({ name: '', logo: '', website: '', displayOrder: 0, enabled: true })
    setLogoPreview(null)
    setEditing(null)
    setShowForm(false)
  }

  const handleEdit = (sponsor: Sponsor) => {
    setForm({
      name: sponsor.name,
      logo: sponsor.logo || '',
      website: sponsor.website || '',
      displayOrder: sponsor.displayOrder || 0,
      enabled: sponsor.enabled,
    })
    setLogoPreview(sponsor.logo || null)
    setEditing(sponsor)
    setShowForm(true)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    // Validate size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      alert('A imagem deve ter no maximo 2MB')
      return
    }
    const reader = new FileReader()
    reader.onload = (event) => {
      const base64 = event.target?.result as string
      setForm((prev) => ({ ...prev, logo: base64 }))
      setLogoPreview(base64)
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    if (!form.name.trim()) return
    try {
      if (editing) {
        await sponsorsAPI.update(editing.id, form)
      } else {
        await sponsorsAPI.create(form)
      }
      resetForm()
      loadSponsors()
    } catch (err) {
      console.error(err)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await sponsorsAPI.delete(deleteId)
      setDeleteId(null)
      loadSponsors()
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-title text-neon tracking-wider uppercase">Patrocinadores</h1>
        <NeonButton variant="neon" onClick={() => { resetForm(); setShowForm(true) }}>
          Novo Patrocinador
        </NeonButton>
      </div>

      {/* Form */}
      {showForm && (
        <GlassCard className="mb-8 p-6">
          <h2 className="text-xl font-title text-neon2 mb-4">
            {editing ? 'Editar Patrocinador' : 'Novo Patrocinador'}
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-muted mb-1 font-body">Nome *</label>
              <NeonInput
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Nome do patrocinador"
              />
            </div>
            <div>
              <label className="block text-sm text-muted mb-1 font-body">Logo</label>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-lg bg-surface border border-border text-text font-body text-sm hover:border-neon/30 transition-colors cursor-pointer"
                >
                  Escolher imagem
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                {form.logo && (
                  <button
                    type="button"
                    onClick={() => { setForm({ ...form, logo: '' }); setLogoPreview(null) }}
                    className="text-xs text-danger hover:underline"
                  >
                    Remover
                  </button>
                )}
              </div>
              {logoPreview && (
                <div className="mt-2">
                  <img src={logoPreview} alt="Preview" className="h-16 w-16 object-contain rounded-lg bg-card border border-border" />
                </div>
              )}
              {form.logo && form.logo.startsWith('http') && (
                <div className="mt-2">
                  <img src={form.logo} alt="Preview URL" className="h-16 w-16 object-contain rounded-lg bg-card border border-border"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
                </div>
              )}
            </div>
            <div>
              <label className="block text-sm text-muted mb-1 font-body">Site</label>
              <NeonInput
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                placeholder="https://exemplo.com"
              />
            </div>
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-sm text-muted mb-1 font-body">Ordem</label>
                <NeonInput
                  type="number"
                  value={form.displayOrder.toString()}
                  onChange={(e) => setForm({ ...form, displayOrder: parseInt(e.target.value) || 0 })}
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.enabled}
                    onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                    className="w-5 h-5 accent-neon"
                  />
                  <span className="text-sm text-text font-body">Ativo</span>
                </label>
              </div>
            </div>
            <div className="flex gap-3">
              <NeonButton variant="neon" onClick={handleSave} disabled={!form.name.trim()}>
                {editing ? 'Salvar' : 'Criar'}
              </NeonButton>
              <NeonButton variant="neon2" onClick={resetForm}>Cancelar</NeonButton>
            </div>
          </div>
        </GlassCard>
      )}

      {/* List */}
      {loading ? (
        <div className="text-center text-muted py-12">Carregando...</div>
      ) : sponsors.length === 0 ? (
        <div className="text-center text-muted py-12">Nenhum patrocinador cadastrado</div>
      ) : (
        <div className="space-y-3">
          {sponsors.map((sponsor) => (
            <GlassCard key={sponsor.id} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                {sponsor.logo ? (
                  <img src={sponsor.logo} alt={sponsor.name} className="w-12 h-12 object-contain rounded-lg bg-card" />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-card border border-border flex items-center justify-center text-xl font-title text-muted">
                    {sponsor.name[0]}
                  </div>
                )}
                <div>
                  <div className="text-lg font-title text-text">{sponsor.name}</div>
                  <div className="flex gap-3 text-xs text-muted">
                    <span>{sponsor.enabled ? 'Ativo' : 'Inativo'}</span>
                    <span>Ordem: {sponsor.displayOrder}</span>
                    {sponsor.website && <span>Site: {sponsor.website}</span>}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <NeonButton variant="neon" size="sm" onClick={() => handleEdit(sponsor)}>
                  Editar
                </NeonButton>
                <NeonButton variant="danger" size="sm" onClick={() => setDeleteId(sponsor.id)}>
                  Excluir
                </NeonButton>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {/* Delete confirmation */}
      {deleteId && (
        <ConfirmModal
          open={true}
          title="Excluir Patrocinador"
          message="Tem certeza que deseja excluir este patrocinador?"
          variant="danger"
          confirmLabel="Excluir"
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  )
}
