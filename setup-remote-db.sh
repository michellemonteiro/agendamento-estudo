#!/bin/bash

echo "🏥 Configurando Plataforma de Agendamento Veterinário com Banco Remoto"
echo "====================================================================="

# Verificar se o Node.js está disponível
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

if ! command -v node &> /dev/null; then
    echo "❌ Node.js não está disponível. Execute: source ~/.bashrc ou reinicie o terminal"
    exit 1
fi

echo "✅ Node.js encontrado: $(node --version)"

# Configurar arquivo .env do backend
echo "⚙️ Configurando variáveis de ambiente..."
if [ ! -f backend/.env ]; then
    echo "📝 Criando arquivo .env do backend..."
    cat > backend/.env << EOF
# Configurações do Servidor
NODE_ENV=development
PORT=3000
FRONTEND_URL=http://localhost:5173

# Configurações do Banco de Dados PostgreSQL Remoto
# SUBSTITUA PELOS DADOS DO SEU BANCO DE DADOS
DATABASE_URL=postgresql://usuario:senha@servidor:5432/nome_do_banco

# Configurações de Autenticação
JWT_SECRET=sua_chave_secreta_jwt_aqui_mude_em_producao

# Configurações de E-mail (SMTP) - Opcional para testes
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=seu_email@gmail.com
SMTP_PASS=sua_senha_de_app

# Configurações de Segurança
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
EOF
    echo "⚠️ IMPORTANTE: Edite o arquivo backend/.env com os dados do seu banco PostgreSQL"
fi

# Configurar arquivo .env do frontend
if [ ! -f frontend/.env ]; then
    echo "📝 Criando arquivo .env do frontend..."
    echo "VITE_API_URL=http://localhost:3000/api" > frontend/.env
fi

echo ""
echo "🎉 Configuração inicial concluída!"
echo ""
echo "📋 Próximos passos:"
echo "1. Edite o arquivo backend/.env com os dados do seu banco PostgreSQL"
echo "2. Execute: cd database && npm run setup"
echo "3. Inicie o backend: cd backend && npm run dev"
echo "4. Inicie o frontend: cd frontend && npm run dev"
echo ""
echo "🔗 URLs:"
echo "- Frontend: http://localhost:5173"
echo "- Backend: http://localhost:3000"
echo ""
echo "📚 Documentação: README.md"
