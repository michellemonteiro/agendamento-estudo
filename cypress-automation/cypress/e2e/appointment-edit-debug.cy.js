describe('Debug - Página de Edição', () => {
  beforeEach(() => {
    cy.login('michelle@pet.com', 'Padrao01*')
  })

  it('deve testar carregamento direto da página de edição', () => {
    // Testa acesso direto à página de edição
    cy.visit('/appointments/138/edit')
    cy.wait(3000)
    
    // Verifica se a página carregou
    cy.contains('Editar Agendamento').should('be.visible')
    
    // Verifica se há logs no console
    cy.window().then((win) => {
      console.log('Console logs:', win.console.log)
    })
    
    // Verifica se os campos estão preenchidos
    cy.get('input[id="pet_name"]').should('not.have.value', '')
    cy.get('select[id="pet_type"]').should('not.have.value', '')
    cy.get('input[id="appointment_date"]').should('not.have.value', '')
    cy.get('select[id="reason"]').should('not.have.value', '')
  })

  it('deve testar navegação da lista para edição', () => {
    // Vai para a lista de agendamentos
    cy.visit('/appointments')
    cy.wait(2000)
    
    // Procura por um agendamento com status 'scheduled'
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 1) {
        // Procura por um card que não seja o primeiro (que é o de filtros)
        cy.get('.card').eq(1).within(() => {
          // Verifica se tem botão de editar
          cy.get('button').first().should('be.visible')
          cy.get('button').first().click()
        })
        
        cy.wait(3000)
        
        // Verifica se foi redirecionado
        cy.url().should('include', '/edit')
        cy.contains('Editar Agendamento').should('be.visible')
        
        // Verifica se os campos estão preenchidos
        cy.get('input[id="pet_name"]').should('not.have.value', '')
        cy.get('select[id="pet_type"]').should('not.have.value', '')
      }
    })
  })
})
