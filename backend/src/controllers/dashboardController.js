const dashboardService = require('../services/dashboardService');

const dashboardController = {
  obterResumo: async (req, res) => {
    try {
      const resumo = await dashboardService.obterResumo();
      return res.status(200).json(resumo);
    } catch (erro) {
      console.error(erro);
      return res.status(500).json({ erro: 'Erro ao carregar os indicadores do painel.' });
    }
  }
};

module.exports = dashboardController;