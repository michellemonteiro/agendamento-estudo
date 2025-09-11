describe('Teste Simples - Página de Edição', () => {
  it('deve testar acesso direto à página de edição', () => {
    // Acessa diretamente a página de edição
    cy.visit('/appointments/138/edit')
    
    // Verifica se foi redirecionado para login (esperado)
    cy.url().should('include', '/login')
    
    // Faz login manual
    cy.get('input[name="email"]').type('michelle@pet.com')
    cy.get('input[name="password"]').type('Padrao01*')
    cy.get('button[type="submit"]').click()
    
    // Aguarda redirecionamento
    cy.wait(5000)
    
    // Verifica se foi redirecionado para a página de edição
    cy.url().should('include', '/edit')
    cy.contains('Editar Agendamento').should('be.visible')
    
    // Verifica se os campos estão preenchidos
    cy.get('input[id="pet_name"]').should('not.have.value', '')
    cy.get('select[id="pet_type"]').should('not.have.value', '')
    cy.get('input[id="appointment_date"]').should('not.have.value', '')
    cy.get('select[id="reason"]').should('not.have.value', '')
  })
})

