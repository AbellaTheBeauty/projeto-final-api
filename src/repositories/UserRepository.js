// src/repositories/UserRepository.js
const db = require('../config/database');

class UserRepository {
    // busca usuário por email
    async findByEmail(email) {
        // envolvemos o código em uma Promise para poder usar 'await' no Controller
        return new Promise((resolve, reject) => {
            // a interrogação é um placeholder para evitar SQL Injection (segurança)
            db.get(`SELECT * FROM users WHERE email = ?`, [email], (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
    }

    // insere usuário novo
    async createUser(userData) {
        const { name, email, password, role } = userData;
        return new Promise((resolve, reject) => {
            db.run(
                `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
                [name, email, password, role],
                function (err) {
                    if (err) reject(err);
                    else resolve(this.lastID); // retorna o ID gerado para usar na tabela de doctors
                }
            );
        });
    }

    // insere dados específicos de médico
    async createDoctor(userId, doctorData) {
        const { specialty, crm } = doctorData;
        return new Promise((resolve, reject) => {
            db.run(
                `INSERT INTO doctors (user_id, specialty, crm) VALUES (?, ?, ?)`,
                [userId, specialty, crm],
                function (err) {
                    if (err) reject(err);
                    else resolve(this.lastID);
                }
            );
        });
    }
}

module.exports = new UserRepository();