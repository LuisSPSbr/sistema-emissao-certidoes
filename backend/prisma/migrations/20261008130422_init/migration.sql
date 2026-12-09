-- CreateTable
CREATE TABLE "Prefeitura" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(255) NOT NULL,
    "cnpj" VARCHAR(20) NOT NULL,
    "telefone" VARCHAR(20),
    "endereco" VARCHAR(255),
    "nome_prefeito" VARCHAR(255),
    "mandato_periodo" VARCHAR(50),

    CONSTRAINT "Prefeitura_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Servidor" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(255) NOT NULL,
    "cpf" VARCHAR(20) NOT NULL,
    "telefone" VARCHAR(20),
    "endereco" VARCHAR(255),
    "email" VARCHAR(255),
    "matricula" INTEGER NOT NULL,
    "cargo" VARCHAR(100),
    "setor" VARCHAR(255),

    CONSTRAINT "Servidor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Usuario" (
    "id" SERIAL NOT NULL,
    "login" VARCHAR(255) NOT NULL,
    "senha" VARCHAR(255) NOT NULL,
    "perfil" VARCHAR(255) NOT NULL,
    "status" BOOLEAN NOT NULL DEFAULT true,
    "servidorId" INTEGER NOT NULL,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Requerente" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(255) NOT NULL,
    "cpf_cnpj" VARCHAR(20) NOT NULL,
    "tipoRequerente" CHAR(1) NOT NULL,
    "telefone" VARCHAR(20),
    "email" VARCHAR(255),
    "endereco" VARCHAR(255),

    CONSTRAINT "Requerente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Modelo" (
    "id" SERIAL NOT NULL,
    "nomemodelo" VARCHAR(255) NOT NULL,
    "conteudo" TEXT NOT NULL,
    "versao" INTEGER NOT NULL DEFAULT 1,
    "status" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Modelo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Responsavel_tecnico" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(255) NOT NULL,
    "cpf" VARCHAR(20) NOT NULL,
    "registro" VARCHAR(50) NOT NULL,
    "tipo" VARCHAR(20) NOT NULL,
    "email" VARCHAR(255),
    "status" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Responsavel_tecnico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Mandato" (
    "id" SERIAL NOT NULL,
    "nomeAutoridade" VARCHAR(255) NOT NULL,
    "cargo" VARCHAR(20) NOT NULL,
    "dataInicio" DATE NOT NULL,
    "dataFim" DATE,
    "status" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Mandato_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExercicioAutoridade" (
    "id" SERIAL NOT NULL,
    "nomeAutoridade" VARCHAR(255) NOT NULL,
    "cargo" VARCHAR(50) NOT NULL,
    "dataInicio" DATE NOT NULL,
    "dataFim" DATE,
    "mandatoId" INTEGER NOT NULL,

    CONSTRAINT "ExercicioAutoridade_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Certidao" (
    "id" SERIAL NOT NULL,
    "numeroCertidao" VARCHAR(100) NOT NULL,
    "dataEmissao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "observacao" VARCHAR(500),
    "autoridade" VARCHAR(255) NOT NULL,
    "dados" JSONB NOT NULL,
    "codigo_autenticidade" VARCHAR(100) NOT NULL,
    "caminhoArquivoPdf" VARCHAR(500),
    "statusDocumento" VARCHAR(50) NOT NULL DEFAULT 'EMITIDO',
    "usuarioId" INTEGER NOT NULL,
    "requerenteId" INTEGER NOT NULL,
    "modeloId" INTEGER NOT NULL,
    "responsavelId" INTEGER,
    "prefeituraId" INTEGER NOT NULL,
    "mandatoId" INTEGER NOT NULL,
    "exercicioId" INTEGER,

    CONSTRAINT "Certidao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Servidor_cpf_key" ON "Servidor"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "Servidor_matricula_key" ON "Servidor"("matricula");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_login_key" ON "Usuario"("login");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_servidorId_key" ON "Usuario"("servidorId");

-- CreateIndex
CREATE UNIQUE INDEX "Requerente_cpf_cnpj_key" ON "Requerente"("cpf_cnpj");

-- CreateIndex
CREATE UNIQUE INDEX "Responsavel_tecnico_cpf_key" ON "Responsavel_tecnico"("cpf");

-- CreateIndex
CREATE UNIQUE INDEX "Certidao_numeroCertidao_key" ON "Certidao"("numeroCertidao");

-- CreateIndex
CREATE UNIQUE INDEX "Certidao_codigo_autenticidade_key" ON "Certidao"("codigo_autenticidade");

-- AddForeignKey
ALTER TABLE "Usuario" ADD CONSTRAINT "Usuario_servidorId_fkey" FOREIGN KEY ("servidorId") REFERENCES "Servidor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExercicioAutoridade" ADD CONSTRAINT "ExercicioAutoridade_mandatoId_fkey" FOREIGN KEY ("mandatoId") REFERENCES "Mandato"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certidao" ADD CONSTRAINT "Certidao_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certidao" ADD CONSTRAINT "Certidao_requerenteId_fkey" FOREIGN KEY ("requerenteId") REFERENCES "Requerente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certidao" ADD CONSTRAINT "Certidao_modeloId_fkey" FOREIGN KEY ("modeloId") REFERENCES "Modelo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certidao" ADD CONSTRAINT "Certidao_responsavelId_fkey" FOREIGN KEY ("responsavelId") REFERENCES "Responsavel_tecnico"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certidao" ADD CONSTRAINT "Certidao_prefeituraId_fkey" FOREIGN KEY ("prefeituraId") REFERENCES "Prefeitura"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certidao" ADD CONSTRAINT "Certidao_mandatoId_fkey" FOREIGN KEY ("mandatoId") REFERENCES "Mandato"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certidao" ADD CONSTRAINT "Certidao_exercicioId_fkey" FOREIGN KEY ("exercicioId") REFERENCES "ExercicioAutoridade"("id") ON DELETE SET NULL ON UPDATE CASCADE;
