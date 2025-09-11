describe('Página de Edição de Agendamento', () => {
  beforeEach(() => {
    // Login com credenciais reais
    cy.login('michelle@pet.com', 'Padrao01*')
  })

  it('deve carregar a página de edição corretamente', () => {
    // Primeiro, vamos para a página de agendamentos
    cy.visit('/appointments')
    cy.wait(2000)
    
    // Verifica se há agendamentos
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) {
        // Clica no primeiro botão de editar (primeiro botão do primeiro card)
        cy.get('.card').eq(1).within(() => {
          cy.get('button').first().click()
        })
        
        // Verifica se foi redirecionado para a página de edição
        cy.url().should('include', '/appointments/')
        cy.url().should('include', '/edit')
        
        // Verifica se os elementos da página estão presentes
        cy.contains('Editar Agendamento').should('be.visible')
        cy.contains('Atualize os dados do seu agendamento').should('be.visible')
        cy.get('input[id="pet_name"]').should('be.visible')
        cy.get('select[id="pet_type"]').should('be.visible')
        cy.get('input[id="appointment_date"]').should('be.visible')
        cy.get('select[id="appointment_time"]').should('be.visible')
        cy.get('select[id="reason"]').should('be.visible')
        cy.get('textarea[id="notes"]').should('be.visible')
        cy.get('button[type="submit"]').should('be.visible')
        cy.contains('Salvar Alterações').should('be.visible')
      }
    })
  })

  it('deve preencher o formulário com dados existentes', () => {
    cy.visit('/appointments')
    cy.wait(2000)
    
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) {
        // Clica no primeiro botão de editar
        cy.get('.card').eq(1).within(() => {
          cy.get('button').first().click()
        })
        
        cy.wait(2000)
        
        // Verifica se os campos estão preenchidos
        cy.get('input[id="pet_name"]').should('not.have.value', '')
        cy.get('select[id="pet_type"]').should('not.have.value', '')
        cy.get('input[id="appointment_date"]').should('not.have.value', '')
        cy.get('select[id="reason"]').should('not.have.value', '')
      }
    })
  })

  it('deve permitir editar dados do pet', () => {
    cy.visit('/appointments')
    cy.wait(2000)
    
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) {
        // Clica no primeiro botão de editar
        cy.get('.card').eq(1).within(() => {
          cy.get('button').first().click()
        })
        
        cy.wait(2000)
        
        // Edita o nome do pet
        cy.get('input[id="pet_name"]').clear().type('Pet Editado')
        cy.get('select[id="pet_type"]').select('Gato')
        cy.get('input[id="pet_breed"]').clear().type('Siamês')
        
        // Verifica se as alterações foram aplicadas
        cy.get('input[id="pet_name"]').should('have.value', 'Pet Editado')
        cy.get('select[id="pet_type"]').should('have.value', 'Gato')
        cy.get('input[id="pet_breed"]').should('have.value', 'Siamês')
      }
    })
  })

  it('deve permitir editar motivo da consulta', () => {
    cy.visit('/appointments')
    cy.wait(2000)
    
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) {
        // Clica no primeiro botão de editar
        cy.get('.card').eq(1).within(() => {
          cy.get('button').first().click()
        })
        
        cy.wait(2000)
        
        // Edita o motivo
        cy.get('select[id="reason"]').select('Vacinação')
        
        // Verifica se a alteração foi aplicada
        cy.get('select[id="reason"]').should('have.value', 'Vacinação')
      }
    })
  })

  it('deve permitir editar observações', () => {
    cy.visit('/appointments')
    cy.wait(2000)
    
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) {
        // Clica no primeiro botão de editar
        cy.get('.card').eq(1).within(() => {
          cy.get('button').first().click()
        })
        
        cy.wait(2000)
        
        // Edita as observações
        cy.get('textarea[id="notes"]').clear().type('Observações editadas para teste')
        
        // Verifica se a alteração foi aplicada
        cy.get('textarea[id="notes"]').should('have.value', 'Observações editadas para teste')
      }
    })
  })

  it('deve exibir botão de voltar', () => {
    cy.visit('/appointments')
    cy.wait(2000)
    
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) {
        // Clica no primeiro botão de editar
        cy.get('.card').eq(1).within(() => {
          cy.get('button').first().click()
        })
        
        cy.wait(2000)
        
        // Verifica se o botão de voltar está presente
        cy.contains('← Voltar aos agendamentos').should('be.visible')
        cy.contains('Cancelar').should('be.visible')
      }
    })
  })

  it('deve navegar de volta para agendamentos ao cancelar', () => {
    cy.visit('/appointments')
    cy.wait(2000)
    
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) {
        // Clica no primeiro botão de editar
        cy.get('.card').eq(1).within(() => {
          cy.get('button').first().click()
        })
        
        cy.wait(2000)
        
        // Clica em cancelar
        cy.contains('Cancelar').click()
        
        // Verifica se voltou para a página de agendamentos
        cy.url().should('include', '/appointments')
        cy.url().should('not.include', '/edit')
        cy.contains('Meus Agendamentos').should('be.visible')
      }
    })
  })

  it('deve exibir informações da clínica', () => {
    cy.visit('/appointments')
    cy.wait(2000)
    
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) {
        // Clica no primeiro botão de editar
        cy.get('.card').eq(1).within(() => {
          cy.get('button').first().click()
        })
        
        cy.wait(2000)
        
        // Verifica se as informações estão presentes
        cy.contains('Informações Importantes').should('be.visible')
        cy.contains('Nossa Clínica').should('be.visible')
        cy.contains('Segunda a Sexta: 8h às 18h').should('be.visible')
        cy.contains('Chegue 10 minutos antes').should('be.visible')
      }
    })
  })

  it('deve ser responsivo em diferentes tamanhos de tela', () => {
    cy.visit('/appointments')
    cy.wait(2000)
    
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) {
        // Clica no primeiro botão de editar
        cy.get('.card').eq(1).within(() => {
          cy.get('button').first().click()
        })
        
        cy.wait(2000)
        
        // Testa em mobile
        cy.viewport(375, 667)
        cy.get('input[id="pet_name"]').should('be.visible')
        cy.get('select[id="pet_type"]').should('be.visible')
        
        // Testa em tablet
        cy.viewport(768, 1024)
        cy.get('input[id="pet_name"]').should('be.visible')
        cy.get('select[id="pet_type"]').should('be.visible')
        
        // Testa em desktop
        cy.viewport(1280, 720)
        cy.get('input[id="pet_name"]').should('be.visible')
        cy.get('select[id="pet_type"]').should('be.visible')
      }
    })
  })
})
