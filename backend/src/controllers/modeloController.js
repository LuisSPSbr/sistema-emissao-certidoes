const modeloService = require('../services/modeloService');

async function criar(req, res) {
    try {
        const { nomemodelo, setor, conteudo } = req.body;

        if (!nomemodelo || !conteudo) {
            return res.status(400).json({ erro: 'O nome e o conteúdo do modelo são obrigatórios.' });
        }

        const modelo = await modeloService.criarModelo({ nomemodelo, setor, conteudo });
        return res.status(201).json(modelo);
    } catch (erro) {
        console.error('Erro ao criar modelo:', erro);
        return res.status(500).json({ erro: 'Erro interno ao processar a requisição.' });
    }
}

async function listar(req, res) {
    try {
        const apenasAtivos = req.query.ativos === 'true';
        const modelos = apenasAtivos
            ? await modeloService.listarModelosAtivos()
            : await modeloService.listarTodos();
        return res.status(200).json(modelos);
    } catch (erro) {
        console.error('Erro ao listar modelos:', erro);
        return res.status(500).json({ erro: 'Erro interno ao buscar os modelos.' });
    }
}

async function alterarStatus(req, res) {
    try {
        const { id } = req.params;
        const { status } = req.body;

        await modeloService.alterarStatus(id, status);
        return res.status(200).json({ mensagem: 'Status do modelo atualizado.' });
    } catch (erro) {
        console.error('Erro ao atualizar status:', erro);
        return res.status(500).json({ erro: 'Erro ao atualizar o status.' });
    }
}

async function atualizar(req, res) {
    try {
        const { id } = req.params;
        const { nomemodelo, setor, conteudo } = req.body;

        if (!conteudo) {
            return res.status(400).json({ erro: 'O conteúdo do modelo é obrigatório.' });
        }

        const modeloAtualizado = await modeloService.atualizarModelo(id, { nomemodelo, setor, conteudo });
        return res.status(200).json(modeloAtualizado);
    } catch (erro) {
        console.error('Erro ao atualizar modelo:', erro);
        if (erro.message === 'Modelo não encontrado.') {
            return res.status(404).json({ erro: erro.message });
        }
        return res.status(500).json({ erro: 'Erro interno ao atualizar o modelo.' });
    }
}

module.exports = {
    criar,
    listar,
    atualizar,
    alterarStatus
};