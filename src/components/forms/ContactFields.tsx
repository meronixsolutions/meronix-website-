'use client'

import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import { priorityCountries, otherCountries } from '@/lib/region/countries'
import { useRegion } from '@/lib/region/RegionProvider'
import { TextField, SelectField } from './fields'

type ContactShape = { name: string; email: string; company?: string; website?: string; country?: string; phone?: string }

/** The "about you" block shared by every inquiry form. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function ContactFields({ register, errors, compact = false }: { register: UseFormRegister<any>; errors: FieldErrors<ContactShape>; compact?: boolean }) {
  const { region } = useRegion()
  return (
    <div className="grid gap-x-8 gap-y-8 md:grid-cols-2">
      <TextField label="Your name" autoComplete="name" required {...register('name')} error={errors.name} />
      <TextField label="Work email" type="email" autoComplete="email" inputMode="email" required {...register('email')} error={errors.email} />
      <TextField label="Company" autoComplete="organization" optional {...register('company')} error={errors.company} />
      {!compact && <TextField label="Website" autoComplete="url" inputMode="url" placeholder="example.com" optional {...register('website')} error={errors.website} />}
      <SelectField label="Country" autoComplete="country-name" optional {...register('country')} error={errors.country}>
        <option value="">Select a country</option>
        <optgroup label="Common">
          {priorityCountries.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </optgroup>
        <optgroup label="All countries">
          {otherCountries.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </optgroup>
      </SelectField>
      {!compact && (
        <TextField
          label="Phone"
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          optional
          placeholder={region.phoneExample}
          hint="Include your country code."
          {...register('phone')}
          error={errors.phone}
        />
      )}
    </div>
  )
}
