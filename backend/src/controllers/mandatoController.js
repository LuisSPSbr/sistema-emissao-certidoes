const mandatoService = require('../services/mandatoService');

const mandatoController = {
  listarTodos: async (req, res) => {
    try {
      const mandatos = await mandatoService.listarTodos();
      return res.status(200).json(mandatos);
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: 'Erro ao listar mandatos.' });
    }
  },

  obterAtivo: async (req, res) => {
    try {
      const ativo = await mandatoService.obterAtivo();
      if (!ativo) {
        return res.status(404).json({ mensagem: 'Nenhuma autoridade definida como em exercício.' });
      }
      return res.status(200).json(ativo);
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: 'Erro ao buscar mandato em exercício.' });
    }
  },

  criar: async (req, res) => {
    try {
      const novoMandato = await mandatoService.criar(req.body);
      return res.status(201).json(novoMandato);
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: 'Erro ao cadastrar mandato.' });
    }
  },

  atualizar: async (req, res) => {
    try {
      const { id } = req.params;
      const mandatoAtualizado = await mandatoService.atualizar(id, req.body);
      return res.status(200).json(mandatoAtualizado);
    } catch (erro) {
      console.error(erro);
      if (erro.code === 'P2003') {
        return res.status(400).json({
          erro: 'Não foi possível remover o exercício anterior pois já existem certidões vinculadas a ele.'
        });
      }
      return res.status(500).json({ erro: 'Erro ao atualizar mandato.' });
    }
  },

  excluir: async (req, res) => {
    try {
      const { id } = req.params;
      await mandatoService.excluir(id);
      return res.status(204).send();
    } catch (erro) {
      console.error(erro);
      if (erro.code === 'P2003') {
        return res.status(400).json({
          erro: 'Este mandato já possui certidões emitidas vinculadas e não pode ser excluído do histórico.'
        });
      }
      return res.status(500).json({ erro: 'Erro ao excluir mandato.' });
    }
  },

  definirEmExercicio: async (req, res) => {
    try {
      const { id } = req.params;
      const mandatoAtivado = await mandatoService.definirEmExercicio(id);
      return res.status(200).json(mandatoAtivado);
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: 'Erro ao alterar autoridade em exercício.' });
    }
  }
};

module.exports = mandatoController;