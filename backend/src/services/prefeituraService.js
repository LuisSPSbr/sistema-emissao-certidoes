const prisma = require('../prisma');

const prefeituraService = {
  obterDados: async () => {
    return await prisma.prefeitura.findFirst();
  },

  salvarDados: async (dados) => {
    const prefeituraExistente = await prisma.prefeitura.findFirst();

    if (prefeituraExistente) {
      return await prisma.prefeitura.update({
        where: { id: prefeituraExistente.id },
        data: dados,
      });
    } else {
      return await prisma.prefeitura.create({
        data: dados,
      });
    }
  }
};

module.exports = prefeituraService;