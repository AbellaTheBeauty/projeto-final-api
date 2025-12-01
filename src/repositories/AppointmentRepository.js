// importa a conexão ativa com o banco de dados (Singleton)
const db = require('../config/database');

class AppointmentRepository {
    
    
     // POST: cria agendamento
     // recebe: patientId (quem), doctorId (com quem), date (quando)
     // retorna: O ID do agendamento criado
     
    async create(appointmentData) {
        const { patientId, doctorId, date } = appointmentData;

        // o SQLite nativo não suporta 'await' (é baseado em callbacks)
        // envolvemos o código em uma Promise para "prometer" ao Controller que vamos devolver uma resposta (sucesso ou erro) no futuro
        return new Promise((resolve, reject) => {
            
            // db.run: Usado para comandos que alteram o banco (INSERT, UPDATE, DELETE)
            // as interrogações são placeholders de segurança contra SQL Injection
            // O driver substitui as  interrogações pelas variáveis do array [patientId, doctorId, date]
            db.run(
                `INSERT INTO appointments (patient_id, doctor_id, appointment_date) VALUES (?, ?, ?)`,
                [patientId, doctorId, date],
                function (err) {
                    // se der erro, rejeita a promessa.
                    if (err) reject(err);
                    
                    // se der certo, 'this.lastID' contém o ID automático gerado pelo banco para este novo registro.
                    else resolve(this.lastID);
                }
            );
        });
    }

    
     //GET: lista agendamentos
     // a função muda o comportamento dependendo de QUEM está pedindo
     // se for Médico: Ele quer ver o nome dos Pacientes.
     // se for Paciente: Ele quer ver o nome dos Médicos e Especialidade.
     
    async findAllByUserId(userId, role) {
        return new Promise((resolve, reject) => {
            let query = '';

            // logica condicional do sql
            if (role === 'doctor') {
                // cenário: O Doutor House logou.
                // 1. SELECT: Pegamos dados do agendamento e o nome do paciente (renomeado para patient_name).
                // 2. JOIN: Cruzamos a tabela appointments com users para descobrir o nome do paciente.
                // 3. WHERE: Filtramos onde o doctor_id bate com o ID desse médico.
                // (Subselect: Precisamos buscar o ID na tabela 'doctors' usando o userId do login).
                query = `
                    SELECT 
                        appointments.id, 
                        appointments.appointment_date, 
                        appointments.status, 
                        users.name as patient_name 
                    FROM appointments
                    JOIN users ON appointments.patient_id = users.id
                    WHERE doctor_id = (SELECT id FROM doctors WHERE user_id = ?)
                `;
            } else {
                // Cenário: O Paciente Lucas logou.
                // 1. JOIN doctors: Cruzamos para pegar dados médicos.
                // 2. JOIN users: Cruzamos DE NOVO para pegar o nome do médico (que está na tabela users).
                // 3. WHERE: Filtramos apenas agendamentos deste paciente.
                query = `
                    SELECT 
                        appointments.id, 
                        appointments.appointment_date, 
                        appointments.status, 
                        users.name as doctor_name, 
                        doctors.specialty
                    FROM appointments
                    JOIN doctors ON appointments.doctor_id = doctors.id
                    JOIN users ON doctors.user_id = users.id
                    WHERE patient_id = ?
                `;
            }

            // db.all: Usado para leitura (SELECT). Retorna todas as linhas encontradas.
            db.all(query, [userId], (err, rows) => {
                if (err) reject(err);
                else resolve(rows); // Retorna um array de objetos (JSON)
            });
        });
    }

    /**
     * DELETE: cancela agendamento
     * remove fisicamente o registro do banco de dados.
     */
    async delete(id) {
        return new Promise((resolve, reject) => {
            db.run(`DELETE FROM appointments WHERE id = ?`, [id], function (err) {
                if (err) reject(err);
                else resolve(); // resolve vazio, pois não precisamos retornar nada, só confirmar.
            });
        });
    }

    /**
     * PUT: reagenda/atualiza
     * altera apenas a data de um agendamento específico.
     */
    async update(id, newDate) {
        return new Promise((resolve, reject) => {
            // UPDATE: Comando SQL para modificar registros existentes.
            // SET appointment_date = ?: Define a nova data.
            // WHERE id = ?: Garante que só alteramos O agendamento solicitado.
            db.run(
                `UPDATE appointments SET appointment_date = ? WHERE id = ?`,
                [newDate, id],
                function (err) {
                    if (err) reject(err);
                    else resolve();
                }
            );
        });
    }

}

// exportamos uma instância (new) para usar o padrão Singleton.
// Assim, não precisamos dar 'new AppointmentRepository()' toda hora no Controller.
module.exports = new AppointmentRepository();