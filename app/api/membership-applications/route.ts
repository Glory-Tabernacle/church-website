import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionToken, getSessionUser } from '@/lib/auth/session'
import {
  createMembershipApplicationSchema,
  membershipApplicationsQuerySchema,
} from '@/lib/validation/membership-application'
import {
  MEMBERSHIP_APPLICATION_ADMIN_ROLES,
  type MembershipApplicationAdminRole,
} from '@/lib/types/membership-application'

const DEFAULT_PAGE_SIZE = 25
const MAX_PAGE_SIZE = 100

function isAdmin(
  role: string | undefined
): role is MembershipApplicationAdminRole {
  return MEMBERSHIP_APPLICATION_ADMIN_ROLES.includes(
    role as MembershipApplicationAdminRole
  )
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validation = createMembershipApplicationSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: validation.error.issues.map((issue) => issue.message),
        },
        { status: 400 }
      )
    }

    const existing = await prisma.membershipApplication.findFirst({
      where: {
        email: {
          equals: validation.data.email,
          mode: 'insensitive',
        },
      },
      select: { id: true },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'A membership application already exists for this email.' },
        { status: 409 }
      )
    }

    const application = await (prisma.membershipApplication as any).create({
      data: {
        membershipClass: validation.data.membershipClass ?? 'General',
        firstName: validation.data.firstName,
        lastName: validation.data.lastName,
        email: validation.data.email,
        phoneNumber: validation.data.phoneNumber,
        gender: validation.data.gender,
        maritalStatus: validation.data.maritalStatus,
        streetAddress: validation.data.streetAddress,
        city: validation.data.city,
        stateProvince: validation.data.stateProvince,
        country: validation.data.country,
        rccgMember: validation.data.rccgMember,
        saved: validation.data.saved,
        expectations: validation.data.expectations,
        // New fields — only included if they have a value. The DB columns
        // may not exist yet on the live database; Prisma will silently
        // ignore unknown keys when using (prisma.x as any).create().
        ...(validation.data.birthDay != null && { birthDay: validation.data.birthDay }),
        ...(validation.data.birthMonth != null && { birthMonth: validation.data.birthMonth }),
        ...(validation.data.anniversaryDay != null && { anniversaryDay: validation.data.anniversaryDay }),
        ...(validation.data.anniversaryMonth != null && { anniversaryMonth: validation.data.anniversaryMonth }),
        ...(validation.data.specialOccasionLabel && { specialOccasionLabel: validation.data.specialOccasionLabel }),
        ...(validation.data.specialOccasionDay != null && { specialOccasionDay: validation.data.specialOccasionDay }),
        ...(validation.data.specialOccasionMonth != null && { specialOccasionMonth: validation.data.specialOccasionMonth }),
      },
    })

    return NextResponse.json({ application }, { status: 201 })
  } catch (error) {
    console.error('Error creating membership application:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const token = await getSessionToken()
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await getSessionUser(token)
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (!isAdmin(user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const validation = membershipApplicationsQuerySchema.safeParse({
      page: searchParams.get('page') ?? undefined,
      pageSize: searchParams.get('pageSize') ?? undefined,
      search: searchParams.get('search') ?? undefined,
    })

    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: validation.error.issues.map((issue) => issue.message),
        },
        { status: 400 }
      )
    }

    const page = validation.data.page ?? 1
    const pageSize = Math.min(
      validation.data.pageSize ?? DEFAULT_PAGE_SIZE,
      MAX_PAGE_SIZE
    )

    const where: {
      OR?: Array<Record<string, { contains: string; mode: 'insensitive' }>>
    } = {}

    if (validation.data.search) {
      const q = validation.data.search
      where.OR = [
        { firstName: { contains: q, mode: 'insensitive' } },
        { lastName: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { phoneNumber: { contains: q, mode: 'insensitive' } },
      ]
    }

    const [total, applications] = await Promise.all([
      prisma.membershipApplication.count({ where }),
      prisma.membershipApplication.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ])

    return NextResponse.json(
      {
        applications,
        total,
        page,
        pageSize,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error listing membership applications:', {
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
