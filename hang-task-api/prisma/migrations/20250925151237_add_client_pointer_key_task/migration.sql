/*
  Warnings:

  - A unique constraint covering the columns `[clientPointerKey]` on the table `Task` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `clientPointerKey` to the `Task` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Task" ADD COLUMN     "clientPointerKey" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Task_clientPointerKey_key" ON "public"."Task"("clientPointerKey");
