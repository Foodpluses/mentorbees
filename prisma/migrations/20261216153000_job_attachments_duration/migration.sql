-- AlterTable
ALTER TABLE "JobPost" ADD COLUMN IF NOT EXISTS "duration" TEXT;

-- CreateTable
CREATE TABLE IF NOT EXISTS "JobAttachment" (
    "id" TEXT NOT NULL,
    "jobPostId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "JobAttachment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "JobAttachment_jobPostId_idx" ON "JobAttachment"("jobPostId");

-- AddForeignKey
DO $$ BEGIN
  ALTER TABLE "JobAttachment" ADD CONSTRAINT "JobAttachment_jobPostId_fkey"
    FOREIGN KEY ("jobPostId") REFERENCES "JobPost"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
