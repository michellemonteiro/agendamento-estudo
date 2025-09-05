-- Migração: Atualizar tipos de pets para corresponder ao frontend
-- Data: 2024-01-01

-- Remover a constraint antiga
ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_pet_type_check;

-- Adicionar nova constraint com os valores corretos
ALTER TABLE appointments ADD CONSTRAINT appointments_pet_type_check 
    CHECK (pet_type IN ('Cachorro', 'Gato', 'Ave', 'Peixe', 'Réptil', 'Outro'));

-- Atualizar registros existentes (se houver)
UPDATE appointments SET pet_type = 'Cachorro' WHERE pet_type = 'cachorro';
UPDATE appointments SET pet_type = 'Gato' WHERE pet_type = 'gato';
UPDATE appointments SET pet_type = 'Ave' WHERE pet_type = 'ave';
UPDATE appointments SET pet_type = 'Peixe' WHERE pet_type = 'peixe';
UPDATE appointments SET pet_type = 'Outro' WHERE pet_type = 'roedor' OR pet_type = 'outro';
