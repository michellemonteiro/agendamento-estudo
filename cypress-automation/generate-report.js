const { merge } = require('mochawesome-merge');
const generator = require('mochawesome-report-generator');
const fs = require('fs');
const path = require('path');

async function generateReport() {
  try {
    console.log('📊 Gerando relatório profissional de testes...');
    
    // Verificar se existem arquivos JSON de relatório
    const reportsDir = path.join(__dirname, 'cypress/reports');
    if (!fs.existsSync(reportsDir)) {
      console.log('❌ Pasta de relatórios não encontrada. Execute os testes primeiro.');
      return;
    }
    
    const jsonFiles = fs.readdirSync(reportsDir).filter(file => file.endsWith('.json'));
    
    if (jsonFiles.length === 0) {
      console.log('❌ Nenhum arquivo de relatório JSON encontrado. Execute os testes primeiro.');
      return;
    }
    
    console.log(`📁 Encontrados ${jsonFiles.length} arquivo(s) de relatório`);
    
    // Mesclar todos os relatórios JSON
    const mergedReport = await merge({
      files: [`${reportsDir}/*.json`],
    });
    
    // Gerar relatório HTML
    const htmlReport = await generator.create(mergedReport, {
      reportDir: reportsDir,
      reportFilename: 'relatorio-completo.html',
      reportTitle: 'Relatório de Testes - Sistema de Agendamento Veterinário',
      reportPageTitle: 'Testes E2E - Agendamento Veterinário',
      inlineAssets: true,
      saveJson: true,
      saveHtml: true,
      charts: true,
      code: false,
      autoOpen: false,
      overwrite: true
    });
    
    console.log('✅ Relatório HTML gerado com sucesso!');
    console.log(`📄 Arquivo: ${htmlReport[0]}`);
    
    // Gerar relatório resumido em texto
    generateTextReport(mergedReport, reportsDir);
    
    console.log('\n🎯 Relatórios disponíveis:');
    console.log('   📊 HTML: cypress/reports/relatorio-completo.html');
    console.log('   📝 Texto: cypress/reports/resumo-teste.txt');
    console.log('   🎬 Vídeos: cypress/videos/');
    console.log('   📸 Screenshots: cypress/screenshots/');
    
  } catch (error) {
    console.error('❌ Erro ao gerar relatório:', error);
  }
}

function generateTextReport(report, reportsDir) {
  const stats = report.stats;
  const suites = report.results;
  
  let textReport = '';
  textReport += '='.repeat(80) + '\n';
  textReport += 'RELATÓRIO DE TESTES - SISTEMA DE AGENDAMENTO VETERINÁRIO\n';
  textReport += '='.repeat(80) + '\n\n';
  
  // Estatísticas gerais
  textReport += '📊 ESTATÍSTICAS GERAIS:\n';
  textReport += '-'.repeat(40) + '\n';
  textReport += `Total de Testes: ${stats.tests}\n`;
  textReport += `✅ Passou: ${stats.passes}\n`;
  textReport += `❌ Falhou: ${stats.failures}\n`;
  textReport += `⏸️  Pendente: ${stats.pending}\n`;
  textReport += `⏭️  Pulado: ${stats.skipped}\n`;
  textReport += `⏱️  Duração: ${stats.duration}ms (${(stats.duration / 1000).toFixed(2)}s)\n`;
  textReport += `📅 Data/Hora: ${new Date().toLocaleString('pt-BR')}\n\n`;
  
  // Taxa de sucesso
  const successRate = ((stats.passes / stats.tests) * 100).toFixed(2);
  textReport += `🎯 Taxa de Sucesso: ${successRate}%\n\n`;
  
  // Detalhes dos testes
  textReport += '📋 DETALHES DOS TESTES:\n';
  textReport += '-'.repeat(40) + '\n';
  
  suites.forEach((suite, suiteIndex) => {
    textReport += `\n${suiteIndex + 1}. ${suite.title}\n`;
    textReport += `   Duração: ${suite.duration}ms\n`;
    textReport += `   Status: ${suite.state === 'passed' ? '✅ PASSOU' : '❌ FALHOU'}\n`;
    
    if (suite.tests && suite.tests.length > 0) {
      suite.tests.forEach((test, testIndex) => {
        textReport += `   ${testIndex + 1}. ${test.title}\n`;
        textReport += `      Status: ${test.state === 'passed' ? '✅ PASSOU' : '❌ FALHOU'}\n`;
        textReport += `      Duração: ${test.duration}ms\n`;
        
        if (test.state === 'failed' && test.err) {
          textReport += `      ❌ Erro: ${test.err.message}\n`;
          if (test.err.stack) {
            textReport += `      📍 Stack: ${test.err.stack.split('\n')[0]}\n`;
          }
        }
      });
    }
  });
  
  // Resumo final
  textReport += '\n' + '='.repeat(80) + '\n';
  textReport += 'RESUMO FINAL\n';
  textReport += '='.repeat(80) + '\n';
  
  if (stats.failures === 0) {
    textReport += '🎉 TODOS OS TESTES PASSARAM COM SUCESSO!\n';
    textReport += '✅ Sistema funcionando corretamente\n';
    textReport += '✅ Pronto para produção\n';
  } else {
    textReport += `⚠️  ${stats.failures} TESTE(S) FALHARAM\n`;
    textReport += '❌ Sistema precisa de correções\n';
    textReport += '🔧 Verifique os erros acima\n';
  }
  
  textReport += `\n📊 Taxa de Sucesso: ${successRate}%\n`;
  textReport += `⏱️  Tempo Total: ${(stats.duration / 1000).toFixed(2)}s\n`;
  textReport += `📅 Gerado em: ${new Date().toLocaleString('pt-BR')}\n`;
  
  // Salvar relatório em texto
  const textReportPath = path.join(reportsDir, 'resumo-teste.txt');
  fs.writeFileSync(textReportPath, textReport, 'utf8');
  
  console.log('✅ Relatório em texto gerado com sucesso!');
}

// Executar se chamado diretamente
if (require.main === module) {
  generateReport();
}

module.exports = { generateReport };
