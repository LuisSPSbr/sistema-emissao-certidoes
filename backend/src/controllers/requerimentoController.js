const requerimentoService = require('../services/requerimentoService');

const requerimentoController = {
  listarTodos: async (req, res) => {
    try {
      const requerimentos = await requerimentoService.listarTodos();
      return res.status(200).json(requerimentos);
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: 'Erro ao listar requerimentos.' });
    }
  },

  buscarPorId: async (req, res) => {
    try {
      const requerimento = await requerimentoService.buscarPorId(req.params.id);
      if (!requerimento) {
        return res.status(404).json({ erro: 'Requerimento não encontrado.' });
      }
      return res.status(200).json(requerimento);
    } catch (erro) {
      return res.status(500).json({ erro: 'Erro ao buscar requerimento.' });
    }
  },

  criar: async (req, res) => {
    try {
      const novoRequerimento = await requerimentoService.criar(req.body);
      return res.status(201).json(novoRequerimento);
    } catch (erro) {
      return res.status(400).json({ erro: 'Erro ao criar requerimento.' });
    }
  },

  atualizar: async (req, res) => {
    try {
      const atualizado = await requerimentoService.atualizar(req.params.id, req.body);
      return res.status(200).json(atualizado);
    } catch (erro) {
      return res.status(400).json({ erro: 'Erro ao atualizar requerimento.' });
    }
  },

  excluir: async (req, res) => {
    try {
      await requerimentoService.excluir(req.params.id);
      return res.status(204).send();
    } catch (erro) {
      const status = erro.message.includes('certidões emitidas') ? 400 : 500;
      return res.status(status).json({
        erro: erro.message || 'Erro ao excluir requerimento.'
      });
    }
  }
};

module.exports = requerimentoController;
