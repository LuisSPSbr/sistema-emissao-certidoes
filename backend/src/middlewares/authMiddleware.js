const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'chave_secreta_tcc_prefeitura_barao_2026';

const authMiddleware = {
  verificarToken: (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({ erro: 'Token de autenticação não fornecido.' });
    }

    const [, token] = authHeader.split(' ');

    try {
      const decodificado = jwt.verify(token, JWT_SECRET);
      req.usuarioLogado = decodificado;
      return next();
    } catch (erro) {
      return res.status(401).json({ erro: 'Token inválido ou expirado. Faça login novamente.' });
    }
  },

  apenasGestor: (req, res, next) => {
    if (req.usuarioLogado?.perfil !== 'ADMIN' && req.usuarioLogado?.perfil !== 'GESTOR') {
      return res.status(403).json({ erro: 'Acesso negado. Permissão exclusiva para gestores.' });
    }
    return next();
  }
};

module.exports = authMiddleware;