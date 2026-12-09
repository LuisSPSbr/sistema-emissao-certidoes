const prisma = require('../prisma');

const dashboardService = {
  obterResumo: async () => {
    const agora = new Date();
    const inicioDoMes = new Date(agora.getFullYear(), agora.getMonth(), 1);

    const [
      totalCertidoes,
      certidoesNoMes,
      totalRequerentes,
      totalModelosAtivos,
      totalResponsaveisAtivos,
      ultimasCertidoes,
      agrupamentoPorModelo
    ] = await Promise.all([
      prisma.certidao.count(),
      prisma.certidao.count({
        where: {
          dataEmissao: { gte: inicioDoMes }
        }
      }),
      prisma.requerente.count(),
      prisma.modelo.count({ where: { status: true } }),
      prisma.responsavel_tecnico.count({ where: { status: true } }),
      
      prisma.certidao.findMany({
        take: 5,
        orderBy: { dataEmissao: 'desc' },
        select: {
          id: true,
          numeroCertidao: true,
          dataEmissao: true,
          codigo_autenticidade: true,
          requerente: { select: { nome: true, cpf_cnpj: true } },
          modelo: { select: { nomemodelo: true } }
        }
      }),

      prisma.certidao.groupBy({
        by: ['modeloId'],
        _count: { id: true }
      })
    ]);

    const modelos = await prisma.modelo.findMany({
      select: { id: true, nomemodelo: true }
    });

    const estatisticasPorModelo = agrupamentoPorModelo.map((item) => {
      const modeloEncontrado = modelos.find((m) => m.id === item.modeloId);
      return {
        modeloId: item.modeloId,
        nomeModelo: modeloEncontrado ? modeloEncontrado.nomemodelo : 'Modelo Desconhecido',
        quantidade: item._count.id
      };
    });

    return {
      indicadoresGerais: {
        totalCertidoes,
        certidoesNoMes,
        totalRequerentes,
        totalModelosAtivos,
        totalResponsaveisAtivos
      },
      estatisticasPorModelo,
      ultimasCertidoes
    };
  }
};

module.exports = dashboardService;