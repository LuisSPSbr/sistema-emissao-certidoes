const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
pool.on('error', (err) => console.error('Erro inesperado no pool do PostgreSQL:', err));

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

prisma.$connect().catch((err) => console.error('Erro ao conectar no banco:', err));

module.exports = prisma;