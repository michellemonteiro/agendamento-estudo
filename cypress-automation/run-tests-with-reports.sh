#!/bin/bash

echo "🧪 Executando testes E2E com relatórios profissionais..."
echo "======================================================"

# Criar pastas para relatórios se não existirem
mkdir -p cypress/screenshots
mkdir -p cypress/videos
mkdir -p cypress/reports

# Limpar relatórios anteriores
echo "🧹 Limpando relatórios anteriores..."
rm -rf cypress/screenshots/*
rm -rf cypress/videos/*
rm -rf cypress/reports/*

# Executar testes
echo "🚀 Executando testes de agendamento..."
npm run test:appointments

# Verificar se os testes passaram
TEST_EXIT_CODE=$?

# Gerar relatórios profissionais
echo ""
echo "📊 Gerando relatórios profissionais..."
node generate-report.js

# Mostrar estatísticas dos relatórios
echo ""
echo "📊 Relatórios gerados:"
echo "======================"

if [ -d "cypress/screenshots" ] && [ "$(ls -A cypress/screenshots)" ]; then
    echo "📸 Screenshots: $(ls cypress/screenshots | wc -l) arquivos"
    echo "   Localização: cypress/screenshots/"
else
    echo "📸 Screenshots: Nenhum (todos os testes passaram!)"
fi

if [ -d "cypress/videos" ] && [ "$(ls -A cypress/videos)" ]; then
    echo "🎬 Vídeos: $(ls cypress/videos | wc -l) arquivos"
    echo "   Localização: cypress/videos/"
else
    echo "🎬 Vídeos: Nenhum gerado"
fi

if [ -d "cypress/reports" ] && [ "$(ls -A cypress/reports)" ]; then
    echo "📊 Relatórios HTML: $(ls cypress/reports/*.html 2>/dev/null | wc -l) arquivos"
    echo "📝 Relatórios Texto: $(ls cypress/reports/*.txt 2>/dev/null | wc -l) arquivos"
    echo "   Localização: cypress/reports/"
else
    echo "📊 Relatórios: Nenhum gerado"
fi

echo ""
echo "🎯 Para visualizar os relatórios:"
echo "   📊 HTML Profissional: Abra cypress/reports/relatorio-completo.html"
echo "   📝 Resumo Texto: Abra cypress/reports/resumo-teste.txt"
echo "   🎬 Vídeos: Abra cypress/videos/"
echo "   📸 Screenshots: Abra cypress/screenshots/"

# Retornar código de saída dos testes
exit $TEST_EXIT_CODE
