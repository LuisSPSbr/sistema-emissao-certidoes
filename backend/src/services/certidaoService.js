const prisma = require('../prisma');
const crypto = require('crypto');

function processarTextoModelo(conteudoModelo, mapaVariaveis) {
  return conteudoModelo.replace(/\{\{(\w+)\}\}/g, (match, chave) => {
    return mapaVariaveis[chave] !== undefined ? mapaVariaveis[chave] : match;
  });
}

function gerarCodigoAutenticidade() {
  const hash = crypto.randomBytes(6).toString('hex').toUpperCase();
  return `${hash.slice(0, 4)}-${hash.slice(4, 8)}-${hash.slice(8, 12)}`;
}

const certidaoService = {
  listarTodas: async (filtros = {}) => {
    const { numeroCertidao, requerenteId } = filtros;
    
    const where = {};
    if (numeroCertidao) where.numeroCertidao = { contains: numeroCertidao };
    if (requerenteId) where.requerenteId = Number(requerenteId);

    return await prisma.certidao.findMany({
      where,
      include: {
        requerente: true,
        modelo: { select: { nomemodelo: true } },
        responsavel: { select: { nome: true, registro: true } },
        usuario: { select: { login: true, servidor: { select: { nome: true } } } }
      },
      orderBy: { dataEmissao: 'desc' }
    });
  },

  buscarPorId: async (id) => {
    return await prisma.certidao.findUnique({
      where: { id: Number(id) },
      include: {
        requerente: true,
        modelo: true,
        responsavel: true,
        prefeitura: true,
        mandato: true,
        exercicio: true
      }
    });
  },

  validarAutenticidade: async (codigo) => {
    return await prisma.certidao.findFirst({
      where: { codigo_autenticidade: codigo },
      select: {
        numeroCertidao: true,
        dataEmissao: true,
        autoridade: true,
        codigo_autenticidade: true,
        dados: true,
        modelo: { select: { nomemodelo: true } },
        requerente: { select: { nome: true } },
        prefeitura: { select: { nome: true, cnpj: true } }
      }
    });
  },

  obterDadosParaEmissao: async () => {
    const dataAtual = new Date();

    const prefeitura = await prisma.prefeitura.findFirst();
    if (!prefeitura) throw new Error('Dados da prefeitura não configurados.');

    const mandatoAtivo = await prisma.mandato.findFirst({
      where: { status: true },
      include: { exercicios: true }
    });

    if (!mandatoAtivo) throw new Error('Nenhum mandato ativo configurado no sistema.');

    const exercicioVigente = mandatoAtivo.exercicios.find(ex => {
      const inicio = new Date(ex.dataInicio);
      const fim = ex.dataFim ? new Date(ex.dataFim) : null;
      inicio.setHours(0, 0, 0, 0);
      if (fim) fim.setHours(23, 59, 59, 999);
      
      return dataAtual >= inicio && (!fim || dataAtual <= fim);
    });

    const assinante = exercicioVigente ? {
      nome: exercicioVigente.nomeAutoridade,
      cargo: exercicioVigente.cargo,
      mandatoId: mandatoAtivo.id,
      exercicioId: exercicioVigente.id
    } : {
      nome: mandatoAtivo.nomeAutoridade,
      cargo: mandatoAtivo.cargo,
      mandatoId: mandatoAtivo.id,
      exercicioId: null
    };

    return { prefeitura, assinante };
  },

  prepararContextoCertidao: async (payload) => {
    const {
      numeroCertidao,
      requerimentoId,
      modeloId,
      responsavelId,
      dadosEspecificos
    } = payload;

    const { prefeitura, assinante } = await certidaoService.obterDadosParaEmissao();

    const [modelo, requerimento, responsavel] = await Promise.all([
      prisma.modelo.findUnique({ where: { id: Number(modeloId) } }),
      prisma.requerimento.findUnique({ 
        where: { id: Number(requerimentoId) },
        include: { requerente: true }
      }),
      prisma.responsavel_tecnico.findUnique({ where: { id: Number(responsavelId) } })
    ]);

    if (!modelo) throw new Error('Modelo de certidão não encontrado.');
    if (!requerimento) throw new Error('Requerimento não encontrado.');
    if (!responsavel) throw new Error('Responsável técnico não encontrado.');

    const requerente = requerimento.requerente;
    const dataAtual = new Date();
    const dataEmissaoFormatada = dataAtual.toLocaleDateString('pt-BR', {
      day: '2-digit', month: 'long', year: 'numeric'
    });

    const variaveis = {
      tipo_certidao: modelo.nomemodelo.toUpperCase(),
      numero_doc: numeroCertidao,
      numero_requerimento: requerimento.numero,
      data_requerimento: new Date(requerimento.data_criacao).toLocaleDateString('pt-BR'),

      requerente_nome: requerente.nome,
      requerente_cpf: requerente.cpf_cnpj,

      municipio_nome: dadosEspecificos?.municipio_nome || prefeitura.nome || 'Barão',
      municipio_uf: dadosEspecificos?.municipio_uf || 'RS',
      municipio_cep: dadosEspecificos?.municipio_cep || '95730-000',
      data_emissao: dataEmissaoFormatada,

      nome_prefeito: assinante.nome,
      nome_funcao: assinante.cargo,
      nome_responsavel: `${responsavel.nome} - ${responsavel.registro}`,
      funcao_responsavel: responsavel.tipo,

      ...dadosEspecificos
    };

    const textoProcessado = processarTextoModelo(modelo.conteudo, variaveis);

    return {
      prefeitura,
      assinante,
      modelo,
      requerente,
      requerimento,
      responsavel,
      variaveis,
      textoProcessado,
      dataAtual
    };
  },

  emitir: async (payload) => {
    const contexto = await certidaoService.prepararContextoCertidao(payload);
    const codigoAutenticidade = gerarCodigoAutenticidade();
    
    const anoAtual = contexto.dataAtual.getFullYear();
    let numeroFinal = payload.numeroCertidao;

        if (payload.tipoNumeracao === 'sequencial') {
      const certidoesDoAno = await prisma.certidao.findMany({
        where: {
          dataEmissao: {
            gte: new Date(`${anoAtual}-01-01T00:00:00.000Z`),
            lte: new Date(`${anoAtual}-12-31T23:59:59.999Z`)
          }
        },
        select: { numeroCertidao: true }
      });

      const regexSequencial = new RegExp(`^(\\d+)\\/${anoAtual}$`);
      let maiorSequencial = 0;

      for (const c of certidoesDoAno) {
        const match = c.numeroCertidao?.match(regexSequencial);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maiorSequencial) maiorSequencial = num;
        }
      }

      numeroFinal = `${String(maiorSequencial + 1).padStart(3, '0')}/${anoAtual}`;
    }

    contexto.variaveis.numero_doc = numeroFinal;
    const textoFinalAtualizado = processarTextoModelo(contexto.modelo.conteudo, contexto.variaveis);

    const snapshotDados = {
      status: 'Emitida',
      variaveisUtilizadas: contexto.variaveis,
      textoFinalRenderizado: textoFinalAtualizado
    };

    const novaCertidao = await prisma.certidao.create({
      data: {
        numeroCertidao: numeroFinal,
        dataEmissao: contexto.dataAtual,
        observacao: payload.observacao || null,
        autoridade: `${contexto.assinante.nome} (${contexto.assinante.cargo})`,
        statusDocumento: 'Emitida',
        dados: snapshotDados,
        codigo_autenticidade: codigoAutenticidade,
        usuarioId: Number(payload.usuarioId),
        requerenteId: contexto.requerente.id,
        requerimentoId: contexto.requerimento.id,
        modeloId: Number(payload.modeloId),
        responsavelId: Number(payload.responsavelId),
        prefeituraId: contexto.prefeitura.id,
        mandatoId: contexto.assinante.mandatoId,
        exercicioId: contexto.assinante.exercicioId || null
      }
    });

    return novaCertidao;
  },

  retificar: async (id, { textoFinalRenderizado, observacao, motivoRetificacao }) => {
    const certidao = await prisma.certidao.findUnique({ where: { id: Number(id) } });
    if (!certidao) throw new Error('Certidão não encontrada.');

    const dadosAtuais = certidao.dados && typeof certidao.dados === 'object' ? certidao.dados : {};
    if (dadosAtuais.status === 'Inativada') {
      throw new Error('Não é possível retificar uma certidão inativada.');
    }

    const novosDados = {
      ...dadosAtuais,
      status: 'Retificada',
      textoFinalRenderizado: textoFinalRenderizado ?? dadosAtuais.textoFinalRenderizado,
      motivoRetificacao: motivoRetificacao || dadosAtuais.motivoRetificacao || null,
      retificadaEm: new Date().toISOString()
    };

    return await prisma.certidao.update({
      where: { id: Number(id) },
      data: {
        statusDocumento: 'Retificada',
        observacao: observacao !== undefined ? observacao : certidao.observacao,
        dados: novosDados
      }
    });
  },

  alterarStatus: async (id, novoStatus) => {
    const certidao = await prisma.certidao.findUnique({ where: { id: Number(id) } });
    if (!certidao) throw new Error('Certidão não encontrada.');

    const dadosAtuais = certidao.dados && typeof certidao.dados === 'object' ? certidao.dados : {};

    const novosDados = {
      ...dadosAtuais,
      status: novoStatus,
      inativadaEm: novoStatus === 'Inativada' ? new Date().toISOString() : null
    };

    return await prisma.certidao.update({
      where: { id: Number(id) },
      data: {statusDocumento: novoStatus, 
        dados: novosDados 
      }
    });
  },

  excluir: async (id) => {
    const certidao = await prisma.certidao.findUnique({ where: { id: Number(id) } });
    if (!certidao) throw new Error('Certidão não encontrada.');

    const statusAtual = certidao.dados?.status || 'Emitida';
    if (statusAtual !== 'Inativada') {
      throw new Error('Somente certidões inativadas podem ser excluídas.');
    }

    return await prisma.certidao.delete({
      where: { id: Number(id) }
    });
  }
};

module.exports = certidaoService;
