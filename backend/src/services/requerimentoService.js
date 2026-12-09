const prisma = require('../prisma');

const parseDataLocal = (dataStr) => {
  if (!dataStr) return new Date();
  return dataStr.includes('T') ? new Date(dataStr) : new Date(`${dataStr}T12:00:00`);
};

const requerimentoService = {
  listarTodos: async () => {
    return await prisma.requerimento.findMany({
      include: {
        requerente: true,
        _count: {
          select: { certidoes: true }
        }
      },
      orderBy: { data_criacao: 'desc' }
    });
  },

  buscarPorId: async (id) => {
    return await prisma.requerimento.findUnique({
      where: { id: Number(id) },
      include: { requerente: true }
    });
  },

  criar: async (dados) => {
    return await prisma.requerimento.create({
      data: {
        numero: dados.numero,
        descricao: dados.descricao,
        data_criacao: parseDataLocal(dados.dataCriacao),
        requerenteId: Number(dados.requerenteId)
      }
    });
  },

  atualizar: async (id, dados) => {
    return await prisma.requerimento.update({
      where: { id: Number(id) },
      data: {
        numero: dados.numero,
        descricao: dados.descricao,
        data_criacao: parseDataLocal(dados.dataCriacao),
        requerenteId: Number(dados.requerenteId)
      }
    });
  },

  excluir: async (id) => {
    const idNum = Number(id);

    const totalCertidoes = await prisma.certidao.count({
      where: { requerimentoId: idNum }
    });

    if (totalCertidoes > 0) {
      throw new Error('Não é possível excluir um requerimento que já possui certidões emitidas.');
    }

    return await prisma.requerimento.delete({
      where: { id: idNum }
    });
  }
};

module.exports = requerimentoService;
