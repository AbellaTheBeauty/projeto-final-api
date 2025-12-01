const bcrypt = require('bcryptjs'); // criptografa senhas
const jwt = require('jsonwebtoken'); // cria tokens
const UserRepository = require('../repositories/UserRepository');

const SECRET_KEY = 'minha_chave_secreta_super_poderosa'; 

class AuthController {
    
    // cadastro
    async register(req, res) {
        const { name, email, password, role, specialty, crm } = req.body;

        try {
            // não permite emails  duplicados
            const userExists = await UserRepository.findByEmail(email);
            if (userExists) return res.status(400).json({ error: 'Email já cadastrado.' });

            // gera o hash da senha
            const hashedPassword = await bcrypt.hash(password, 10);

            // chama o repositório para salvar no banco
            const userId = await UserRepository.createUser({ name, email, password: hashedPassword, role });

            // salva dados extras caso for médico
            if (role === 'doctor') {
                if (!specialty || !crm) return res.status(400).json({ error: 'Médicos precisam de CRM.' });
                await UserRepository.createDoctor(userId, { specialty, crm });
            }
            
            // retorna 201 (created)
            return res.status(201).json({ message: 'Usuário cadastrado com sucesso!', userId });

        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erro no servidor' });
        }
    }

    // login
    async login(req, res) {
        const { email, password } = req.body;

        try {
            // busca o usuário
            const user = await UserRepository.findByEmail(email);
            if (!user) {
                return res.status(401).json({ error: 'Usuário ou senha inválidos' });
            }

            // compara a senha enviada com o Hash do banco
            const isValidPassword = await bcrypt.compare(password, user.password);
            if (!isValidPassword) {
                return res.status(401).json({ error: 'Usuário ou senha inválidos' });
            }

            // gera o Token JWT (crachá de acesso)
            const token = jwt.sign(
                { id: user.id, role: user.role }, 
                SECRET_KEY,
                { expiresIn: '1h' } 
            );

            // retorna o token para o frontend usar nas próximas requisições
            return res.status(200).json({
                message: 'Login realizado com sucesso!',
                token,
                user: { id: user.id, name: user.name, role: user.role }
            });

        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erro no login' });
        }
    }
}

module.exports = new AuthController();