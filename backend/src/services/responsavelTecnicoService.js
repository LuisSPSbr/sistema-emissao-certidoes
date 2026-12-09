const prisma = require('../prisma');

const responsavelTecnicoService = {
  listarTodos: async () => {
    return await prisma.responsavel_tecnico.findMany();
  },

  buscarPorId: async (id) => {
    return await prisma.responsavel_tecnico.findUnique({
      where: { id: Number(id) }
    });
  },

  criar: async (dados) => {
    return await prisma.responsavel_tecnico.create({
      data: {
        ...dados,
        status: dados.status ?? true
      }
    });
  },

  atualizar: async (id, dados) => {
    return await prisma.responsavel_tecnico.update({
      where: { id: Number(id) },
      data: dados
    });
  },

  atualizarStatus: async (id, status) => {
    return await prisma.responsavel_tecnico.update({
      where: { id: Number(id) },
      data: { status }
    });
  }
};

module.exports = responsavelTecnicoService;