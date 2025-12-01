const AppointmentRepository = require('../repositories/AppointmentRepository');

class AppointmentController {
    
    // POST: cria agendamento
    async store(req, res) {
        const { doctor_id, date } = req.body;
        // o ID do paciente NÃO vem do corpo da requisição (que pode ser falsificado)
        // vem do req.userId, que foi injetado pelo Middleware de autenticação
        const patient_id = req.userId; 

        try {
            await AppointmentRepository.create({
                patientId: patient_id,
                doctorId: doctor_id,
                date: date
            });
            return res.status(201).json({ message: 'Consulta agendada com sucesso!' });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erro ao agendar consulta.' });
        }
    }

    // GET: lista agendamentos
    async index(req, res) {
        try {
            // passamos o ID e o cargo para o repositório decidir o que mostrar
            // (se for médico vê seus pacientes, se for paciente vê seus médicos)
            const appointments = await AppointmentRepository.findAllByUserId(req.userId, req.userRole);
            return res.json(appointments);
        } catch (error) {
            return res.status(500).json({ error: 'Erro ao buscar consultas.' });
        }
    }

    // DELETE: Cancela
    async delete(req, res) {
        const { id } = req.params; // pega o ID da URL (/appointments/1)
        try {
            await AppointmentRepository.delete(id);
            return res.json({ message: 'Consulta cancelada.' });
        } catch (error) {
            return res.status(500).json({ error: 'Erro ao cancelar.' });
        }
    }

    // PUT: reagendaa (Atualiza Data)
    async update(req, res) {
        const { id } = req.params; 
        const { date } = req.body; 

        try {
            await AppointmentRepository.update(id, date);
            return res.json({ message: 'Consulta reagendada com sucesso!' });
        } catch (error) {
            return res.status(500).json({ error: 'Erro ao reagendar.' });
        }
    }

}

module.exports = new AppointmentController();