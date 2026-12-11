const authService = require('../services/authService');

const validarSenhaForte = (senha) => {
  return typeof senha === 'string' && /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(senha);
};

const authController = {
  login: async (req, res) => {
    try {
      const { login, senha } = req.body;

      if (!login || !senha) {
        return res.status(400).json({ erro: 'Login e senha são obrigatórios.' });
      }

      const resultado = await authService.login(login, senha);
      return res.status(200).json(resultado);
    } catch (erro) {
      console.error(erro);
      return res.status(401).json({ erro: erro.message || 'Falha na autenticação.' });
    }
  },

  esqueciSenha: async (req, res) => {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ erro: 'O e-mail cadastrado é obrigatório.' });
      }

      const resultado = await authService.esqueciSenha(email);
      return res.status(200).json(resultado);
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: erro.message || 'Erro ao processar recuperação de senha.' });
    }
  },

  redefinirSenha: async (req, res) => {
    try {
      const { token, novaSenha } = req.body;

      if (!token || !novaSenha) {
        return res.status(400).json({ erro: 'Token e nova senha são obrigatórios.' });
      }

      if (!validarSenhaForte(novaSenha)) {
        return res.status(400).json({
          erro: 'A senha deve ter no mínimo 8 caracteres, contendo letra maiúscula, letra minúscula e número.'
        });
      }

      const resultado = await authService.redefinirSenha(token, novaSenha);
      return res.status(200).json(resultado);
    } catch (erro) {
      console.error(erro);
      return res.status(400).json({ erro: erro.message || 'Erro ao redefinir a senha.' });
    }
  }
};

module.exports = authController;