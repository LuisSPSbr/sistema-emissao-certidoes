const express = require('express');
const router = express.Router();
const prefeituraController = require('../controllers/prefeituraController');
const upload = require('../middlewares/upload');

router.get('/', prefeituraController.obterDados);
router.post('/', upload.single('logotipo'), prefeituraController.salvarDados);
router.put('/', upload.single('logotipo'), prefeituraController.salvarDados);

module.exports = router;