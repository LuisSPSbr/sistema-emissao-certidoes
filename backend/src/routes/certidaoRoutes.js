const express = require('express');
const router = express.Router();
const certidaoController = require('../controllers/certidaoController');

router.get('/certidoes', certidaoController.listarTodas);
router.get('/certidoes/contexto-emissao', certidaoController.obterContextoEmissao);
router.get('/certidoes/validar/:codigo', certidaoController.validarAutenticidade);
router.get('/certidoes/:id', certidaoController.buscarPorId);
router.get('/certidoes/:id/pdf', certidaoController.baixarPdf);

router.post('/certidoes/previa', certidaoController.gerarPrevia);
router.post('/certidoes/previa/pdf', certidaoController.gerarPreviaPdf);
router.post('/certidoes', certidaoController.emitir);

router.put('/certidoes/:id/retificar', certidaoController.retificar);
router.patch('/certidoes/:id/status', certidaoController.alterarStatus);
router.delete('/certidoes/:id', certidaoController.excluir);

module.exports = router;
