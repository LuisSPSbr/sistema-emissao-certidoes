-- CreateTable
CREATE TABLE "Requerimento" (
    "id" SERIAL NOT NULL,
    "numero" TEXT NOT NULL,
    "data_criacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "requerenteId" INTEGER NOT NULL,

    CONSTRAINT "Requerimento_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Requerimento_numero_key" ON "Requerimento"("numero");

-- AddForeignKey
ALTER TABLE "Requerimento" ADD CONSTRAINT "Requerimento_requerenteId_fkey" FOREIGN KEY ("requerenteId") REFERENCES "Requerente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
