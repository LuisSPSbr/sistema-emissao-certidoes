const express = require('express');
const router = express.Router();
const mandatoController = require('../controllers/mandatoController');

router.get('/', mandatoController.listarTodos);
router.get('/ativo', mandatoController.obterAtivo);
router.post('/', mandatoController.criar);
router.patch('/:id/exercicio', mandatoController.definirEmExercicio);
router.put('/:id', mandatoController.atualizar);
router.delete('/:id', mandatoController.excluir);

module.exports = router;