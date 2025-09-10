const { Pool } = require('pg');
require('dotenv').config({ path: '../backend/.env' });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

async function cleanAppointments() {
  try {
    console.log('🧹 Limpando agendamentos existentes...');
    
    // Limpar todos os agendamentos
    const result = await pool.query('DELETE FROM appointments');
    console.log(`✅ ${result.rowCount} agendamentos removidos`);
    
    // Verificar se a tabela está vazia
    const countResult = await pool.query('SELECT COUNT(*) FROM appointments');
    console.log(`📊 Agendamentos restantes: ${countResult.rows[0].count}`);
    
    console.log('✅ Banco de dados limpo e pronto para testes!');
    
  } catch (error) {
    console.error('❌ Erro ao limpar banco de dados:', error);
  } finally {
    await pool.end();
  }
}

cleanAppointments();
