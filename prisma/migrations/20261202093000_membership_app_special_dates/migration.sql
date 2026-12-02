-- MembershipApplication: add the special-date columns the public form
-- has been collecting since launch. They were validated client-side and
-- server-side but silently dropped (see the pre-migration NOTE comment
-- in app/api/membership-applications/route.ts). After this migration
-- the API persists them and the admin dashboard shows them.
--
-- All columns are nullable so the migration is safe against existing
-- rows: historical applications simply carry NULL for these fields.
ALTER TABLE "MembershipApplication"
  ADD COLUMN "birthDay"              INTEGER,
  ADD COLUMN "birthMonth"            INTEGER,
  ADD COLUMN "anniversaryDay"        INTEGER,
  ADD COLUMN "anniversaryMonth"      INTEGER,
  ADD COLUMN "specialOccasionLabel"  TEXT,
  ADD COLUMN "specialOccasionDay"    INTEGER,
  ADD COLUMN "specialOccasionMonth"  INTEGER;
