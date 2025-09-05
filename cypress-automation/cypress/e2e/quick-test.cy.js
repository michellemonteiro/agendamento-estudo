describe('Quick Authentication Test', () => {
  it('should login and access protected route', () => {
    // Limpar localStorage
    cy.clearLocalStorage()
    
    // Fazer login
    cy.fixture('appointments').then((data) => {
      const { email, password } = data.user
      cy.login(email, password)
    })
    
    // Tentar acessar página protegida
    cy.visit('/appointments/new')
    
    // Verificar se conseguiu acessar
    cy.url().should('include', '/appointments/new')
    cy.contains('Novo Agendamento').should('be.visible')
  })
})
