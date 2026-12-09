const usuarioService = require('../services/usuarioService');
const { validarCPF } = require('../utils/validadores');

const usuarioController = {
  listarTodos: async (req, res) => {
    try {
      const usuarios = await usuarioService.listarTodos();
      return res.status(200).json(usuarios);
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: 'Erro ao listar usuários.' });
    }
  },

  buscarPorId: async (req, res) => {
  try {
    const { id } = req.params;

    if (isNaN(id)) {
      return res.status(400).json({ erro: 'O ID informado não é válido.' });
    }

    const usuario = await usuarioService.buscarPorId(id);

    if (!usuario) {
      return res.status(404).json({ erro: 'Usuário não encontrado.' });
    }

    delete usuario.senha;
    return res.status(200).json(usuario);

  } catch (erro) {
    console.error("Erro ao buscar usuário por ID:", erro);
    return res.status(500).json({ erro: 'Erro ao buscar detalhes do usuário.' });
  }
},

  criar: async (req, res) => {
    try {
      const { 
        nome, cpf, telefone, endereco, email, matricula, cargo, setor,
        senha, perfil, status 
      } = req.body;

      if (!validarCPF(cpf)) {
        return res.status(400).json({ erro: 'O CPF informado não é válido.' });
      }

      const loginGerado = cpf.replace(/\D/g, ''); 

      if (!nome || !cpf || !matricula || !loginGerado || !senha || !perfil) {
        return res.status(400).json({ 
          erro: 'Nome, CPF, matrícula, senha e perfil são obrigatórios.' 
        });
      }

      const novoCadastro = await usuarioService.criar({
        nome, cpf, telefone, endereco, email, matricula, cargo, setor,
        login: loginGerado,
        senha, perfil, status
      });

      return res.status(201).json(novoCadastro);
        } catch (erro) {
      console.error(erro);
      if (erro.code === 'P2002') {
        return res.status(400).json({ erro: 'Já existe um usuário ou servidor cadastrado com este CPF, matrícula ou login.' });
      }
      return res.status(500).json({ erro: 'Erro ao processar cadastro de usuário.' });
    }
  },

  solicitarCadastro: async (req, res) => {
    try {
      const { nome, cpf, matricula, setor, login, senha } = req.body;

      if (!nome || !cpf || !matricula || !login || !senha) {
        return res.status(400).json({ erro: 'Preencha todos os campos obrigatórios.' });
      }

      const novoCadastro = await usuarioService.criar({
        nome, 
        cpf, 
        matricula, 
        setor, 
        login, 
        senha,
        perfil: 'padrao', 
        status: false 
      });

      return res.status(201).json({ 
        mensagem: 'Solicitação enviada com sucesso. Aguarde aprovação.', 
        id: novoCadastro.id 
      });
        } catch (erro) {
      console.error(erro);
      if (erro.code === 'P2002') {
        return res.status(400).json({ erro: 'Já existe um usuário ou servidor cadastrado com este CPF, matrícula ou login.' });
      }
      return res.status(500).json({ erro: 'Erro ao solicitar cadastro de usuário.' });
    }
  },

  alterarStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      await usuarioService.alterarStatus(id, status);
      return res.status(200).json({ mensagem: 'Status do usuário atualizado.' });
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: 'Erro ao atualizar o status.' });
    }
  },

  atualizar: async (req, res) => {
    try {
      const { id } = req.params;
      const { nome, cpf, matricula, login, perfil } = req.body;

      if (!validarCPF(cpf)) {
        return res.status(400).json({ erro: 'O CPF informado não é válido.' });
      }

      if (!nome || !cpf || !matricula || !login || !perfil) {
        return res.status(400).json({ 
          erro: 'Nome, CPF, matrícula, login e perfil são obrigatórios.' 
        });
      }

      const usuarioAtualizado = await usuarioService.atualizar(id, req.body);
      return res.status(200).json(usuarioAtualizado);
        } catch (erro) {
      console.error(erro);
      if (erro.code === 'P2002') {
        return res.status(400).json({ erro: 'Já existe um usuário ou servidor cadastrado com este CPF, matrícula ou login.' });
      }
      return res.status(500).json({ erro: 'Erro ao atualizar cadastro de usuário.' });
    }
  },

  excluirDefinitivo: async (req, res) => {
    try {
      const { id } = req.params;
      
      if (isNaN(id)) {
        return res.status(400).json({ erro: 'O ID informado não é válido.' });
      }

      await usuarioService.excluirDefinitivo(id);
      return res.status(204).send();
    } catch (erro) {
      console.error("Erro ao excluir usuário definitivamente:", erro);
      
      if (erro.code === 'P2003') {
        return res.status(400).json({ 
          erro: 'Este usuário já emitiu certidões ou possui vínculos no sistema e não pode ser apagado do histórico. Mantenha-o apenas inativo.' 
        });
      }
      return res.status(500).json({ erro: 'Erro interno ao excluir o usuário.' });
    }
  }
};

module.exports = usuarioController;