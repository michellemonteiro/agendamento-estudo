const db = require('../config/database');
const moment = require('moment');

class Appointment {
  static async create(appointmentData) {
    const { 
      user_id, 
      pet_name, 
      pet_type, 
      pet_breed, 
      appointment_date, 
      appointment_time, 
      reason, 
      notes = '' 
    } = appointmentData;
    
    const query = `
      INSERT INTO appointments (
        user_id, pet_name, pet_type, pet_breed, 
        appointment_date, appointment_time, reason, notes, 
        status, created_at, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'scheduled', NOW(), NOW())
      RETURNING *
    `;
    
    const values = [
      user_id, pet_name, pet_type, pet_breed, 
      appointment_date, appointment_time, reason, notes
    ];
    
    try {
      const result = await db.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Erro ao criar agendamento: ${error.message}`);
    }
  }

  static async findById(id) {
    const query = `
      SELECT a.*, u.name as user_name, u.email as user_email, u.phone as user_phone
      FROM appointments a
      JOIN users u ON a.user_id = u.id
      WHERE a.id = $1
    `;
    
    try {
      const result = await db.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Erro ao buscar agendamento: ${error.message}`);
    }
  }

  static async findByUserId(userId, limit = 50, offset = 0) {
    const query = `
      SELECT * FROM appointments 
      WHERE user_id = $1 
      ORDER BY appointment_date DESC, appointment_time DESC
      LIMIT $2 OFFSET $3
    `;
    
    try {
      const result = await db.query(query, [userId, limit, offset]);
      return result.rows;
    } catch (error) {
      throw new Error(`Erro ao buscar agendamentos do usuário: ${error.message}`);
    }
  }

  static async findByUserIdWithFilters(userId, filters = {}, limit = 50, offset = 0) {
    let query = `
      SELECT * FROM appointments 
      WHERE user_id = $1
    `;
    
    const values = [userId];
    let paramCount = 1;
    const conditions = [];
    
    // Filtro por status
    if (filters.status) {
      paramCount++;
      conditions.push(`status = $${paramCount}`);
      values.push(filters.status);
    }
    
    // Filtro por tipo de pet
    if (filters.petType) {
      paramCount++;
      conditions.push(`pet_type = $${paramCount}`);
      values.push(filters.petType);
    }
    
    // Filtro por motivo
    if (filters.reason) {
      paramCount++;
      conditions.push(`reason = $${paramCount}`);
      values.push(filters.reason);
    }
    
    // Filtro por data inicial
    if (filters.startDate) {
      paramCount++;
      conditions.push(`appointment_date >= $${paramCount}`);
      values.push(filters.startDate);
    }
    
    // Filtro por data final
    if (filters.endDate) {
      paramCount++;
      conditions.push(`appointment_date <= $${paramCount}`);
      values.push(filters.endDate);
    }
    
    // Adicionar condições WHERE se existirem
    if (conditions.length > 0) {
      query += ' AND ' + conditions.join(' AND ');
    }
    
    // Adicionar ORDER BY, LIMIT e OFFSET
    paramCount++;
    query += ` ORDER BY appointment_date DESC, appointment_time DESC LIMIT $${paramCount}`;
    values.push(limit);
    
    paramCount++;
    query += ` OFFSET $${paramCount}`;
    values.push(offset);
    
    try {
      const result = await db.query(query, values);
      return result.rows;
    } catch (error) {
      throw new Error(`Erro ao buscar agendamentos do usuário com filtros: ${error.message}`);
    }
  }

  static async countByUserIdWithFilters(userId, filters = {}) {
    let query = `
      SELECT COUNT(*) FROM appointments 
      WHERE user_id = $1
    `;
    
    const values = [userId];
    let paramCount = 1;
    const conditions = [];
    
    // Filtro por status
    if (filters.status) {
      paramCount++;
      conditions.push(`status = $${paramCount}`);
      values.push(filters.status);
    }
    
    // Filtro por tipo de pet
    if (filters.petType) {
      paramCount++;
      conditions.push(`pet_type = $${paramCount}`);
      values.push(filters.petType);
    }
    
    // Filtro por motivo
    if (filters.reason) {
      paramCount++;
      conditions.push(`reason = $${paramCount}`);
      values.push(filters.reason);
    }
    
    // Filtro por data inicial
    if (filters.startDate) {
      paramCount++;
      conditions.push(`appointment_date >= $${paramCount}`);
      values.push(filters.startDate);
    }
    
    // Filtro por data final
    if (filters.endDate) {
      paramCount++;
      conditions.push(`appointment_date <= $${paramCount}`);
      values.push(filters.endDate);
    }
    
    // Adicionar condições WHERE se existirem
    if (conditions.length > 0) {
      query += ' AND ' + conditions.join(' AND ');
    }
    
    try {
      const result = await db.query(query, values);
      return parseInt(result.rows[0].count);
    } catch (error) {
      throw new Error(`Erro ao contar agendamentos do usuário com filtros: ${error.message}`);
    }
  }

  static async findByDate(date) {
    const query = `
      SELECT a.*, u.name as user_name, u.email as user_email
      FROM appointments a
      JOIN users u ON a.user_id = u.id
      WHERE a.appointment_date = $1 AND a.status = 'scheduled'
      ORDER BY a.appointment_time
    `;
    
    try {
      const result = await db.query(query, [date]);
      return result.rows;
    } catch (error) {
      throw new Error(`Erro ao buscar agendamentos por data: ${error.message}`);
    }
  }

  static async findByDateRange(startDate, endDate) {
    const query = `
      SELECT a.*, u.name as user_name, u.email as user_email
      FROM appointments a
      JOIN users u ON a.user_id = u.id
      WHERE a.appointment_date BETWEEN $1 AND $2
      ORDER BY a.appointment_date, a.appointment_time
    `;
    
    try {
      const result = await db.query(query, [startDate, endDate]);
      return result.rows;
    } catch (error) {
      throw new Error(`Erro ao buscar agendamentos por período: ${error.message}`);
    }
  }

  static async listAll(limit = 50, offset = 0, status = null) {
    let query = `
      SELECT a.*, u.name as user_name, u.email as user_email
      FROM appointments a
      JOIN users u ON a.user_id = u.id
    `;
    
    const values = [];
    let whereClause = '';
    
    if (status) {
      whereClause = 'WHERE a.status = $1';
      values.push(status);
    }
    
    query += whereClause + ' ORDER BY a.appointment_date DESC, a.appointment_time DESC LIMIT $' + (values.length + 1) + ' OFFSET $' + (values.length + 2);
    values.push(limit, offset);
    
    try {
      const result = await db.query(query, values);
      return result.rows;
    } catch (error) {
      throw new Error(`Erro ao listar agendamentos: ${error.message}`);
    }
  }

  static async update(id, updateData) {
    const { 
      pet_name, pet_type, pet_breed, appointment_date, 
      appointment_time, reason, notes, status 
    } = updateData;
    
    const query = `
      UPDATE appointments 
      SET pet_name = COALESCE($1, pet_name),
          pet_type = COALESCE($2, pet_type),
          pet_breed = COALESCE($3, pet_breed),
          appointment_date = COALESCE($4, appointment_date),
          appointment_time = COALESCE($5, appointment_time),
          reason = COALESCE($6, reason),
          notes = COALESCE($7, notes),
          status = COALESCE($8, status),
          updated_at = NOW()
      WHERE id = $9
      RETURNING *
    `;
    
    const values = [
      pet_name, pet_type, pet_breed, appointment_date, 
      appointment_time, reason, notes, status, id
    ];
    
    try {
      const result = await db.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Erro ao atualizar agendamento: ${error.message}`);
    }
  }

  static async updateStatus(id, status) {
    const query = `
      UPDATE appointments 
      SET status = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING *
    `;
    
    try {
      const result = await db.query(query, [status, id]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Erro ao atualizar status do agendamento: ${error.message}`);
    }
  }

  static async delete(id) {
    const query = 'DELETE FROM appointments WHERE id = $1 RETURNING id';
    
    try {
      const result = await db.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Erro ao deletar agendamento: ${error.message}`);
    }
  }

  static async count() {
    const query = 'SELECT COUNT(*) FROM appointments';
    
    try {
      const result = await db.query(query);
      return parseInt(result.rows[0].count);
    } catch (error) {
      throw new Error(`Erro ao contar agendamentos: ${error.message}`);
    }
  }

  static async countByStatus(status) {
    const query = 'SELECT COUNT(*) FROM appointments WHERE status = $1';
    
    try {
      const result = await db.query(query, [status]);
      return parseInt(result.rows[0].count);
    } catch (error) {
      throw new Error(`Erro ao contar agendamentos por status: ${error.message}`);
    }
  }

  static async getAvailableTimes(date) {
    // Horários disponíveis: 8h às 18h, com intervalos de 1 hora
    const availableTimes = [
      '08:00', '09:00', '10:00', '11:00', '12:00',
      '13:00', '14:00', '15:00', '16:00', '17:00'
    ];
    
    // Buscar horários já ocupados
    const query = `
      SELECT appointment_time 
      FROM appointments 
      WHERE appointment_date = $1 AND status = 'scheduled'
    `;
    
    try {
      const result = await db.query(query, [date]);
      // Converter horários ocupados para o formato sem segundos para comparação
      const occupiedTimes = result.rows.map(row => 
        row.appointment_time.substring(0, 5) // Remove segundos (08:00:00 -> 08:00)
      );
      
      // Retornar horários disponíveis
      return availableTimes.filter(time => !occupiedTimes.includes(time));
    } catch (error) {
      throw new Error(`Erro ao buscar horários disponíveis: ${error.message}`);
    }
  }

  static async getUpcomingReminders() {
    // Buscar agendamentos para amanhã (para envio de lembretes)
    const tomorrow = moment().add(1, 'day').format('YYYY-MM-DD');
    
    const query = `
      SELECT a.*, u.name as user_name, u.email as user_email
      FROM appointments a
      JOIN users u ON a.user_id = u.id
      WHERE a.appointment_date = $1 AND a.status = 'scheduled'
    `;
    
    try {
      const result = await db.query(query, [tomorrow]);
      return result.rows;
    } catch (error) {
      throw new Error(`Erro ao buscar lembretes: ${error.message}`);
    }
  }
}

module.exports = Appointment;
