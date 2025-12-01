const jwt = require('jsonwebtoken');
const SECRET_KEY = 'minha_chave_secreta_super_poderosa'; // deve ser igual à usada no login

// um middleware sempre recebe (req, res, next)
module.exports = (req, res, next) => {
    // tenta pegar o token do cabeçalho da requisição
    const authHeader = req.headers.authorization;

    // se não tiver token ele bloqueia imediatamente (Erro 401: Unauthorized)
    if (!authHeader) {
        return res.status(401).json({ error: 'Nenhum token fornecido' });
    }

    // o token vem no formato "Bearer" e um codigo gigante. Usamos o split para separar e pegar só o código
    const parts = authHeader.split(' ');

    if (parts.length !== 2) {
        return res.status(401).json({ error: 'Erro no Token' });
    }

    const [scheme, token] = parts;

    // 3. verifica se o token é válido usando a chave secreta
    jwt.verify(token, SECRET_KEY, (err, decoded) => {
        if (err) {
            return res.status(401).json({ error: 'Token inválido' });
        }

        // se o token for válido, pegamos o ID do usuário que estava criptografado nele e salvamos dentro da variável 'req'
        // assim, o próximo o controller saberá quem é o usuário sem consultar o banco
        req.userId = decoded.id;
        req.userRole = decoded.role;

        // autoriza a passagem para a próxima função (controller)
        return next(); 
    });
};