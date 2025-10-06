-- AlterTable
ALTER TABLE "public"."Activity" ADD COLUMN     "creatorId" INTEGER,
ADD COLUMN     "extra" JSONB;

-- AddForeignKey
ALTER TABLE "public"."Activity" ADD CONSTRAINT "Activity_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
