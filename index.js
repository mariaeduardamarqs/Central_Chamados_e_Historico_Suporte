const express = require('express');
const app = express();
app.use(express.json());


// Só carrega a SUA rota!
const equipamentoRoutes = require('./src/routes/EquipamentoRoutes');


app.use('/equipamentos', equipamentoRoutes);


app.get('/', (req, res) => {
  res.send('Servidor de teste do item 15 rodando!');
});


app.listen(3000, () => {
  console.log('Teste rodando em http://localhost:3000');
});