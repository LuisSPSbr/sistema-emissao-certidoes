const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuarioController');
const { verificarToken, apenasGestor } = require('../middlewares/authMiddleware');

router.post('/solicitar', usuarioController.solicitarCadastro);

router.use(verificarToken, apenasGestor);
router.get('/', usuarioController.listarTodos);
router.post('/', usuarioController.criar);
router.get('/:id', usuarioController.buscarPorId);
router.put('/:id', usuarioController.atualizar);
router.patch('/:id/status', usuarioController.alterarStatus);
router.delete('/:id', usuarioController.excluirDefinitivo);

module.exports = router;