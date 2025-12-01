// http://localhost:3000/api/

// carrega variáveis de ambiente 
require('dotenv').config(); 
 
// importa o framework Express 
const express = require('express');
// importa o CORS (permite que navegadores/frontends acessem a API)
const cors = require('cors');

// importa a conexão com o banco de dados. 
const db = require('./src/config/database'); 

// importa o arquivo dos endereços da api
const routes = require('./src/routes'); 

// inicializa a aplicação express
const app = express();

// configura a API para entender json
app.use(express.json()); 
// habilita o CORS para segurança do navegador
app.use(cors());

// iforma o express usar as rotas definidas no arquivo routes.js
app.use('/api', routes);

// Define a porta do servidor (3000 é o padrão se não houver outra)
const PORT = process.env.PORT || 3000;

// Liga o servidor e fica "escutando" requisições
app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});