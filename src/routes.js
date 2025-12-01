const express = require('express');
const router = express.Router();

// importação dos Controllers
const AuthController = require('./controllers/AuthController');
const DoctorController = require('./controllers/DoctorController');
const AppointmentController = require('./controllers/AppointmentController');

// importação do Middleware de Segurança
const authMiddleware = require('./middlewares/authMiddleware');

// rotas  que não  precisam de  tokens
router.post('/auth/register', AuthController.register);
router.post('/auth/login', AuthController.login);

// rotas que precisam de tokens
// O comando router.use(authMiddleware) faz com que TUDO que estiver abaixo dele seja obrigado a ter um Token válido.
router.use(authMiddleware);

// rotas de Médicos
router.get('/doctors', DoctorController.index);

// rotas de Agendamento (CRUD Completo)
router.post('/appointments', AppointmentController.store); // POST (Criar)
router.get('/appointments', AppointmentController.index);  // GET (Ler)
router.put('/appointments/:id', AppointmentController.update); // PUT (Atualizar)
router.delete('/appointments/:id', AppointmentController.delete); // DELETE (Remover)

module.exports = router;