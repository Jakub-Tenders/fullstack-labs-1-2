-- CreateTable
CREATE TABLE "AscentLog" (
    "id" SERIAL NOT NULL,
    "climberName" TEXT NOT NULL,
    "suggestedGrade" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "betaNotes" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "problemId" INTEGER NOT NULL,

    CONSTRAINT "AscentLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AscentLog_problemId_idx" ON "AscentLog"("problemId");

-- AddForeignKey
ALTER TABLE "AscentLog" ADD CONSTRAINT "AscentLog_problemId_fkey" FOREIGN KEY ("problemId") REFERENCES "Problem"("id") ON DELETE CASCADE ON UPDATE CASCADE;
