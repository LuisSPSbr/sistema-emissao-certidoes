# Sistema Municipal de Emissão de Certidões

Sistema web desenvolvido como Trabalho de Conclusão de Curso (TCC) em Análise e Desenvolvimento de Sistemas (ADS) para digitalizar, padronizar e conferir rastreabilidade ao fluxo de emissão, gestão e validação pública de certidões municipais.

## Funcionalidades Principais

* **Autenticação e Controle de Acesso (RBAC):** Login com JWT (`jsonwebtoken`), criptografia de senhas (`bcryptjs`), recuperação de senha por e-mail e perfis de acesso distintos (**Administrador** e **Usuário Padrão**).
* **Portal Público de Validação:** Consulta aberta para qualquer cidadão verificar a autenticidade e a validade de uma certidão por meio do código único impresso no documento.
* **Emissão de Certidões com PDF Dinâmico:** Geração de documentos em PDF (`PDFKit`) com cabeçalho institucional (brasão do município), pré-visualização antes da emissão definitiva, preenchimento automático de variáveis dinâmicas e suporte a numeração sequencial automática, por requerimento ou manual.
* **Gestão do Ciclo de Vida do Documento:** Consulta com filtros avançados (status, modelo e período), paginação, emissão de 2ª via com carimbo de data/hora, retificação com registro de motivo, inativação/reativação, exclusão segura e exportação de relatórios em CSV.
* **Gestão de Mandatos e Substituições:** Controle de mandatos de Prefeitos e períodos de exercício temporário do Vice-Prefeito, definindo automaticamente a autoridade assinante vigente no momento da emissão.
* **Editor de Modelos:** Criação e versionamento de modelos de certidões com editor de texto rico (`React Quill`) e inserção assistida de variáveis dinâmicas.
* **Cadastros Base e LGPD:** Gestão de Requerentes (Pessoa Física e Jurídica), Requerimentos/Protocolos, Responsáveis Técnicos e Usuários, com validação de CPF/CNPJ, bloqueio de duplicidades e mascaramento de documentos nas listagens em conformidade com a LGPD.
* **Painel de Indicadores (Dashboard):** Resumo atualizado de certidões emitidas no mês, requerentes cadastrados, modelos ativos e atalho rápido para as últimas emissões.

## Tecnologias Utilizadas

### Back-end

* **Node.js** + **Express**
* **Prisma ORM v7** (`@prisma/adapter-pg`)
* **PostgreSQL**
* **PDFKit** (geração de PDFs)
* **JSON Web Token (JWT)** & **bcryptjs** (autenticação e segurança)
* **Multer** (upload do brasão institucional)
* **Nodemailer** (envio de e-mail para recuperação de senha)

### Front-end

* **React** + **Vite**
* **React Router DOM**
* **Axios**
* **Lucide React** (ícones)
* **React Quill** (editor de modelos)

## Estrutura do Repositório

```text
PE_ADS_2026/
├── backend/
│   ├── prisma/          # Schema e migrações do banco de dados
│   ├── src/
│   │   ├── controllers/ # Regras de entrada/saída HTTP
│   │   ├── middlewares/ # Autenticação JWT e upload de arquivos
│   │   ├── routes/      # Definição das rotas da API
│   │   ├── services/    # Regras de negócio e geração de PDF
│   │   ├── utils/       # Validadores e envio de e-mail
│   │   ├── prisma.js    # Instância singleton do Prisma Client
│   │   └── server.js    # Ponto de entrada da API
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/  # Layout, Brasão e proteção de rotas
    │   ├── contexts/    # Notificações (toasts) e modais de confirmação
    │   ├── pages/       # Telas do sistema e portal público
    │   ├── services/    # Configuração do Axios com interceptor JWT
    │   └── utils/       # Mascaramento de documentos (LGPD)
    └── package.json
```

## Pré-requisitos

* **Node.js** (v18 ou superior)
* **PostgreSQL** instalado e em execução
* **npm**

## Como Executar Localmente

### 1. Clonar o repositório

```bash
git clone https://github.com/LuisSPSbr/sistema-emissao-certidoes.git
cd sistema-emissao-certidoes
```

### 2. Configurar e iniciar o Back-end

```bash
cd backend
npm install
```

Crie um arquivo `.env` na pasta `backend/` com as seguintes variáveis:

```env
DATABASE_URL="postgresql://USUARIO:SENHA@localhost:5432/NOME_DO_BANCO?schema=public"
PORT=3000
JWT_SECRET="sua_chave_secreta_jwt"
EMAIL_USER="seu_email@gmail.com"
EMAIL_PASS="sua_senha_de_app"
```

Execute as migrações do banco de dados e inicie o servidor:

```bash
npx prisma migrate dev
npm start
```

A API estará disponível em `http://localhost:3000`.

### 3. Configurar e iniciar o Front-end

Em um novo terminal, a partir da raiz do projeto:

```bash
cd frontend
npm install
npm run dev
```

A aplicação estará disponível em `http://localhost:5173`.

## Contexto Acadêmico

Projeto desenvolvido como Trabalho de Conclusão de Curso (TCC) no curso de Tecnologia em Análise e Desenvolvimento de Sistemas (2026).