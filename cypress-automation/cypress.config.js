const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:5173',
    viewportWidth: 1280,
    viewportHeight: 720,
    
    // Configurações de relatório
    video: true, // Ativar vídeos
    screenshotOnRunFailure: true, // Screenshots em falhas
    screenshotsFolder: 'cypress/screenshots', // Pasta dos screenshots
    videosFolder: 'cypress/videos', // Pasta dos vídeos
    
    // Timeouts
    defaultCommandTimeout: 10000,
    requestTimeout: 10000,
    responseTimeout: 10000,
    
    // Configurações de retry
    retries: {
      runMode: 2, // Tentar 2 vezes em modo headless
      openMode: 1  // Tentar 1 vez em modo aberto
    },
    
    // Configuração do reporter
    reporter: 'mochawesome',
    reporterOptions: {
      reportDir: 'cypress/reports',
      overwrite: false,
      html: true,
      json: true,
      timestamp: 'mmddyyyy_HHMMss',
      reportTitle: 'Relatório de Testes - Sistema de Agendamento Veterinário',
      reportPageTitle: 'Testes E2E - Agendamento Veterinário',
      embeddedScreenshots: true,
      inlineAssets: true,
      saveAllAttempts: false,
      charts: true,
      code: false,
      autoOpen: false
    },
    
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
  },
})
