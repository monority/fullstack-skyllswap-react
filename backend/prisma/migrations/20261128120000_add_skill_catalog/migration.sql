-- CreateTable
CREATE TABLE "Skill" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "usageCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Skill_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Skill_slug_key" ON "Skill"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Skill_label_key" ON "Skill"("label");

-- Catalogue de départ (idempotent)
INSERT INTO "Skill" ("slug", "label") VALUES
    ('javascript', 'JavaScript'),
    ('typescript', 'TypeScript'),
    ('react', 'React'),
    ('node-js', 'Node.js'),
    ('python', 'Python'),
    ('design-ui', 'Design UI'),
    ('photographie', 'Photographie'),
    ('anglais-conversation', 'Anglais conversation'),
    ('cuisine-italienne', 'Cuisine italienne'),
    ('guitare', 'Guitare'),
    ('yoga', 'Yoga'),
    ('ecriture', 'Écriture')
ON CONFLICT ("slug") DO NOTHING;
