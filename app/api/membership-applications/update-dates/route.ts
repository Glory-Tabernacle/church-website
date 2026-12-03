import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'

/**
 * POST /api/membership-applications/update-dates
 *
 * Self-service endpoint that lets an existing applicant backfill the
 * special-date fields (DOB, wedding anniversary, special occasion) that
 * the public form couldn't persist before the December 2026 migration
 * added the columns. We look the applicant up by their email (case-
 * insensitively, matching the duplicate-check in POST /) and only
 * update the fields they actually supplied — so someone filling in just
 * DOB doesn't accidentally clear their anniversary.
 *
 * No authentication: the stakes are low (birthday greetings). If this
 * endpoint ever becomes an abuse vector we can switch to a magic-link
 * flow modelled on lib/tokens/donation-manage.ts.
 */

const optionalDay = z.coerce
  .number()
  .int()
  .min(1, 'Day must be between 1 and 31')
  .max(31, 'Day must be between 1 and 31')
  .optional()
  .nullable()

const optionalMonth = z.coerce
  .number()
  .int()
  .min(1, 'Month must be between 1 and 12')
  .max(12, 'Month must be between 1 and 12')
  .optional()
  .nullable()

const updateSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').max(200),
  birthDay: optionalDay,
  birthMonth: optionalMonth,
  anniversaryDay: optionalDay,
  anniversaryMonth: optionalMonth,
  specialOccasionLabel: z.string().trim().max(100).optional().nullable(),
  specialOccasionDay: optionalDay,
  specialOccasionMonth: optionalMonth,
})

/**
 * Build a Prisma `update` payload containing ONLY the fields the caller
 * actually supplied — undefined keys are stripped so existing values
 * stay intact. Null or 0 are treated as "not supplied" so an
 * accidentally empty day/month select doesn't nuke data.
 */
function buildUpdatePayload(data: z.infer<typeof updateSchema>) {
  const payload: Record<string, number | string | null> = {}

  const setIf = (key: string, value: number | string | null | undefined) => {
    if (value === undefined || value === null) return
    if (typeof value === 'number' && value === 0) return
    if (typeof value === 'string' && value.length === 0) return
    payload[key] = value
  }

  setIf('birthDay', data.birthDay)
  setIf('birthMonth', data.birthMonth)
  setIf('anniversaryDay', data.anniversaryDay)
  setIf('anniversaryMonth', data.anniversaryMonth)
  setIf('specialOccasionLabel', data.specialOccasionLabel)
  setIf('specialOccasionDay', data.specialOccasionDay)
  setIf('specialOccasionMonth', data.specialOccasionMonth)

  return payload
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null)
    if (!body) {
      return NextResponse.json(
        { error: 'Request body must be valid JSON.' },
        { status: 400 }
      )
    }

    const validation = updateSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: validation.error.issues.map((issue) => issue.message),
        },
        { status: 400 }
      )
    }

    const payload = buildUpdatePayload(validation.data)
    if (Object.keys(payload).length === 0) {
      return NextResponse.json(
        {
          error:
            'Please fill in at least one date (day & month) so we have something to save.',
        },
        { status: 400 }
      )
    }

    // Match the same case-insensitive lookup the POST route uses for its
    // duplicate check — keeps behaviour consistent across the two flows.
    const existing = await prisma.membershipApplication.findFirst({
      where: {
        email: {
          equals: validation.data.email,
          mode: 'insensitive',
        },
      },
      select: { id: true },
    })

    if (!existing) {
      return NextResponse.json(
        {
          error:
            'No membership application found with that email. If you haven’t joined yet, please fill in the full membership form instead.',
          notFound: true,
        },
        { status: 404 }
      )
    }

    await prisma.membershipApplication.update({
      where: { id: existing.id },
      data: payload,
    })

    return NextResponse.json(
      {
        success: true,
        message:
          'Thank you — your details have been updated on our records.',
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error updating membership application dates:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    })
    return NextResponse.json(
      { error: 'Something went wrong on our side. Please try again shortly.' },
      { status: 500 }
    )
  }
}
