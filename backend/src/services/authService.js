const prisma = require('../prisma');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const transporter = require('../utils/mailer');
const JWT_SECRET = process.env.JWT_SECRET || 'chave_secreta_tcc_prefeitura_barao_2026';

const authService = {
  login: async (login, senha) => {
    const usuario = await prisma.usuario.findFirst({
      where: { login },
      include: { servidor: true }
    });

    if (!usuario) {
      throw new Error('Usuário ou senha inválidos.');
    }

    if (!usuario.status) {
      throw new Error('Este usuário está inativo. Contate o gestor do sistema.');
    }

    const senhaValida = await bcrypt.compare(senha, usuario.senha);
    if (!senhaValida) {
      throw new Error('Usuário ou senha inválidos.');
    }

    const token = jwt.sign(
      {
        id: usuario.id,
        login: usuario.login,
        perfil: usuario.perfil,
        nomeServidor: usuario.servidor?.nome
      },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    const { senha: _, ...dadosUsuario } = usuario;

    return {
      usuario: dadosUsuario,
      token
    };
  },

  esqueciSenha: async (email) => {
    const servidor = await prisma.servidor.findFirst({
      where: { email },
      include: { usuario: true }
    });

    if (!servidor || !servidor.usuario) {
      return { mensagem: 'Se o e-mail existir, receberá um link de recuperação em breve.' };
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiracao = new Date(Date.now() + 3600000);

    await prisma.usuario.update({
      where: { id: servidor.usuario.id },
      data: {
        token_recuperacao: token,
        token_expiracao: expiracao
      }
    });

    const linkRecuperacao = `http://localhost:5173/nova-senha?token=${token}`;

    await transporter.sendMail({
      from: `"Sistema de Certidões" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Recuperação de Senha',
      html: `
        <h3>Prefeitura Municipal - Sistema de Certidões</h3>
        <p>Olá, ${servidor.nome},</p>
        <p>Recebemos um pedido para redefinir a sua senha. Clique no link abaixo para criar uma nova:</p>
        <a href="${linkRecuperacao}" style="display:inline-block;padding:10px 20px;background:#2563eb;color:#fff;text-decoration:none;border-radius:6px;">Redefinir Minha Senha</a>
        <p>Se não solicitou esta alteração, ignore este e-mail.</p>
      `
    });

    return { mensagem: 'Se o e-mail existir, receberá um link de recuperação em breve.' };
  },

  redefinirSenha: async (token, novaSenha) => {
    const usuario = await prisma.usuario.findFirst({
      where: {
        token_recuperacao: token,
        token_expiracao: { gte: new Date() }
      }
    });

    if (!usuario) {
      throw new Error('Link inválido ou expirado. Solicite a recuperação novamente.');
    }

    const salt = await bcrypt.genSalt(10);
    const senhaHash = await bcrypt.hash(novaSenha, salt);

    await prisma.usuario.update({
      where: { id: usuario.id },
      data: {
        senha: senhaHash,
        token_recuperacao: null,
        token_expiracao: null
      }
    });

    return { mensagem: 'Senha redefinida com sucesso.' };
  }
};

module.exports = authService;