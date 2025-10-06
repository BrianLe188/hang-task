/*
  Warnings:

  - You are about to drop the column `taskId` on the `Attachment` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[pointerKey]` on the table `Attachment` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `pointerKey` to the `Attachment` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."Attachment" DROP CONSTRAINT "Attachment_taskId_fkey";

-- AlterTable
ALTER TABLE "public"."Attachment" DROP COLUMN "taskId",
ADD COLUMN     "pointerKey" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Attachment_pointerKey_key" ON "public"."Attachment"("pointerKey");
