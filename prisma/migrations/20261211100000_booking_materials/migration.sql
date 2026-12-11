-- CreateTable
CREATE TABLE "BookingMaterial" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "uploaderId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT,
    "notes" TEXT,
    "kind" TEXT NOT NULL DEFAULT 'link',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BookingMaterial_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BookingMaterial_bookingId_createdAt_idx" ON "BookingMaterial"("bookingId", "createdAt");

-- AddForeignKey
ALTER TABLE "BookingMaterial" ADD CONSTRAINT "BookingMaterial_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BookingMaterial" ADD CONSTRAINT "BookingMaterial_uploaderId_fkey" FOREIGN KEY ("uploaderId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
