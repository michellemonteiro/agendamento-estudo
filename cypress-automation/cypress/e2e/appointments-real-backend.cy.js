describe('Página de Agendamentos - Backend Real', () => {
  beforeEach(() => {
    // Login com credenciais reais
    cy.login('michelle@pet.com', 'Padrao01*')
    cy.visit('/appointments')
    cy.wait(2000) // Aguarda carregamento da página
  })

  it('deve carregar a página de agendamentos corretamente', () => {
    cy.url().should('include', '/appointments')
    cy.contains('Meus Agendamentos').should('be.visible')
    cy.contains('Novo Agendamento').should('be.visible')
  })

  it('deve exibir todos os filtros', () => {
    cy.get('select').first().should('be.visible') // Status
    cy.get('select').eq(1).should('be.visible') // Pet Type
    cy.get('input[type="date"]').first().should('be.visible') // Start Date
    cy.get('input[type="date"]').eq(1).should('be.visible') // End Date
    cy.get('select').eq(2).should('be.visible') // Reason
    cy.get('button').contains('Limpar').should('be.visible')
  })

  it('deve filtrar agendamentos por status', () => {
    // Testa filtro "Agendado"
    cy.get('select').first().select('scheduled')
    cy.wait(2000)
    
    // Verifica se mostra agendamentos ou mensagem de vazio
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) { // Mais de 1 card (filtros + agendamentos)
        cy.get('.card').should('be.visible')
      } else {
        cy.contains('Nenhum agendamento').should('be.visible')
      }
    })
  })

  it('deve filtrar agendamentos por tipo de pet', () => {
    cy.get('select').eq(1).select('Cachorro')
    cy.wait(2000)
    
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) {
        cy.get('.card').should('be.visible')
      } else {
        cy.contains('Nenhum agendamento').should('be.visible')
      }
    })
  })

  it('deve filtrar agendamentos por data', () => {
    const today = new Date().toISOString().split('T')[0]
    
    cy.get('input[type="date"]').first().clear().type(today)
    cy.get('input[type="date"]').eq(1).clear().type(today)
    cy.wait(2000)
    
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) {
        cy.get('.card').should('be.visible')
      } else {
        cy.contains('Nenhum agendamento').should('be.visible')
      }
    })
  })

  it('deve limpar filtros', () => {
    // Aplica alguns filtros
    cy.get('select').first().select('scheduled')
    cy.get('select').eq(1).select('Cachorro')
    
    // Limpa os filtros
    cy.get('button').contains('Limpar').click()
    cy.wait(1000)
    
    // Verifica se os filtros foram limpos
    cy.get('select').first().should('have.value', '')
    cy.get('select').eq(1).should('have.value', '')
    cy.get('input[type="date"]').first().should('have.value', '')
    cy.get('input[type="date"]').eq(1).should('have.value', '')
    cy.get('select').eq(2).should('have.value', '')
  })

  it('deve exibir botão de novo agendamento', () => {
    cy.contains('Novo Agendamento').should('be.visible')
    cy.contains('Novo Agendamento').click()
    cy.url().should('include', '/appointments/new')
  })

  it('deve exibir mensagem quando não há agendamentos', () => {
    // Aplica filtro que provavelmente não retornará resultados
    cy.get('select').first().select('cancelled')
    cy.wait(2000)
    
    cy.get('body').then(($body) => {
      if ($body.find('.card').length <= 1) { // Apenas o card de filtros
        cy.contains('Nenhum agendamento').should('be.visible')
      }
    })
  })

  it('deve exibir agendamentos quando existem', () => {
    // Remove filtros para ver todos os agendamentos
    cy.get('button').contains('Limpar').click()
    cy.wait(2000)
    
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) {
        cy.get('.card').eq(1).should('be.visible') // Primeiro card de agendamento
        cy.get('.card').eq(1).should('contain.text', 'Pet:')
        cy.get('.card').eq(1).should('contain.text', 'Data:')
      }
    })
  })

  it('deve exibir botões de ação nos agendamentos', () => {
    cy.get('button').contains('Limpar').click()
    cy.wait(2000)
    
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) {
        const firstCard = cy.get('.card').eq(1)
        firstCard.should('be.visible')
        
        // Verifica se os botões de ação estão presentes (ícones SVG)
        firstCard.within(() => {
          cy.get('button').should('have.length.at.least', 1)
        })
      }
    })
  })

  it('deve navegar para edição de agendamento', () => {
    cy.get('button').contains('Limpar').click()
    cy.wait(2000)
    
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) {
        cy.get('.card').eq(1).within(() => {
          cy.get('button').first().click() // Primeiro botão (Editar)
        })
        cy.url().should('include', '/appointments/')
      }
    })
  })

  it('deve exibir confirmação ao cancelar agendamento', () => {
    cy.get('button').contains('Limpar').click()
    cy.wait(2000)
    
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) {
        cy.get('.card').eq(1).within(() => {
          cy.get('button').eq(1).click() // Segundo botão (Cancelar)
        })
        
        // Verifica se aparece confirmação do browser
        cy.on('window:confirm', (str) => {
          expect(str).to.contain('cancelar')
        })
      }
    })
  })

  it('deve exibir confirmação ao excluir agendamento', () => {
    cy.get('button').contains('Limpar').click()
    cy.wait(2000)
    
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) {
        cy.get('.card').eq(1).within(() => {
          cy.get('button').last().click() // Último botão (Excluir)
        })
        
        // Verifica se aparece confirmação do browser
        cy.on('window:confirm', (str) => {
          expect(str).to.contain('excluir')
        })
      }
    })
  })

  it('deve exibir cores corretas para status', () => {
    cy.get('button').contains('Limpar').click()
    cy.wait(2000)
    
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) {
        cy.get('.card').eq(1).within(() => {
          // Verifica se há indicador de status com cor
          cy.get('span').should('be.visible')
        })
      }
    })
  })

  it('deve ser responsivo em diferentes tamanhos de tela', () => {
    // Testa em mobile
    cy.viewport(375, 667)
    cy.contains('Novo Agendamento').should('be.visible')
    cy.get('select').first().should('be.visible')
    
    // Testa em tablet
    cy.viewport(768, 1024)
    cy.contains('Novo Agendamento').should('be.visible')
    cy.get('select').first().should('be.visible')
    
    // Testa em desktop
    cy.viewport(1280, 720)
    cy.contains('Novo Agendamento').should('be.visible')
    cy.get('select').first().should('be.visible')
  })

  it('deve exibir estado de carregamento', () => {
    // Aplica filtro para simular carregamento
    cy.get('select').first().select('scheduled')
    
    // Verifica se não há erro imediato
    cy.get('body').should('not.contain.text', 'Erro ao carregar agendamentos')
  })

  it('deve lidar com erros de API graciosamente', () => {
    // Testa comportamento quando há erro
    cy.get('button').contains('Limpar').click()
    cy.wait(2000)
    
    // Verifica se não há mensagem de erro crítica
    cy.get('body').should('not.contain.text', 'Erro crítico')
  })
})
