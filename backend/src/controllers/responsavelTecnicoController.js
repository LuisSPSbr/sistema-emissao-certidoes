const responsavelTecnicoService = require('../services/responsavelTecnicoService');

const responsavelTecnicoController = {
  listarTodos: async (req, res) => {
    try {
      const responsaveis = await responsavelTecnicoService.listarTodos();
      return res.status(200).json(responsaveis);
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: 'Erro ao listar responsáveis técnicos.' });
    }
  },

  buscarPorId: async (req, res) => {
    try {
      const { id } = req.params;
      if (isNaN(id)) return res.status(400).json({ erro: 'ID inválido.' });

      const responsavel = await responsavelTecnicoService.buscarPorId(id);
      if (!responsavel) return res.status(404).json({ erro: 'Responsável não encontrado.' });

      return res.status(200).json(responsavel);
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: 'Erro ao buscar o responsável técnico.' });
    }
  },

  criar: async (req, res) => {
    try {
      const { nome, cpf, registro, tipo, email, status } = req.body;

      if (!nome || !cpf || !registro) {
        return res.status(400).json({ erro: 'Nome, CPF e Registro profissional são obrigatórios.' });
      }

      const novoResponsavel = await responsavelTecnicoService.criar({
        nome,
        cpf,
        registro,
        tipo,
        email,
        status
      });

      return res.status(201).json(novoResponsavel);
        } catch (erro) {
      console.error(erro);
      if (erro.code === 'P2002') {
        return res.status(400).json({ erro: 'Já existe um responsável técnico cadastrado com este CPF ou registro.' });
      }
      return res.status(500).json({ erro: 'Erro ao salvar responsável técnico.' });
    }
  },

  atualizar: async (req, res) => {
    try {
      const { id } = req.params;
      const { nome, cpf, registro, tipo, email } = req.body;

      if (isNaN(id)) return res.status(400).json({ erro: 'ID inválido.' });

      if (!nome || !cpf || !registro) {
        return res.status(400).json({ erro: 'Nome, CPF e Registro profissional são obrigatórios.' });
      }

      const responsavelAtualizado = await responsavelTecnicoService.atualizar(id, {
        nome, cpf, registro, tipo, email
      });

      return res.status(200).json(responsavelAtualizado);
        } catch (erro) {
      console.error(erro);
      if (erro.code === 'P2002') {
        return res.status(400).json({ erro: 'Já existe um responsável técnico cadastrado com este CPF ou registro.' });
      }
      return res.status(500).json({ erro: 'Erro ao atualizar responsável técnico.' });
    }
  },

  alterarStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (isNaN(id)) return res.status(400).json({ erro: 'ID inválido.' });

      await responsavelTecnicoService.atualizarStatus(id, status);
      return res.status(200).json({ mensagem: 'Status atualizado com sucesso.' });
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: 'Erro ao alterar o status do responsável.' });
    }
  }
};

module.exports = responsavelTecnicoController;