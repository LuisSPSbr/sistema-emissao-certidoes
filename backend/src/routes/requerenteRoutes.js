const express = require('express');
const router = express.Router();
const requerenteController = require('../controllers/requerenteController');

router.get('/requerentes', requerenteController.listarTodos);
router.post('/requerentes', requerenteController.criar);

router.get('/requerentes/:id', requerenteController.buscarPorId);
router.put('/requerentes/:id', requerenteController.atualizar);
router.patch('/requerentes/:id/status', requerenteController.alterarStatus);
router.delete('/requerentes/:id', requerenteController.excluirDefinitivo);

module.exports = router;