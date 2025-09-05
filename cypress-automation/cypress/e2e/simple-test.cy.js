describe('Simple System Test', () => {
  it('should access the home page', () => {
    cy.visit('/')
    cy.contains('Clínica Veterinária').should('be.visible')
  })

  it('should access login page', () => {
    cy.visit('/login')
    cy.contains('Entrar na sua conta').should('be.visible')
    cy.get('input[name="email"]').should('be.visible')
    cy.get('input[name="password"]').should('be.visible')
  })

  it('should access register page', () => {
    cy.visit('/register')
    cy.contains('Criar conta').should('be.visible')
    cy.get('input[name="name"]').should('be.visible')
    cy.get('input[name="email"]').should('be.visible')
    cy.get('input[name="password"]').should('be.visible')
  })
})
