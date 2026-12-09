const prefeituraService = require('../services/prefeituraService');

const prefeituraController = {
  obterDados: async (req, res) => {
    try {
      const prefeitura = await prefeituraService.obterDados();
      if (!prefeitura) {
        return res.status(404).json({ mensagem: 'Dados da prefeitura ainda não cadastrados.' });
      }
      return res.status(200).json(prefeitura);
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: 'Erro interno ao buscar os dados da prefeitura.' });
    }
  },

  salvarDados: async (req, res) => {
    try {
      const { nome, cnpj, telefone, endereco } = req.body;
      const logotipo = req.file ? req.file.path.replace(/\\/g, '/') : undefined;

      if (!nome || !cnpj) {
        return res.status(400).json({ erro: 'Os campos Nome e CNPJ são obrigatórios.' });
      }

      const dadosPrefeitura = { nome, cnpj, telefone, endereco };
      if (logotipo) dadosPrefeitura.logotipo = logotipo;

      const resultado = await prefeituraService.salvarDados(dadosPrefeitura);
      return res.status(200).json(resultado);
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: 'Erro ao salvar os dados da prefeitura.' });
    }
  }
};

module.exports = prefeituraController;