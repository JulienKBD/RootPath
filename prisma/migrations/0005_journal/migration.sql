-- CreateTable
CREATE TABLE "Note" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "genre" TEXT NOT NULL,
    "titre" TEXT NOT NULL,
    "competence" TEXT,
    "ecritLe" TEXT NOT NULL,
    "texte" TEXT NOT NULL,
    "essaye" TEXT,
    "solution" TEXT,
    "resoluLe" TEXT
);
