const prisma = require('../prisma');
const bcrypt = require('bcryptjs');

const usuarioService = {
  listarTodos: async () => {
    return await prisma.usuario.findMany({
      include: {
        servidor: true
      },
      omit: {
        senha: true
      }
    });
  },

  buscarPorId: async (id) => {
    return await prisma.usuario.findUnique({
      where: { id: Number(id) },
      include: {
        servidor: true
      }
    });
  },

  atualizar: async (id, dados) => {
    const { 
      nome, cpf, telefone, endereco, email, matricula, cargo, setor,
      login, senha, perfil 
    } = dados;

    return await prisma.$transaction(async (tx) => {
      const usuarioExistente = await tx.usuario.findUnique({
        where: { id: Number(id) }
      });

      if (!usuarioExistente) throw new Error('Usuário não encontrado.');

      await tx.servidor.update({
        where: { id: usuarioExistente.servidorId },
        data: {
          nome, cpf, telefone, endereco, email, 
          matricula: Number(matricula), cargo, setor
        }
      });

      const dadosUsuario = { login, perfil };
      
      if (senha && senha.trim() !== '') {
        const salt = await bcrypt.genSalt(10);
        dadosUsuario.senha = await bcrypt.hash(senha, salt);
      }

      const usuarioAtualizado = await tx.usuario.update({
        where: { id: Number(id) },
        data: dadosUsuario,
        include: { servidor: true }
      });

      delete usuarioAtualizado.senha;
      return usuarioAtualizado;
    });
  },

  criar: async (dados) => {
    const { 
      nome, cpf, telefone, endereco, email, matricula, cargo, setor,
      login, senha, perfil, status 
    } = dados;

    const salt = await bcrypt.genSalt(10);
    const senhaCriptografada = await bcrypt.hash(senha, salt);

    return await prisma.$transaction(async (tx) => {
      const novoServidor = await tx.servidor.create({
        data: {
          nome,
          cpf,
          telefone,
          endereco,
          email,
          matricula: Number(matricula),
          cargo,
          setor
        }
      });

      const novoUsuario = await tx.usuario.create({
        data: {
          login,
          senha: senhaCriptografada,
          perfil,
          status: status ?? true,
          servidorId: novoServidor.id
        },
        include: {
          servidor: true
        }
      });

      delete novoUsuario.senha;
      return novoUsuario;
    });
  },

  alterarStatus: async (id, novoStatus) => {
    return await prisma.usuario.update({
      where: { id: Number(id) },
      data: { status: novoStatus }
    });
  },

excluirDefinitivo: async (id) => {
    return await prisma.$transaction(async (tx) => {
      const usuario = await tx.usuario.findUnique({
        where: { id: Number(id) }
      });

      if (!usuario) throw new Error('Usuário não encontrado.');

      await tx.usuario.delete({
        where: { id: Number(id) }
      });

      await tx.servidor.delete({
        where: { id: usuario.servidorId }
      });
    });
  }
};

module.exports = usuarioService;