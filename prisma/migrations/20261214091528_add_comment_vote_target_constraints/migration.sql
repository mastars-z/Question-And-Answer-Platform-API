-- This is an empty migration.
ALTER TABLE "Comment"
ADD CONSTRAINT "Comment_exactly_one_target"
CHECK (
    ("questionId" IS NOT NULL AND "answerId" IS NULL )
    OR
    ("questionId" IS NULL AND "answerId" IS NOT NULL)
);

ALTER TABLE "Vote"
ADD CONSTRAINT "Vote_exactly_one_target"
CHECK(
    ("questionId" IS NOT NULL AND "answerId" IS NULL)
    OR
    ("questionId" IS NULL AND "answerId" IS NOT NULL)
);