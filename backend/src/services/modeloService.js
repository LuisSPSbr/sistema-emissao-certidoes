const prisma = require('../prisma');

async function criarModelo(dados) {
    const novoModelo = await prisma.modelo.create({
        data: {
            nomemodelo: dados.nomemodelo,
            setor: dados.setor || null,
            conteudo: dados.conteudo,
            versao: 1,
            status: true
        }
    });
    return novoModelo;
}

async function listarModelosAtivos() {
    return await prisma.modelo.findMany({
        where: { status: true },
        orderBy: { nomemodelo: 'asc' }
    });
}

async function atualizarModelo(idAntigo, dados) {
    const modeloAtual = await prisma.modelo.findUnique({
        where: { id: parseInt(idAntigo) }
    });

    if (!modeloAtual) {
        throw new Error('Modelo não encontrado.');
    }

    const [modeloDesativado, novoModelo] = await prisma.$transaction([
        prisma.modelo.update({
            where: { id: parseInt(idAntigo) },
            data: { status: false }
        }),
        prisma.modelo.create({
            data: {
                nomemodelo: dados.nomemodelo || modeloAtual.nomemodelo,
                setor: dados.setor !== undefined ? dados.setor : modeloAtual.setor,
                conteudo: dados.conteudo,
                versao: modeloAtual.versao + 1,
                status: true
            }
        })
    ]);

    return novoModelo;
}

async function listarTodos() {
    return await prisma.modelo.findMany({
        orderBy: { id: 'desc' }
    });
}

async function alterarStatus(id, novoStatus) {
    return await prisma.modelo.update({
        where: { id: parseInt(id) },
        data: { status: novoStatus }
    });
}

module.exports = {
    criarModelo,
    listarModelosAtivos,
    atualizarModelo,
    listarTodos,
    alterarStatus
};