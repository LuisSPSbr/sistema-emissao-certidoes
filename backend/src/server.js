require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    projeto: 'Sistema de Emissão de Certidões',
    status: 'Servidor Online',
    arquitetura: 'MVC com Services',
    orm: 'Prisma v7'
  });
});

const PORT = process.env.PORT || 3000;

const modeloRoutes = require('./routes/modeloRoutes');
const prefeituraRoutes = require('./routes/prefeituraRoutes');
const requerenteRoutes = require('./routes/requerenteRoutes');
const responsavelTecnicoRoutes = require('./routes/responsavelTecnicoRoutes');
const mandatoRoutes = require('./routes/mandatoRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');
const certidaoRoutes = require('./routes/certidaoRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const authRoutes = require('./routes/authRoutes');
const requerimentoRoutes = require('./routes/requerimentoRoutes');

app.use('/auth', authRoutes);
app.use('/modelos', modeloRoutes);
app.use('/requerimentos', requerimentoRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/usuarios',usuarioRoutes);
app.use('/prefeitura', prefeituraRoutes);
app.use('/mandatos', mandatoRoutes);
app.use('/uploads', express.static('uploads'));
app.use('/responsaveis', responsavelTecnicoRoutes);
app.use(requerenteRoutes);
app.use(certidaoRoutes);

app.listen(PORT, () => {
  console.log(`Servidor inicializado com sucesso!`);
  console.log(`Teste no navegador acessando: http://localhost:${PORT}`);
});