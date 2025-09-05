#!/bin/bash

echo "🏥 Configurando Plataforma de Agendamento Veterinário"
echo "=================================================="

# Verificar se o Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não está instalado. Por favor, instale o Node.js 18+ primeiro."
    exit 1
fi

# Verificar se o PostgreSQL está instalado
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL não está instalado. Por favor, instale o PostgreSQL primeiro."
    exit 1
fi

echo "✅ Node.js e PostgreSQL encontrados"

# Instalar dependências do backend
echo "📦 Instalando dependências do backend..."
cd backend
npm install
cd ..

# Instalar dependências do frontend
echo "📦 Instalando dependências do frontend..."
cd frontend
npm install
cd ..

# Configurar variáveis de ambiente
echo "⚙️ Configurando variáveis de ambiente..."

# Backend
if [ ! -f backend/.env ]; then
    echo "📝 Criando arquivo .env do backend..."
    cp backend/env.example backend/.env
    echo "⚠️ Por favor, edite o arquivo backend/.env com suas configurações"
fi

# Frontend
if [ ! -f frontend/.env ]; then
    echo "📝 Criando arquivo .env do frontend..."
    cat > frontend/.env << EOF
VITE_API_URL=http://localhost:3000/api
EOF
fi

echo ""
echo "🎉 Configuração concluída!"
echo ""
echo "📋 Próximos passos:"
echo "1. Configure o banco de dados PostgreSQL"
echo "2. Edite o arquivo backend/.env com suas configurações"
echo "3. Execute as migrações: cd database && npm run migrate"
echo "4. Execute os seeds: cd database && npm run seed"
echo "5. Inicie o backend: cd backend && npm run dev"
echo "6. Inicie o frontend: cd frontend && npm run dev"
echo ""
echo "🔗 URLs:"
echo "- Frontend: http://localhost:5173"
echo "- Backend: http://localhost:3000"
echo "- Admin: admin@clinicaveterinaria.com / admin123"
echo ""
echo "📚 Documentação: README.md"
