'use client'

import { useId } from 'react'
import { useRegion } from '@/lib/region/RegionProvider'
import { regions, type RegionCode } from '@/lib/region/regions'

/** Lets visitors choose their region. Only formats change (currency, phone hints, time zones). */
export function RegionSelect() {
  const id = useId()
  const { region, setRegion, ready } = useRegion()
  return (
    <div className="flex items-center gap-3">
      <label htmlFor={id} className="label text-fg-subtle">
        Region
      </label>
      <select
        id={id}
        value={ready ? region.code : 'INTL'}
        onChange={(e) => setRegion(e.target.value as RegionCode)}
        className="field-input w-auto! border-b-0! py-1! text-sm!"
      >
        {Object.values(regions).map((r) => (
          <option key={r.code} value={r.code}>
            {r.label}
          </option>
        ))}
      </select>
    </div>
  )
}
