const Appointment = require('../models/Appointment');
const emailService = require('../services/emailService');
const moment = require('moment');

class AppointmentController {
  async create(req, res) {
    try {
      const userId = req.user.id;
      const appointmentData = {
        ...req.body,
        user_id: userId
      };

      // Verificar se o horário está disponível
      const { appointment_date, appointment_time } = appointmentData;
      const availableTimes = await Appointment.getAvailableTimes(appointment_date);
      
      if (!availableTimes.includes(appointment_time)) {
        return res.status(400).json({
          success: false,
          message: 'Horário não disponível para esta data'
        });
      }

      // Criar agendamento
      const appointment = await Appointment.create(appointmentData);

      // Buscar dados completos do agendamento para o e-mail
      const fullAppointment = await Appointment.findById(appointment.id);

      // Enviar e-mail de confirmação
      try {
        await emailService.sendAppointmentConfirmation(fullAppointment);
      } catch (emailError) {
        console.error('Erro ao enviar e-mail de confirmação:', emailError);
      }

      res.status(201).json({
        success: true,
        message: 'Agendamento criado com sucesso',
        data: { appointment }
      });
    } catch (error) {
      console.error('Erro ao criar agendamento:', error);
      
      // Verificar se é erro de constraint de horário duplicado
      if (error.message && error.message.includes('duplicate key value violates unique constraint "idx_appointments_unique_time"')) {
        return res.status(400).json({
          success: false,
          message: 'Este horário já está ocupado. Por favor, escolha outro horário disponível.'
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor'
      });
    }
  }

  async getById(req, res) {
    try {
      const { id } = req.params;
      const appointment = await Appointment.findById(id);

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Agendamento não encontrado'
        });
      }

      // Verificar se o usuário tem permissão para ver este agendamento
      if (req.user.role !== 'admin' && appointment.user_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Acesso negado'
        });
      }

      res.json({
        success: true,
        data: { appointment }
      });
    } catch (error) {
      console.error('Erro ao buscar agendamento:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor'
      });
    }
  }

  async getUserAppointments(req, res) {
    try {
      const userId = req.user.id;
      const { 
        page = 1, 
        limit = 50, 
        status, 
        startDate, 
        endDate, 
        petType, 
        reason 
      } = req.query;
      const offset = (page - 1) * limit;

      console.log('Buscando agendamentos para usuário:', userId);
      console.log('Filtros aplicados:', { status, startDate, endDate, petType, reason });
      console.log('User object:', req.user);
      
      const appointments = await Appointment.findByUserIdWithFilters(
        userId, 
        { status, startDate, endDate, petType, reason },
        limit, 
        offset
      );
      console.log('Agendamentos encontrados:', appointments);
      
      const total = await Appointment.countByUserIdWithFilters(userId, { status, startDate, endDate, petType, reason });

      res.json({
        success: true,
        data: {
          appointments,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit)
          }
        }
      });
    } catch (error) {
      console.error('Erro ao buscar agendamentos do usuário:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor'
      });
    }
  }

  async getAllAppointments(req, res) {
    try {
      const { page = 1, limit = 20, status } = req.query;
      const offset = (page - 1) * limit;

      const appointments = await Appointment.listAll(limit, offset, status);
      const total = await Appointment.count();

      res.json({
        success: true,
        data: {
          appointments,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            pages: Math.ceil(total / limit)
          }
        }
      });
    } catch (error) {
      console.error('Erro ao buscar agendamentos:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor'
      });
    }
  }

  async getAppointmentsByDate(req, res) {
    try {
      const { date } = req.params;
      
      // Validar formato da data
      if (!moment(date, 'YYYY-MM-DD', true).isValid()) {
        return res.status(400).json({
          success: false,
          message: 'Formato de data inválido. Use YYYY-MM-DD'
        });
      }

      const appointments = await Appointment.findByDate(date);

      res.json({
        success: true,
        data: { appointments }
      });
    } catch (error) {
      console.error('Erro ao buscar agendamentos por data:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor'
      });
    }
  }

  async getAppointmentsByDateRange(req, res) {
    try {
      const { startDate, endDate } = req.query;
      
      // Validar formato das datas
      if (!moment(startDate, 'YYYY-MM-DD', true).isValid() || 
          !moment(endDate, 'YYYY-MM-DD', true).isValid()) {
        return res.status(400).json({
          success: false,
          message: 'Formato de data inválido. Use YYYY-MM-DD'
        });
      }

      const appointments = await Appointment.findByDateRange(startDate, endDate);

      res.json({
        success: true,
        data: { appointments }
      });
    } catch (error) {
      console.error('Erro ao buscar agendamentos por período:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor'
      });
    }
  }

  async getAvailableTimes(req, res) {
    try {
      const { date } = req.params;
      
      // Validar formato da data
      if (!moment(date, 'YYYY-MM-DD', true).isValid()) {
        return res.status(400).json({
          success: false,
          message: 'Formato de data inválido. Use YYYY-MM-DD'
        });
      }

      const availableTimes = await Appointment.getAvailableTimes(date);

      res.json({
        success: true,
        data: { times: availableTimes }
      });
    } catch (error) {
      console.error('Erro ao buscar horários disponíveis:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor'
      });
    }
  }

  async update(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Buscar agendamento
      const appointment = await Appointment.findById(id);
      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Agendamento não encontrado'
        });
      }

      // Verificar permissões
      if (req.user.role !== 'admin' && appointment.user_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Acesso negado'
        });
      }

      // Se estiver alterando data/horário, verificar disponibilidade
      if (updateData.appointment_date || updateData.appointment_time) {
        const date = updateData.appointment_date || appointment.appointment_date;
        const time = updateData.appointment_time || appointment.appointment_time;
        
        const availableTimes = await Appointment.getAvailableTimes(date);
        
        // Se for o mesmo agendamento, incluir o horário atual
        // Converter horário do banco para formato sem segundos para comparação
        const currentTime = appointment.appointment_time.substring(0, 5);
        if (date === appointment.appointment_date && time === currentTime) {
          availableTimes.push(time);
        }
        
        if (!availableTimes.includes(time)) {
          return res.status(400).json({
            success: false,
            message: 'Horário não disponível para esta data'
          });
        }
      }

      // Atualizar agendamento
      const updatedAppointment = await Appointment.update(id, updateData);

      // Buscar dados completos para o e-mail
      const fullAppointment = await Appointment.findById(id);

      // Enviar e-mail de confirmação se a data/horário foi alterada
      if (updateData.appointment_date || updateData.appointment_time) {
        try {
          await emailService.sendAppointmentConfirmation(fullAppointment);
        } catch (emailError) {
          console.error('Erro ao enviar e-mail de confirmação:', emailError);
        }
      }

      res.json({
        success: true,
        message: 'Agendamento atualizado com sucesso',
        data: { appointment: updatedAppointment }
      });
    } catch (error) {
      console.error('Erro ao atualizar agendamento:', error);
      
      // Verificar se é erro de constraint de horário duplicado
      if (error.message && error.message.includes('duplicate key value violates unique constraint "idx_appointments_unique_time"')) {
        return res.status(400).json({
          success: false,
          message: 'Este horário já está ocupado. Por favor, escolha outro horário disponível.'
        });
      }
      
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor'
      });
    }
  }

  async updateStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      // Buscar agendamento
      const appointment = await Appointment.findById(id);
      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Agendamento não encontrado'
        });
      }

      // Apenas admins podem alterar status
      if (req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Apenas administradores podem alterar o status'
        });
      }

      // Atualizar status
      const updatedAppointment = await Appointment.updateStatus(id, status);

      // Buscar dados completos para o e-mail
      const fullAppointment = await Appointment.findById(id);

      // Enviar e-mail de cancelamento se o status for 'cancelled'
      if (status === 'cancelled') {
        try {
          await emailService.sendAppointmentCancellation(fullAppointment);
        } catch (emailError) {
          console.error('Erro ao enviar e-mail de cancelamento:', emailError);
        }
      }

      res.json({
        success: true,
        message: 'Status do agendamento atualizado com sucesso',
        data: { appointment: updatedAppointment }
      });
    } catch (error) {
      console.error('Erro ao atualizar status do agendamento:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor'
      });
    }
  }

  async cancel(req, res) {
    try {
      const { id } = req.params;

      // Buscar agendamento
      const appointment = await Appointment.findById(id);
      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Agendamento não encontrado'
        });
      }

      // Verificar permissões
      if (req.user.role !== 'admin' && appointment.user_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Acesso negado'
        });
      }

      // Verificar se o agendamento pode ser cancelado
      if (appointment.status !== 'scheduled') {
        return res.status(400).json({
          success: false,
          message: 'Apenas agendamentos agendados podem ser cancelados'
        });
      }

      // Cancelar agendamento
      const cancelledAppointment = await Appointment.updateStatus(id, 'cancelled');

      // Buscar dados completos para o e-mail
      const fullAppointment = await Appointment.findById(id);

      // Enviar e-mail de cancelamento
      try {
        await emailService.sendAppointmentCancellation(fullAppointment);
      } catch (emailError) {
        console.error('Erro ao enviar e-mail de cancelamento:', emailError);
      }

      res.json({
        success: true,
        message: 'Agendamento cancelado com sucesso',
        data: { appointment: cancelledAppointment }
      });
    } catch (error) {
      console.error('Erro ao cancelar agendamento:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor'
      });
    }
  }

  async delete(req, res) {
    try {
      const { id } = req.params;

      // Buscar agendamento
      const appointment = await Appointment.findById(id);
      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Agendamento não encontrado'
        });
      }

      // Apenas admins podem deletar agendamentos
      if (req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Apenas administradores podem deletar agendamentos'
        });
      }

      // Deletar agendamento
      await Appointment.delete(id);

      res.json({
        success: true,
        message: 'Agendamento deletado com sucesso'
      });
    } catch (error) {
      console.error('Erro ao deletar agendamento:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor'
      });
    }
  }

  async getStatistics(req, res) {
    try {
      // Apenas admins podem ver estatísticas
      if (req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Acesso negado'
        });
      }

      const totalAppointments = await Appointment.count();
      const scheduledAppointments = await Appointment.countByStatus('scheduled');
      const completedAppointments = await Appointment.countByStatus('completed');
      const cancelledAppointments = await Appointment.countByStatus('cancelled');

      res.json({
        success: true,
        data: {
          statistics: {
            total: totalAppointments,
            scheduled: scheduledAppointments,
            completed: completedAppointments,
            cancelled: cancelledAppointments
          }
        }
      });
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor'
      });
    }
  }
}

module.exports = new AppointmentController();
