const prisma = require('../prisma');

const mandatoService = {
  listarTodos: async () => {
    return await prisma.mandato.findMany({
      include: { exercicios: true },
      orderBy: { id: 'desc' }
    });
  },

  obterAtivo: async () => {
    return await prisma.mandato.findFirst({
      where: { status: true },
      include: { exercicios: true }
    });
  },

  criar: async (dados) => {
    return await prisma.$transaction(async (tx) => {
      await tx.mandato.updateMany({
        where: { status: true },
        data: { status: false }
      });

      const novoMandato = await tx.mandato.create({
        data: {
          nomeAutoridade: dados.nomePrefeito,
          cargo: 'Prefeito',
          dataInicio: new Date(dados.dataInicioMandato),
          dataFim: dados.dataFimMandato ? new Date(dados.dataFimMandato) : null,
          status: true
        }
      });

      if (dados.viceEmExercicio && dados.nomeVice) {
        await tx.exercicioAutoridade.create({
          data: {
            nomeAutoridade: dados.nomeVice,
            cargo: 'Vice-Prefeito',
            dataInicio: new Date(dados.dataInicioExercicio),
            dataFim: dados.dataFimExercicio ? new Date(dados.dataFimExercicio) : null,
            mandatoId: novoMandato.id
          }
        });
      }

      return novoMandato;
    });
  },

    atualizar: async (id, dados) => {
    const idNum = Number(id);

    return await prisma.$transaction(async (tx) => {
      const mandatoAtualizado = await tx.mandato.update({
        where: { id: idNum },
        data: {
          nomeAutoridade: dados.nomePrefeito,
          dataInicio: new Date(dados.dataInicioMandato),
          dataFim: dados.dataFimMandato ? new Date(dados.dataFimMandato) : null,
        }
      });

      const certidoesComExercicio = await tx.certidao.findMany({
        where: { mandatoId: idNum, exercicioId: { not: null } },
        select: { exercicioId: true }
      });
      const idsProtegidos = [...new Set(certidoesComExercicio.map(c => c.exercicioId))];

      await tx.exercicioAutoridade.deleteMany({
        where: {
          mandatoId: idNum,
          id: { notIn: idsProtegidos }
        }
      });

      if (dados.viceEmExercicio && dados.nomeVice) {
        if (idsProtegidos.length > 0) {
          await tx.exercicioAutoridade.update({
            where: { id: idsProtegidos[idsProtegidos.length - 1] },
            data: {
              nomeAutoridade: dados.nomeVice,
              dataInicio: new Date(dados.dataInicioExercicio),
              dataFim: dados.dataFimExercicio ? new Date(dados.dataFimExercicio) : null
            }
          });
        } else {
          await tx.exercicioAutoridade.create({
            data: {
              nomeAutoridade: dados.nomeVice,
              cargo: 'Vice-Prefeito',
              dataInicio: new Date(dados.dataInicioExercicio),
              dataFim: dados.dataFimExercicio ? new Date(dados.dataFimExercicio) : null,
              mandatoId: idNum
            }
          });
        }
      } else if (idsProtegidos.length > 0) {
        const ontem = new Date();
        ontem.setDate(ontem.getDate() - 1);
        await tx.exercicioAutoridade.updateMany({
          where: { id: { in: idsProtegidos } },
          data: { dataFim: ontem }
        });
      }

      return mandatoAtualizado;
    });
  },

  excluir: async (id) => {
    return await prisma.$transaction(async (tx) => {
      await tx.exercicioAutoridade.deleteMany({
        where: { mandatoId: Number(id) }
      });
      return await tx.mandato.delete({
        where: { id: Number(id) }
      });
    });
  },

  definirEmExercicio: async (id) => {
    return await prisma.$transaction(async (tx) => {
      await tx.mandato.updateMany({
        where: { status: true },
        data: { status: false }
      });

      return await tx.mandato.update({
        where: { id: Number(id) },
        data: { status: true }
      });
    });
  }
};

module.exports = mandatoService;