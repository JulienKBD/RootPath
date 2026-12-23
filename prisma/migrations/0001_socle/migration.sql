-- CreateTable
CREATE TABLE "Tache" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "semaine" INTEGER NOT NULL,
    "jour" INTEGER,
    "genre" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "competence" TEXT,
    "minutes" INTEGER NOT NULL,
    "lien" TEXT,
    "faitLe" TEXT,
    "apprisLe" TEXT
);

-- CreateTable
CREATE TABLE "Competence" (
    "code" TEXT NOT NULL PRIMARY KEY,
    "niveau" INTEGER NOT NULL DEFAULT 0,
    "preuve" TEXT,
    "acquiseLe" TEXT,
    "confirmeeLe" TEXT,
    "etape" INTEGER NOT NULL DEFAULT 0,
    "reviserLe" TEXT,
    "expliqueeLe" TEXT
);

-- CreateTable
CREATE TABLE "Releve" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "competence" TEXT NOT NULL,
    "niveau" INTEGER NOT NULL,
    "le" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Jalon" (
    "phase" TEXT NOT NULL PRIMARY KEY,
    "atteintLe" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Projet" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "termineLe" TEXT NOT NULL,
    "preuve" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Tentative" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "adresse" TEXT NOT NULL,
    "le" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE INDEX "Tache_semaine_idx" ON "Tache"("semaine");

-- CreateIndex
CREATE INDEX "Tache_competence_idx" ON "Tache"("competence");

-- CreateIndex
CREATE INDEX "Releve_le_idx" ON "Releve"("le");

-- CreateIndex
CREATE INDEX "Tentative_adresse_le_idx" ON "Tentative"("adresse", "le");

