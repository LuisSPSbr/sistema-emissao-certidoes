const express = require('express');
const router = express.Router();
const responsavelTecnicoController = require('../controllers/responsavelTecnicoController');

router.get('/', responsavelTecnicoController.listarTodos);
router.post('/', responsavelTecnicoController.criar);

router.get('/:id', responsavelTecnicoController.buscarPorId);
router.put('/:id', responsavelTecnicoController.atualizar);
router.patch('/:id/status', responsavelTecnicoController.alterarStatus);

module.exports = router;