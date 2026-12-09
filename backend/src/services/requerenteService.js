const prisma = require('../prisma');

const requerenteService = {
  listarTodos: async () => {
    return await prisma.requerente.findMany();
  },

  buscarPorId: async (id) => {
    return await prisma.requerente.findUnique({
      where: { id: Number(id) }
    });
  },

  criar: async (dados) => {
    return await prisma.requerente.create({
      data: dados,
    });
  },

  atualizar: async (id, dados) => {
    return await prisma.requerente.update({
      where: { id: Number(id) },
      data: dados
    });
  },

  alterarStatus: async (id, novoStatus) => {
    return await prisma.requerente.update({
      where: { id: Number(id) },
      data: { status: novoStatus }
    });
  },

  excluirDefinitivo: async (id) => {
    return await prisma.requerente.delete({
      where: { id: Number(id) }
    });
  }
};

module.exports = requerenteService;