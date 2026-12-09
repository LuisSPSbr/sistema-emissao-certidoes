const requerenteService = require('../services/requerenteService');

const requerenteController = {
  listarTodos: async (req, res) => {
    try {
      const requerentes = await requerenteService.listarTodos();
      const requerentesFormatados = requerentes.map(req => ({
        ...req,
        cpf: req.cpf_cnpj
      }));
      return res.status(200).json(requerentesFormatados);
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: 'Erro interno ao listar requerentes.' });
    }
  },

  buscarPorId: async (req, res) => {
    try {
      const { id } = req.params;
      
      if (isNaN(id)) {
        return res.status(400).json({ erro: 'O ID informado não é válido.' });
      }

      const requerente = await requerenteService.buscarPorId(id);
      
      if (!requerente) {
        return res.status(404).json({ erro: 'Requerente não encontrado.' });
      }

      const payload = { ...requerente, cpf: requerente.cpf_cnpj };
      return res.status(200).json(payload);
    } catch (erro) {
      console.error("Erro ao buscar requerente:", erro);
      return res.status(500).json({ erro: 'Erro ao buscar detalhes do requerente.' });
    }
  },

  criar: async (req, res) => {
    try {
      const { nome, cpf, dataNascimento, telefone, email, endereco } = req.body;

      if (!nome || !cpf) {
        return res.status(400).json({ erro: 'Nome e CPF/CNPJ são obrigatórios.' });
      }

      const numerosDoc = cpf.replace(/\D/g, '');
      const tipoRequerente = numerosDoc.length > 11 ? 'J' : 'F';
      
      const dataNascFormatada = dataNascimento ? new Date(dataNascimento) : null;

      const novoRequerente = await requerenteService.criar({
        nome,
        cpf_cnpj: cpf,
        tipoRequerente,
        dataNascimento: dataNascFormatada,
        telefone,
        email,
        endereco
      });

      return res.status(201).json(novoRequerente);
        } catch (erro) {
      console.error(erro);
      if (erro.code === 'P2002') {
        return res.status(400).json({ erro: 'Já existe um requerente cadastrado com este CPF/CNPJ.' });
      }
      return res.status(500).json({ erro: 'Erro interno ao salvar requerente.' });
    }
  },

  atualizar: async (req, res) => {
    try {
      const { id } = req.params;
      const { nome, cpf, dataNascimento, telefone, email, endereco } = req.body;

      if (isNaN(id)) {
        return res.status(400).json({ erro: 'ID inválido.' });
      }

      if (!nome || !cpf) {
        return res.status(400).json({ erro: 'Nome e CPF/CNPJ são obrigatórios.' });
      }

      const numerosDoc = cpf.replace(/\D/g, '');
      const tipoRequerente = numerosDoc.length > 11 ? 'J' : 'F';
      const dataNascFormatada = dataNascimento ? new Date(dataNascimento) : null;

      const requerenteAtualizado = await requerenteService.atualizar(id, {
        nome,
        cpf_cnpj: cpf,
        tipoRequerente,
        dataNascimento: dataNascFormatada,
        telefone,
        email,
        endereco
      });

      return res.status(200).json(requerenteAtualizado);
        } catch (erro) {
      console.error(erro);
      if (erro.code === 'P2002') {
        return res.status(400).json({ erro: 'Já existe um requerente cadastrado com este CPF/CNPJ.' });
      }
      return res.status(500).json({ erro: 'Erro ao atualizar requerente.' });
    }
  },

  alterarStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (isNaN(id)) {
        return res.status(400).json({ erro: 'O ID informado não é válido.' });
      }

      await requerenteService.alterarStatus(id, status);
      return res.status(200).json({ mensagem: 'Status do requerente atualizado.' });
    } catch (erro) {
      console.error("Erro ao alterar status do requerente:", erro);
      return res.status(500).json({ erro: 'Erro ao atualizar o status.' });
    }
  },

  excluirDefinitivo: async (req, res) => {
    try {
      const { id } = req.params;
      
      if (isNaN(id)) {
        return res.status(400).json({ erro: 'O ID informado não é válido.' });
      }

      await requerenteService.excluirDefinitivo(id);
      return res.status(204).send();
    } catch (erro) {
      console.error("Erro ao excluir requerente definitivamente:", erro);
      
      if (erro.code === 'P2003') {
        return res.status(400).json({ 
          erro: 'Este requerente já possui certidões ou requerimentos vinculados e não pode ser apagado do histórico. Mantenha-o inativo.' 
        });
      }
      return res.status(500).json({ erro: 'Erro interno ao excluir o requerente.' });
    }
  }
};

module.exports = requerenteController;