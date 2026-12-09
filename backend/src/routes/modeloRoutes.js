const express = require('express');
const router = express.Router();
const modeloController = require('../controllers/modeloController');

router.get('/', modeloController.listar);
router.post('/', modeloController.criar);

router.put('/:id', modeloController.atualizar);
router.patch('/:id/status', modeloController.alterarStatus);

module.exports = router;