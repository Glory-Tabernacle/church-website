'use client'

import { useState } from 'react'
import type { FormEvent } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Building2,
  MapPin,
  UserRound,
  Cake,
  Heart,
  Star,
} from 'lucide-react'
import { TopNavBar } from '@/components/church/nav-bar'
import { useToast } from '@/components/ui/toast-provider'

const MONTHS = [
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

const DAYS = Array.from({ length: 31 }, (_, i) => ({
  label: String(i + 1),
  value: String(i + 1),
}))

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function Field({
  name,
  label,
  placeholder,
  type = 'text',
  required = true,
}: {
  name: string
  label: string
  placeholder: string
  type?: string
  required?: boolean
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-[#8a8f9c]">
        {label}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="h-12 w-full border-0 bg-[#f0f0f0] px-4 text-sm text-[#30323a] outline-none placeholder:text-[#9aa0aa] focus:ring-2 focus:ring-[#000666]"
      />
    </label>
  )
}

function SelectField({
  name,
  label,
  placeholder,
  options,
  required = true,
}: {
  name: string
  label: string
  placeholder: string
  options: Array<{ label: string; value: string }>
  required?: boolean
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-[#8a8f9c]">
        {label}
      </span>
      <select
        name={name}
        required={required}
        defaultValue=""
        className="h-12 w-full border-0 bg-[#f0f0f0] px-4 text-sm text-[#30323a] outline-none focus:ring-2 focus:ring-[#000666]"
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

function DayMonthPair({
  dayName,
  monthName,
  label,
}: {
  dayName: string
  monthName: string
  label: string
}) {
  return (
    <div>
      <span className="mb-2 block text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-[#8a8f9c]">
        {label}
      </span>
      <div className="grid grid-cols-2 gap-4">
        <SelectField
          name={dayName}
          label="Day"
          placeholder="Day"
          options={DAYS}
          required={false}
        />
        <SelectField
          name={monthName}
          label="Month"
          placeholder="Month"
          options={MONTHS}
          required={false}
        />
      </div>
    </div>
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
    <div className="mb-6 flex items-center gap-2">
      <span className="text-[#000666]">{icon}</span>
      <h2 className="text-2xl font-extrabold leading-tight text-[#000666]">
        {children}
      </h2>
    </div>
  )
}

function RadioPair({ question, name }: { question: string; name: string }) {
  return (
    <fieldset className="bg-[#f2f2f2] p-6">
      <legend className="mb-4 text-sm font-bold text-[#30323a]">
        {question}
      </legend>
      <div className="flex items-center gap-7">
        {['Yes', 'No'].map((answer) => (
          <label
            key={answer}
            className="flex items-center gap-2 text-sm text-[#5d6470]"
          >
            <input
              type="radio"
              name={name}
              value={answer.toLowerCase()}
              required
              className="h-4 w-4 border-[#a8afba] text-[#000666] focus:ring-[#000666]"
            />
            {answer}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function MembershipFooter() {
  return (
    <footer className="bg-[#000666] text-white">
      <div className="mx-auto grid max-w-[var(--container-max)] grid-cols-1 gap-10 px-[var(--section-padding-x)] py-14 md:grid-cols-[1.2fr_0.8fr_1fr]">
        <div>
          <Image
            src="/logo-with-no-bg.png"
            alt="RCCG Glory Tabernacle, Barnstaple"
            width={92}
            height={92}
            className="rounded-full"
          />
          <p className="mt-6 max-w-[16rem] text-sm leading-7 text-white/70">
            Furnishing, transforming and influencing lives through faith,
            fellowship and community.
          </p>
        </div>

        <div>
          <h3 className="mb-5 text-xs font-extrabold uppercase tracking-[0.22em]">
            Quick Links
          </h3>
          <ul className="space-y-3 text-sm text-white/70">
            {[
              ['Home', '/'],
              ['About', '/about'],
              ['Media', '/sermons'],
              ['Volunteer', '/volunteer'],
              ['Connect', '/contact'],
            ].map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="transition-colors hover:text-white">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-5 text-xs font-extrabold uppercase tracking-[0.22em]">
            Location
          </h3>
          <p className="max-w-[16rem] text-sm leading-7 text-white/70">
            North Devon College, Old Sticklepath Hill Barnstaple EX31 2BQ
            England
          </p>
          <Link
            href="https://maps.google.com"
            className="mt-3 inline-flex text-sm font-bold text-[#55b45c]"
          >
            Get Directions
          </Link>
        </div>
      </div>
      <div className="border-t border-white/20 py-6 text-center text-xs text-white/60">
        © {new Date().getFullYear()} Glory Tabernacle. All rights reserved.
      </div>
    </footer>
  )
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function BecomeMemberPage() {
  const { toast } = useToast()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [status, setStatus] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    setStatus(null)

    const form = event.currentTarget
    const fd = new FormData(form)

    const toIntOrUndefined = (val: FormDataEntryValue | null) => {
      const n = parseInt(String(val ?? ''), 10)
      return isNaN(n) ? undefined : n
    }

    const payload = {
      firstName: fd.get('firstName'),
      lastName: fd.get('lastName'),
      email: fd.get('email'),
      phoneNumber: fd.get('phoneNumber'),
      gender: fd.get('gender'),
      maritalStatus: fd.get('maritalStatus'),
      streetAddress: fd.get('streetAddress'),
      city: fd.get('city'),
      stateProvince: fd.get('stateProvince'),
      country: fd.get('country'),
      birthDay: toIntOrUndefined(fd.get('birthDay')),
      birthMonth: toIntOrUndefined(fd.get('birthMonth')),
      anniversaryDay: toIntOrUndefined(fd.get('anniversaryDay')),
      anniversaryMonth: toIntOrUndefined(fd.get('anniversaryMonth')),
      specialOccasionLabel: fd.get('specialOccasionLabel') || undefined,
      specialOccasionDay: toIntOrUndefined(fd.get('specialOccasionDay')),
      specialOccasionMonth: toIntOrUndefined(fd.get('specialOccasionMonth')),
      rccgMember: fd.get('rccgMember') === 'yes',
      saved: fd.get('saved') === 'yes',
      expectations: fd.get('expectations') || undefined,
    }

    try {
      const res = await fetch('/api/membership-applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        const details = Array.isArray(data.details)
          ? data.details.join(' ')
          : undefined
        const message = details ?? data.error ?? 'Failed to submit application'
        if (res.status === 409) {
          toast({
            title: 'Email already exists',
            description:
              'A membership application has already been submitted with this email address.',
            variant: 'error',
            duration: 6000,
          })
        }
        throw new Error(message)
      }

      form.reset()
      toast({
        title: 'Application submitted',
        description: 'Thank you. Your membership application has been received.',
        variant: 'success',
      })
      setStatus({
        type: 'success',
        message:
          'Thank you. Your membership application has been received, and our team will follow up with you.',
      })
    } catch (error) {
      setStatus({
        type: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Unable to submit your application. Please try again.',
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
        <section className="relative flex min-h-[26rem] items-center justify-center overflow-hidden pt-16 text-center">
          <Image
            src="/join.png"
            alt=""
            fill
            priority
            className="object-cover object-center"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-[#000666]/82" />
          <div className="relative z-10 mx-auto max-w-4xl px-6">
            <div className="mx-auto mb-6 h-3 w-3 rounded-sm bg-[#1b6d24]" aria-hidden="true" />
            <h1 className="text-5xl font-extrabold leading-tight text-white md:text-6xl">
              Church Membership
            </h1>
            <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-white/70 md:text-xl">
              Join our growing community and find a place to belong, grow, and
              serve.
            </p>
          </div>
        </section>

        {/* Form */}
        <section className="px-[var(--section-padding-x)] py-20">
          <form
            onSubmit={handleSubmit}
            className="mx-auto max-w-[71rem] bg-white px-10 py-16 shadow-[0_18px_50px_rgba(0,6,102,0.08)] md:px-16 lg:px-20"
          >

            {/* Personal Information */}
            <div>
              <SectionTitle icon={<UserRound className="h-5 w-5" />}>
                Personal Information
              </SectionTitle>
              <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2">
                <Field name="firstName" label="First Name" placeholder="e.g. John" />
                <Field name="lastName" label="Last Name" placeholder="e.g. Doe" />
                <Field name="email" label="Email Address" placeholder="john.doe@example.com" type="email" />
                <Field name="phoneNumber" label="Phone Number" placeholder="+44 7700 900000" />
                <SelectField
                  name="gender"
                  label="Gender"
                  placeholder="Select Gender"
                  options={[
                    { label: 'Female', value: 'FEMALE' },
                    { label: 'Male', value: 'MALE' },
                  ]}
                />
                <SelectField
                  name="maritalStatus"
                  label="Marital Status"
                  placeholder="Select Status"
                  options={[
                    { label: 'Single', value: 'SINGLE' },
                    { label: 'Engaged', value: 'ENGAGED' },
                    { label: 'Married', value: 'MARRIED' },
                    { label: 'Separated', value: 'SEPARATED' },
                    { label: 'Divorced', value: 'DIVORCED' },
                    { label: 'Widowed', value: 'WIDOWED' },
                  ]}
                />
              </div>
            </div>

            {/* Special Dates */}
            <div className="mt-16">
              <SectionTitle icon={<Cake className="h-5 w-5" />}>
                Special Dates
              </SectionTitle>
              <p className="mb-8 text-sm leading-6 text-[#59606c]">
                These help us celebrate you. All fields are optional — just fill in what applies.
              </p>
              <div className="grid grid-cols-1 gap-x-8 gap-y-8 md:grid-cols-2">
                {/* Date of birth */}
                <DayMonthPair
                  label="Date of Birth (Day & Month)"
                  dayName="birthDay"
                  monthName="birthMonth"
                />

                {/* Wedding anniversary */}
                <div className="flex flex-col gap-4">
                  <DayMonthPair
                    label="Wedding Anniversary (Day & Month)"
                    dayName="anniversaryDay"
                    monthName="anniversaryMonth"
                  />
                </div>

                {/* Special occasion */}
                <div className="md:col-span-2">
                  <span className="mb-2 block text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-[#8a8f9c]">
                    Other Special Occasion <span className="normal-case font-normal text-[#9aa0aa]">(optional — e.g. Ordination, Dedication, Business Anniversary)</span>
                  </span>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <Field
                      name="specialOccasionLabel"
                      label="Occasion Name"
                      placeholder="e.g. Ordination Day"
                      required={false}
                    />
                    <SelectField
                      name="specialOccasionDay"
                      label="Day"
                      placeholder="Day"
                      options={DAYS}
                      required={false}
                    />
                    <SelectField
                      name="specialOccasionMonth"
                      label="Month"
                      placeholder="Month"
                      options={MONTHS}
                      required={false}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="mt-16">
              <SectionTitle icon={<MapPin className="h-5 w-5" />}>
                Residential Address
              </SectionTitle>
              <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-3">
                <div className="md:col-span-3">
                  <Field name="streetAddress" label="Street Address" placeholder="123 Faith Street" />
                </div>
                <Field name="city" label="City" placeholder="Barnstaple" />
                <Field name="stateProvince" label="State / Province" placeholder="Devon" />
                <Field name="country" label="Country" placeholder="United Kingdom" />
              </div>
            </div>

            {/* Spiritual History */}
            <div className="mt-16">
              <SectionTitle icon={<Building2 className="h-5 w-5" />}>
                Spiritual History
              </SectionTitle>
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
                <RadioPair question="Are you a member of any RCCG Church?" name="rccgMember" />
                <RadioPair question="Have you been Saved?" name="saved" />
              </div>
            </div>

            {/* Expectations */}
            <div className="mt-16">
              <label className="block">
                <span className="mb-3 block text-[0.7rem] font-extrabold uppercase tracking-[0.18em] text-[#8a8f9c]">
                  Expectations / Prayer Points
                </span>
                <textarea
                  name="expectations"
                  rows={8}
                  placeholder="Share what you hope to achieve through this membership..."
                  className="w-full resize-none border-0 bg-[#f0f0f0] p-4 text-sm text-[#30323a] outline-none placeholder:text-[#9aa0aa] focus:ring-2 focus:ring-[#000666]"
                />
              </label>
            </div>

            {/* Submit */}
            <div className="mx-auto mt-16 max-w-[34rem] text-center">
              {status && (
                <div
                  role="status"
                  className={`mb-6 rounded-md px-4 py-3 text-sm font-medium ${
                    status.type === 'success'
                      ? 'bg-green-50 text-green-700'
                      : 'bg-red-50 text-red-700'
                  }`}
                >
                  {status.message}
                </div>
              )}
              <p className="text-xs leading-5 text-[#59606c]">
                By submitting this application, you agree to our spiritual values
                and commitment to the Glory Tabernacle community journey.
              </p>
              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-7 min-h-14 min-w-[18rem] rounded-md bg-[#1b6d24] px-8 text-sm font-extrabold text-white shadow-[0_12px_22px_rgba(27,109,36,0.28)] transition-colors hover:bg-[#155a1d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-60"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </form>
        </section>

      </main>
      <MembershipFooter />
    </>
  )
}
