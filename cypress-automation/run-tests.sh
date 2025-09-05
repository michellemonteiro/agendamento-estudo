#!/bin/bash

echo "🧪 Executando Testes Automatizados - Sistema de Agendamento Veterinário"
echo "=================================================================="

# Verificar se o sistema está rodando
echo "🔍 Verificando se o sistema está rodando..."

# Verificar frontend
if curl -s http://localhost:5173 > /dev/null; then
    echo "✅ Frontend está rodando em http://localhost:5173"
else
    echo "❌ Frontend não está rodando em http://localhost:5173"
    echo "   Execute: cd ../frontend && npm run dev"
    exit 1
fi

# Verificar backend
if curl -s http://localhost:3000/api/health > /dev/null; then
    echo "✅ Backend está rodando em http://localhost:3000"
else
    echo "❌ Backend não está rodando em http://localhost:3000"
    echo "   Execute: cd ../backend && npm run dev"
    exit 1
fi

echo ""
echo "🚀 Iniciando execução dos testes..."

# Perguntar qual tipo de teste executar
echo ""
echo "Escolha o tipo de teste:"
echo "1) Todos os testes"
echo "2) Apenas login"
echo "3) Apenas agendamentos (15 agendamentos)"
echo "4) Testes individuais de cada agendamento"
echo "5) Modo interativo (Cypress UI)"

read -p "Digite sua escolha (1-5): " choice

case $choice in
    1)
        echo "🧪 Executando todos os testes..."
        npm run test:all
        ;;
    2)
        echo "🔐 Executando testes de login..."
        npm run test:login
        ;;
    3)
        echo "📅 Executando testes de agendamentos..."
        npm run test:appointments
        ;;
    4)
        echo "🐾 Executando testes individuais..."
        npm run test:individual
        ;;
    5)
        echo "🖥️ Abrindo Cypress em modo interativo..."
        npm run test:open
        ;;
    *)
        echo "❌ Opção inválida. Executando todos os testes..."
        npm run test:all
        ;;
esac

echo ""
echo "✅ Execução concluída!"
echo "📊 Verifique os resultados acima."
echo "📸 Screenshots de falhas: cypress/screenshots/"
