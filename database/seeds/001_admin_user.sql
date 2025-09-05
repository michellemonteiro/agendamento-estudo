-- Seed: Criar usuário administrador
-- Data: 2024-01-01

-- Senha: admin123 (hash com bcrypt)
INSERT INTO users (name, email, password, phone, role) VALUES 
(
    'Administrador',
    'admin@clinicaveterinaria.com',
    '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/HS.iK8i',
    '(11) 99999-9999',
    'admin'
) ON CONFLICT (email) DO NOTHING;
