import { z } from 'zod'

const requiredText = (label: string, max = 200) =>
  z.string().trim().min(1, `${label} is required`).max(max, `${label} is too long`)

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

export const createMembershipApplicationSchema = z.object({
  // membershipClass kept as optional — the DB column still exists (not yet
  // migrated away). New form submissions don't send it; we default to
  // 'General' so the NOT NULL constraint is satisfied until we can drop
  // the column in a future migration.
  membershipClass: z
    .string()
    .trim()
    .max(100)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : 'General')),
  firstName: requiredText('First name', 100),
  lastName: requiredText('Last name', 100),
  email: z.string().trim().email('Email address must be valid').max(200),
  phoneNumber: requiredText('Phone number', 50),
  gender: z.enum(['MALE', 'FEMALE']),
  maritalStatus: z.enum([
    'SINGLE',
    'ENGAGED',
    'MARRIED',
    'SEPARATED',
    'DIVORCED',
    'WIDOWED',
  ]),
  streetAddress: requiredText('Street address', 300),
  city: requiredText('City', 100),
  stateProvince: requiredText('State / province', 100),
  country: requiredText('Country', 100),
  // Date of birth — day and month only
  birthDay: optionalDay,
  birthMonth: optionalMonth,
  // Wedding anniversary — day and month only
  anniversaryDay: optionalDay,
  anniversaryMonth: optionalMonth,
  // Other special occasion
  specialOccasionLabel: z.string().trim().max(100).optional().nullable(),
  specialOccasionDay: optionalDay,
  specialOccasionMonth: optionalMonth,
  rccgMember: z.boolean(),
  saved: z.boolean(),
  expectations: z
    .string()
    .trim()
    .max(3000, 'Expectations / prayer points is too long')
    .optional()
    .transform((v) => (v && v.length > 0 ? v : undefined)),
})

export const membershipApplicationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(100).optional(),
  search: z.string().trim().max(200).optional(),
})
