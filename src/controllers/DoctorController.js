const db = require('../config/database');

class DoctorController {
    // GET: lista todos os médicos
    async index(req, res) {
        // query SQL direta com JOIN para trazer os dados do médico + dados do usuário (nome/email)
        const query = `
            SELECT doctors.id, doctors.specialty, doctors.crm, users.name, users.email 
            FROM doctors 
            JOIN users ON doctors.user_id = users.id
        `;

        db.all(query, [], (err, rows) => {
            if (err) {
                return res.status(500).json({ error: 'Erro ao buscar médicos' });
            }
            return res.json(rows); // retorna o array de médicos
        });
    }
}

module.exports = new DoctorController();