const certidaoService = require('../services/certidaoService');
const pdfService = require('../services/pdfService');

const certidaoController = {
  listarTodas: async (req, res) => {
    try {
      const { numeroCertidao, requerenteId } = req.query;
      const certidoes = await certidaoService.listarTodas({ numeroCertidao, requerenteId });
      return res.status(200).json(certidoes);
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: 'Erro ao listar certidões.' });
    }
  },

  buscarPorId: async (req, res) => {
    try {
      const { id } = req.params;
      const certidao = await certidaoService.buscarPorId(id);
      if (!certidao) {
        return res.status(404).json({ mensagem: 'Certidão não encontrada.' });
      }
      return res.status(200).json(certidao);
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: 'Erro ao buscar detalhes da certidão.' });
    }
  },

  obterContextoEmissao: async (req, res) => {
    try {
      const contexto = await certidaoService.obterDadosParaEmissao();
      return res.status(200).json(contexto);
    } catch (erro) {
      console.error(erro);
      return res.status(400).json({ erro: erro.message });
    }
  },

  gerarPrevia: async (req, res) => {
    try {
      const contexto = await certidaoService.prepararContextoCertidao(req.body);
      return res.status(200).json({
        mensagem: 'Prévia gerada com sucesso.',
        cabecalhoPrefeitura: contexto.prefeitura,
        textoRenderizado: contexto.textoProcessado,
        observacao: req.body.observacao || null
      });
    } catch (erro) {
      console.error(erro);
      return res.status(400).json({ erro: erro.message || 'Erro ao gerar prévia da certidão.' });
    }
  },

  gerarPreviaPdf: async (req, res) => {
    try {
      const contexto = await certidaoService.prepararContextoCertidao(req.body);
      
      const pdfBuffer = await pdfService.gerarBufferCertidao({
        prefeitura: contexto.prefeitura,
        textoRenderizado: contexto.textoProcessado,
        observacao: req.body.observacao || null,
        codigoAutenticidade: null,
        dataEmissao: contexto.dataAtual
      });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="previa_certidao.pdf"');
      return res.send(pdfBuffer);
    } catch (erro) {
      console.error(erro);
      return res.status(400).json({ erro: erro.message || 'Erro ao gerar PDF de prévia.' });
    }
  },

  emitir: async (req, res) => {
    try {
      const { tipoNumeracao, numeroCertidao, usuarioId, requerimentoId, modeloId, responsavelId, dadosEspecificos } = req.body;

      if (!usuarioId || !requerimentoId || !modeloId || !responsavelId || !dadosEspecificos) {
        return res.status(400).json({
          erro: 'Faltam campos obrigatórios (usuarioId, requerimentoId, modeloId, responsavelId, dadosEspecificos).'
        });
      }

      if (tipoNumeracao !== 'sequencial' && !numeroCertidao) {
        return res.status(400).json({ 
          erro: 'O número da certidão é obrigatório para a numeração manual ou por requerimento.' 
        });
      }

      const certidaoEmitida = await certidaoService.emitir(req.body);
      return res.status(201).json(certidaoEmitida);
        } catch (erro) {
      console.error(erro);
      if (erro.code === 'P2002') {
        return res.status(400).json({ erro: 'Já existe uma certidão emitida com este número.' });
      }
      return res.status(400).json({ erro: erro.message || 'Erro ao emitir certidão.' });
    }
  },

  baixarPdf: async (req, res) => {
    try {
      const { id } = req.params;
      const segundaVia = req.query.segundaVia === 'true';
      const download = req.query.download === 'true';

      const certidao = await certidaoService.buscarPorId(id);

      if (!certidao) {
        return res.status(404).json({ mensagem: 'Certidão não encontrada.' });
      }

      const textoHistorico = certidao.dados?.textoFinalRenderizado || '';
      let observacaoFinal = certidao.observacao || '';

      if (segundaVia) {
        const agora = new Date();
        const carimbo = `2ª VIA emitida em ${agora.toLocaleDateString('pt-BR')} às ${agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}.`;
        observacaoFinal = observacaoFinal ? `${observacaoFinal}\n${carimbo}` : carimbo;
      }

      const pdfBuffer = await pdfService.gerarBufferCertidao({
        prefeitura: certidao.prefeitura,
        textoRenderizado: textoHistorico,
        observacao: observacaoFinal || null,
        codigoAutenticidade: certidao.codigo_autenticidade,
        dataEmissao: certidao.dataEmissao
      });

      const prefixo = segundaVia ? 'certidao_2via_' : 'certidao_';
      const nomeArquivo = `${prefixo}${certidao.numeroCertidao.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
      const disposicao = download ? 'attachment' : 'inline';

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `${disposicao}; filename="${nomeArquivo}"`);
      return res.send(pdfBuffer);
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: 'Erro ao gerar o arquivo PDF da certidão.' });
    }
  },

  retificar: async (req, res) => {
    try {
      const { id } = req.params;
      const atualizada = await certidaoService.retificar(id, req.body);
      return res.status(200).json(atualizada);
    } catch (erro) {
      console.error(erro);
      return res.status(400).json({ erro: erro.message || 'Erro ao retificar certidão.' });
    }
  },

  alterarStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      if (!['Emitida', 'Retificada', 'Inativada'].includes(status)) {
        return res.status(400).json({ erro: 'Status inválido.' });
      }
      const atualizada = await certidaoService.alterarStatus(id, status);
      return res.status(200).json(atualizada);
    } catch (erro) {
      console.error(erro);
      return res.status(400).json({ erro: erro.message || 'Erro ao alterar status da certidão.' });
    }
  },

  excluir: async (req, res) => {
    try {
      const { id } = req.params;
      await certidaoService.excluir(id);
      return res.status(204).send();
    } catch (erro) {
      console.error(erro);
      const status = erro.message.includes('inativadas') ? 400 : 500;
      return res.status(status).json({ erro: erro.message || 'Erro ao excluir certidão.' });
    }
  },

  validarAutenticidade: async (req, res) => {
    try {
      const { codigo } = req.params;
      const resultado = await certidaoService.validarAutenticidade(codigo);

      if (!resultado) {
        return res.status(404).json({ 
          valido: false, 
          mensagem: 'Nenhuma certidão encontrada com este código de autenticidade.' 
        });
      }

      if (resultado.dados?.status === 'Inativada') {
        return res.status(200).json({
          valido: false,
          mensagem: 'Esta certidão foi inativada pela prefeitura e não possui mais validade.',
          dadosCertidao: resultado
        });
      }

      return res.status(200).json({
        valido: true,
        mensagem: 'Documento autêntico emitido pelo município.',
        dadosCertidao: resultado
      });
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: 'Erro ao validar autenticidade.' });
    }
  }
};

module.exports = certidaoController;