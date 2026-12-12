BEGIN;

UPDATE "Badge"
SET "description" = '이메일 인증을 완료한 선원입니다.'
WHERE "name" = 'VERIFIED_SAILOR';

INSERT INTO "_BadgeToUser" ("A", "B")
SELECT b."id", u."id"
FROM "Badge" b CROSS JOIN "User" u
WHERE b."name" = 'VERIFIED_SAILOR'
  AND u."emailVerified"
  AND u."email" <> ''
ON CONFLICT ("A", "B") DO NOTHING;

COMMIT;
