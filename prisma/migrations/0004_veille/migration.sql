-- CreateTable
CREATE TABLE "Article" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "lien" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "genre" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "resume" TEXT NOT NULL,
    "publieLe" TEXT NOT NULL,
    "majLe" TEXT,
    "marque" TEXT NOT NULL,
    "luLe" TEXT
);

-- CreateTable
CREATE TABLE "Flux" (
    "source" TEXT NOT NULL PRIMARY KEY,
    "essayeLe" DATETIME NOT NULL,
    "reussiLe" DATETIME,
    "erreur" TEXT
);

-- CreateTable
CREATE TABLE "Resume" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "titre" TEXT NOT NULL,
    "lien" TEXT,
    "ecritLe" TEXT NOT NULL,
    "quoi" TEXT NOT NULL,
    "comment" TEXT NOT NULL,
    "impact" TEXT NOT NULL,
    "qui" TEXT NOT NULL,
    "queFaire" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Article_lien_key" ON "Article"("lien");

-- CreateIndex
CREATE INDEX "Article_publieLe_idx" ON "Article"("publieLe");

-- CreateIndex
CREATE INDEX "Resume_ecritLe_idx" ON "Resume"("ecritLe");

