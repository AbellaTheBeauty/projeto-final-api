// importa o driver do SQLite 
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// define que o arquivo do banco sera salvo na pasta raiz da api
const dbPath = path.resolve(__dirname, '../../medscheduler.db');

// cria a conexão com o arquivo e se ele não existir, o SQLite cria sozinho.
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Erro ao conectar ao banco de dados:', err.message);
    } else {
        console.log('Conectado ao banco de dados SQLite.');
    }
});

// db.serialize garante que os comandos rodem em sequência 
db.serialize(() => {
    // tabela de usuarios que guarda login e senha
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT, -- ID único gerado automaticamente
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL, -- UNIQUE impede dois usuários com mesmo email
            password TEXT NOT NULL, -- Aqui vai o Hash da senha, nunca a senha real
            role TEXT NOT NULL -- Define se é 'patient' ou 'doctor'
        )
    `);

    //  tabela de medicos que guarda dados específicos
    // relacionamento 1:1 com Users
    db.run(`
        CREATE TABLE IF NOT EXISTS doctors (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL, -- Chave Estrangeira ligando à tabela users
            specialty TEXT NOT NULL,
            crm TEXT UNIQUE NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    `);

    // tabela de agendamentos
    // relacionamento N:N 
    db.run(`
        CREATE TABLE IF NOT EXISTS appointments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patient_id INTEGER NOT NULL, -- Quem agendou?
            doctor_id INTEGER NOT NULL,  -- Com quem?
            appointment_date TEXT NOT NULL,
            status TEXT DEFAULT 'agendado', 
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (patient_id) REFERENCES users(id),
            FOREIGN KEY (doctor_id) REFERENCES doctors(id)
        )
    `);
});

// exporta a conexão para ser usada nos Repositórios
module.exports = db;