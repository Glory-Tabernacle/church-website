'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import Link from 'next/link'
import { Cake, Heart, Mail, Sparkles } from 'lucide-react'
import { TopNavBar } from '@/components/church/nav-bar'
import { useToast } from '@/components/ui/toast-provider'

/**
 * Self-service page at /update-details.
 *
 * Who this is for: existing applicants who filled in the membership form
 * before Dec 2026, when the special-date fields (DOB, anniversary,
 * special occasion) were silently dropped on the server. This page lets
 * them backfill those dates by submitting only their email + the dates
 * they want to add; the API matches the row by email and updates in
 * place. Only fields they supply get written — empty fields leave
 * existing data untouched.
 *
 * Deliberately simple: no login, no magic link. Stakes are low
 * (birthday greetings only). Can be hardened later if needed.
 */

const MONTHS: ReadonlyArray<{ label: string; value: string }> = [
  { label: 'January', value: '1' },
  { label: 'February', value: '2' },
  { label: 'March', value: '3' },
  { label: 'April', value: '4' },
  { label: 'May', value: '5' },
  { label: 'June', value: '6' },
  { label: 'July', value: '7' },
  { label: 'August', value: '8' },
  { label: 'September', value: '9' },
  { label: 'October', value: '10' },
  { label: 'November', value: '11' },
  { label: 'December', value: '12' },
]

const DAYS: ReadonlyArray<{ label: string; value: string }> = Array.from(
  { length: 31 },
  (_, i) => ({ label: String(i + 1), value: String(i + 1) })
)

// ---------------------------------------------------------------------------
// Small controlled-input helpers (same visual language as /becomemember)
// ---------------------------------------------------------------------------

function Field({
  name,
  label,
  placeholder,
  type = 'text',
  required = false,
  value,
  onChange,
  icon,
}: {
  name: string
  label: string
  placeholder: string
  type?: string
  required?: boolean
  value: string
  onChange: (v: string) => void
  icon?: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-[#8a8f9c]">
        {label}
      </span>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#9aa0aa]">
            {icon}
          </span>
        )}
        <input
          name={name}
          type={type}
          required={required}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`h-12 w-full border-0 bg-[#f0f0f0] text-sm text-[#30323a] outline-none placeholder:text-[#9aa0aa] focus:ring-2 focus:ring-[#000666] ${
            icon ? 'px-12' : 'px-4'
          }`}
        />
      </div>
    </label>
  )
}

function SelectField({
  name,
  label,
  placeholder,
  options,
  value,
  onChange,
}: {
  name: string
  label: string
  placeholder: string
  options: ReadonlyArray<{ label: string; value: string }>
  value: string
  onChange: (v: string) => void
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-[#8a8f9c]">
        {label}
      </span>
      <select
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full border-0 bg-[#f0f0f0] px-4 text-sm text-[#30323a] outline-none focus:ring-2 focus:ring-[#000666]"
      >
        <option value="">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

function SectionTitle({
  icon,
  children,
}: {
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <span className="text-[#000666]">{icon}</span>
      <h2 className="text-xl font-extrabold leading-tight text-[#000666] md:text-2xl">
        {children}
      </h2>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

type Status =
  | { type: 'idle' }
  | { type: 'success'; message: string }
  | { type: 'notFound'; message: string }
  | { type: 'error'; message: string }

export default function UpdateDetailsPage() {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [status, setStatus] = useState<Status>({ type: 'idle' })

  // Controlled form state — each field a string so empty selects
  // serialise as "" (and we strip them before sending).
  const [email, setEmail] = useState('')
  const [birthDay, setBirthDay] = useState('')
  const [birthMonth, setBirthMonth] = useState('')
  const [anniversaryDay, setAnniversaryDay] = useState('')
  const [anniversaryMonth, setAnniversaryMonth] = useState('')
  const [specialOccasionLabel, setSpecialOccasionLabel] = useState('')
  const [specialOccasionDay, setSpecialOccasionDay] = useState('')
  const [specialOccasionMonth, setSpecialOccasionMonth] = useState('')

  const atLeastOneDatePair =
    (birthDay && birthMonth) ||
    (anniversaryDay && anniversaryMonth) ||
    (specialOccasionDay && specialOccasionMonth)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setStatus({ type: 'idle' })

    if (!email.trim()) {
      setStatus({
        type: 'error',
        message: 'Please enter the email you used when you first joined.',
      })
      return
    }

    if (!atLeastOneDatePair) {
      setStatus({
        type: 'error',
        message:
          'Please fill in at least one date — a Day and Month together so we know what to save.',
      })
      return
    }

    setIsSubmitting(true)

    const toInt = (v: string) => (v ? parseInt(v, 10) : undefined)
    const payload = {
      email: email.trim(),
      birthDay: toInt(birthDay),
      birthMonth: toInt(birthMonth),
      anniversaryDay: toInt(anniversaryDay),
      anniversaryMonth: toInt(anniversaryMonth),
      specialOccasionLabel: specialOccasionLabel.trim() || undefined,
      specialOccasionDay: toInt(specialOccasionDay),
      specialOccasionMonth: toInt(specialOccasionMonth),
    }

    try {
      const res = await fetch('/api/membership-applications/update-dates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json().catch(() => ({}))

      if (res.ok) {
        toast({
          title: 'Details updated',
          description: 'Your special dates are saved on our records.',
          variant: 'success',
        })
        setStatus({
          type: 'success',
          message:
            data.message ??
            'Thank you — your details have been updated on our records.',
        })
        // Clear the form so they can see it reset — but leave email so
        // they know it was that email that was matched.
        setBirthDay('')
        setBirthMonth('')
        setAnniversaryDay('')
        setAnniversaryMonth('')
        setSpecialOccasionLabel('')
        setSpecialOccasionDay('')
        setSpecialOccasionMonth('')
        return
      }

      if (res.status === 404 || data.notFound) {
        setStatus({
          type: 'notFound',
          message:
            data.error ??
            'We couldn’t find an application with that email.',
        })
        return
      }

      const detailMsg = Array.isArray(data.details)
        ? data.details.join(' ')
        : undefined
      setStatus({
        type: 'error',
        message:
          detailMsg ??
          data.error ??
          'Something went wrong. Please try again in a moment.',
      })
    } catch {
      setStatus({
        type: 'error',
        message: 'Network error. Please check your connection and try again.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
      <TopNavBar />
      <main className="bg-[#f4f4f4]">
        {/* Hero */}
        <section className="relative overflow-hidden px-[var(--section-padding-x)] py-20 pt-32 text-center">
          <div className="absolute inset-0 bg-[#000666]" aria-hidden="true" />
          <div className="relative z-10 mx-auto max-w-3xl">
            <div
              className="mx-auto mb-6 h-3 w-3 rounded-sm bg-[#1b6d24]"
              aria-hidden="true"
            />
            <h1 className="text-4xl font-extrabold leading-tight text-white md:text-5xl">
              Update Your Details
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-white/80 md:text-lg">
              If you&rsquo;ve joined us before but didn&rsquo;t share your
              birthday, wedding anniversary, or another special date — add it
              here and we&rsquo;ll remember to celebrate with you.
            </p>
          </div>
        </section>

        {/* Form */}
        <section className="px-[var(--section-padding-x)] py-16">
          <form
            onSubmit={handleSubmit}
            className="mx-auto max-w-[48rem] bg-white px-8 py-12 shadow-[0_18px_50px_rgba(0,6,102,0.08)] md:px-12 md:py-14"
          >
            {/* Status banner */}
            {status.type !== 'idle' && (
              <div
                role="status"
                className={`mb-8 rounded-md px-4 py-3 text-sm font-medium ${
                  status.type === 'success'
                    ? 'bg-green-50 text-green-700'
                    : status.type === 'notFound'
                    ? 'bg-amber-50 text-amber-800'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {status.message}
                {status.type === 'notFound' && (
                  <>
                    {' '}
                    <Link
                      href="/becomemember"
                      className="font-bold underline underline-offset-2"
                    >
                      Fill in the full membership form instead →
                    </Link>
                  </>
                )}
              </div>
            )}

            {/* Email */}
            <div>
              <SectionTitle icon={<Mail className="h-5 w-5" />}>
                Find Your Record
              </SectionTitle>
              <p className="mb-5 text-sm leading-6 text-[#59606c]">
                Enter the email address you used when you first filled in the
                membership form — that&rsquo;s how we&rsquo;ll match your
                record.
              </p>
              <Field
                name="email"
                label="Your Email"
                placeholder="you@example.com"
                type="email"
                required
                value={email}
                onChange={setEmail}
                icon={<Mail className="h-4 w-4" />}
              />
            </div>

            {/* Date of Birth */}
            <div className="mt-12">
              <SectionTitle icon={<Cake className="h-5 w-5" />}>
                Date of Birth
              </SectionTitle>
              <p className="mb-5 text-sm leading-6 text-[#59606c]">
                Day and month only — no year needed. Optional, but handy for
                birthday greetings.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <SelectField
                  name="birthDay"
                  label="Day"
                  placeholder="Day"
                  options={DAYS}
                  value={birthDay}
                  onChange={setBirthDay}
                />
                <SelectField
                  name="birthMonth"
                  label="Month"
                  placeholder="Month"
                  options={MONTHS}
                  value={birthMonth}
                  onChange={setBirthMonth}
                />
              </div>
            </div>

            {/* Wedding Anniversary */}
            <div className="mt-12">
              <SectionTitle icon={<Heart className="h-5 w-5" />}>
                Wedding Anniversary
              </SectionTitle>
              <p className="mb-5 text-sm leading-6 text-[#59606c]">
                Optional — leave blank if it doesn&rsquo;t apply.
              </p>
              <div className="grid grid-cols-2 gap-4">
                <SelectField
                  name="anniversaryDay"
                  label="Day"
                  placeholder="Day"
                  options={DAYS}
                  value={anniversaryDay}
                  onChange={setAnniversaryDay}
                />
                <SelectField
                  name="anniversaryMonth"
                  label="Month"
                  placeholder="Month"
                  options={MONTHS}
                  value={anniversaryMonth}
                  onChange={setAnniversaryMonth}
                />
              </div>
            </div>

            {/* Special Occasion */}
            <div className="mt-12">
              <SectionTitle icon={<Sparkles className="h-5 w-5" />}>
                Other Special Occasion
              </SectionTitle>
              <p className="mb-5 text-sm leading-6 text-[#59606c]">
                Optional — e.g. Ordination Day, Dedication, Business
                Anniversary.
              </p>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Field
                  name="specialOccasionLabel"
                  label="Occasion Name"
                  placeholder="e.g. Ordination Day"
                  value={specialOccasionLabel}
                  onChange={setSpecialOccasionLabel}
                />
                <SelectField
                  name="specialOccasionDay"
                  label="Day"
                  placeholder="Day"
                  options={DAYS}
                  value={specialOccasionDay}
                  onChange={setSpecialOccasionDay}
                />
                <SelectField
                  name="specialOccasionMonth"
                  label="Month"
                  placeholder="Month"
                  options={MONTHS}
                  value={specialOccasionMonth}
                  onChange={setSpecialOccasionMonth}
                />
              </div>
            </div>

            {/* Submit */}
            <div className="mx-auto mt-14 max-w-[28rem] text-center">
              <p className="text-xs leading-5 text-[#59606c]">
                We&rsquo;ll only use these dates to celebrate with you — never
                for anything else.
              </p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-6 min-h-14 min-w-[16rem] rounded-md bg-[#1b6d24] px-8 text-sm font-extrabold text-white shadow-[0_12px_22px_rgba(27,109,36,0.28)] transition-colors hover:bg-[#155a1d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-60"
              >
                {isSubmitting ? 'Updating…' : 'Update My Details'}
              </button>
            </div>
          </form>

          <p className="mx-auto mt-6 max-w-[48rem] text-center text-xs text-[#59606c]">
            Haven&rsquo;t joined yet?{' '}
            <Link
              href="/becomemember"
              className="font-semibold text-[#000666] underline underline-offset-2 hover:text-[#1b6d24]"
            >
              Fill in the full membership form here
            </Link>
            .
          </p>
        </section>
      </main>
    </>
  )
}
