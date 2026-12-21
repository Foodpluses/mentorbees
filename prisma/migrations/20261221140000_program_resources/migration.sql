CREATE TABLE IF NOT EXISTS "ProgramResource" (
    "id" TEXT NOT NULL,
    "programId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'link',
    "url" TEXT,
    "fileName" TEXT,
    "mimeType" TEXT,
    "sizeBytes" INTEGER,
    "notes" TEXT,
    "sessionLabel" TEXT,
    "accessMode" TEXT NOT NULL DEFAULT 'view',
    "visibility" TEXT NOT NULL DEFAULT 'members',
    "published" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProgramResource_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "ProgramResource_programId_sortOrder_idx" ON "ProgramResource"("programId", "sortOrder");

DO $$ BEGIN
  ALTER TABLE "ProgramResource" ADD CONSTRAINT "ProgramResource_programId_fkey"
    FOREIGN KEY ("programId") REFERENCES "SessionProgram"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
