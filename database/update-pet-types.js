const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: '../backend/.env' });

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

async function updatePetTypes() {
  try {
    console.log('🔄 Atualizando tipos de pets no banco de dados...');
    
    // Executar apenas a migração de atualização dos tipos de pets
    const migrationFile = path.join(__dirname, 'migrations', '003_update_pet_types.sql');
    const sql = fs.readFileSync(migrationFile, 'utf8');
    
    console.log('📝 Executando migração: 003_update_pet_types.sql');
    await pool.query(sql);
    
    console.log('✅ Tipos de pets atualizados com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro ao atualizar tipos de pets:', error);
  } finally {
    await pool.end();
  }
}

updatePetTypes();
