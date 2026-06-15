import { useState } from 'react'
import type {
  Entitlement,
  EntitlementUpdateRequest,
  FbtCategory,
  PackagingStatus,
} from '../api/types'

interface EditEntitlementsFormProps {
  entitlement: Entitlement
  onSave: (patch: EntitlementUpdateRequest) => Promise<Entitlement>
  onSaved?: () => void
}

const STATUSES: PackagingStatus[] = ['active', 'suspended', 'terminated', 'pending_activation']

/** Edit packaging status + per-category enablement; sends only changed fields. */
export function EditEntitlementsForm({ entitlement, onSave, onSaved }: EditEntitlementsFormProps) {
  const [status, setStatus] = useState<PackagingStatus>(entitlement.packaging_status)
  const [enabled, setEnabled] = useState<Record<string, boolean>>(
    Object.fromEntries(entitlement.entitlements.map((c) => [c.category, c.enabled])),
  )
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)

  const buildPatch = (): EntitlementUpdateRequest => {
    const patch: EntitlementUpdateRequest = {}
    if (status !== entitlement.packaging_status) patch.packaging_status = status
    const changed = entitlement.entitlements
      .filter((c) => enabled[c.category] !== c.enabled)
      .map((c) => ({ category: c.category as FbtCategory, enabled: enabled[c.category] }))
    if (changed.length > 0) patch.entitlements = changed
    return patch
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const patch = buildPatch()
    if (Object.keys(patch).length === 0) {
      setMessage({ kind: 'error', text: 'No changes to save.' })
      return
    }
    setSaving(true)
    setMessage(null)
    try {
      await onSave(patch)
      setMessage({ kind: 'success', text: 'Entitlements updated.' })
      onSaved?.()
    } catch (err) {
      // Keep the displayed profile unchanged on failure.
      setMessage({ kind: 'error', text: (err as Error).message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} aria-label="Edit entitlements">
      <h3>Edit entitlements — {entitlement.employee_id}</h3>

      <div className="field">
        <label htmlFor="ent-status">Packaging status</label>
        <select
          id="ent-status"
          value={status}
          onChange={(e) => setStatus(e.target.value as PackagingStatus)}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend>Categories</legend>
        {entitlement.entitlements.map((c) => (
          <div className="field" key={c.category}>
            <label htmlFor={`ent-${c.category}`}>
              <input
                id={`ent-${c.category}`}
                type="checkbox"
                checked={enabled[c.category]}
                onChange={(e) => setEnabled((prev) => ({ ...prev, [c.category]: e.target.checked }))}
              />{' '}
              {c.category}
            </label>
          </div>
        ))}
      </fieldset>

      <button type="submit" className="btn" disabled={saving}>
        {saving ? 'Saving…' : 'Save changes'}
      </button>

      {message && (
        <p className={message.kind === 'success' ? 'msg-success' : 'msg-error'} role={message.kind === 'success' ? 'status' : 'alert'}>
          {message.text}
        </p>
      )}
    </form>
  )
}
