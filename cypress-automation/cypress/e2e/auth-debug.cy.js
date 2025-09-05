describe('Authentication Debug Test', () => {
  it('should login and verify authentication state', () => {
    // Limpar localStorage antes do teste
    cy.clearLocalStorage()
    
    // Visitar página inicial
    cy.visit('/')
    cy.contains('Clínica Veterinária').should('be.visible')
    
    // Navegar para login
    cy.visit('/login')
    cy.contains('Entrar na sua conta').should('be.visible')
    
    // Preencher login
    cy.get('input[name="email"]').clear().type('michelle@pet.com')
    cy.get('input[name="password"]').clear().type('Padrao01*')
    
    // Interceptar a requisição de login
    cy.intercept('POST', '/api/auth/login').as('loginRequest')
    
    // Submeter formulário
    cy.get('button[type="submit"]').click()
    
    // Aguardar resposta do login
    cy.wait('@loginRequest').then((interception) => {
      // Verificar se a resposta foi 200
      expect(interception.response.statusCode).to.equal(200)
      
      // Verificar se o token foi retornado
      const responseBody = interception.response.body
      expect(responseBody.success).to.be.true
      expect(responseBody.data.token).to.exist
      
      // Verificar se o token foi salvo no localStorage
      cy.window().then((win) => {
        const token = win.localStorage.getItem('token')
        expect(token).to.exist
        expect(token).to.equal(responseBody.data.token)
      })
    })
    
    // Aguardar redirecionamento
    cy.wait(3000)
    
    // Verificar se está na página inicial
    cy.url().should('include', '/')
    cy.contains('Agendar Consulta').should('be.visible')
    
    // Verificar se o token ainda está no localStorage
    cy.window().then((win) => {
      const token = win.localStorage.getItem('token')
      expect(token).to.exist
    })
    
    // Tentar acessar página protegida
    cy.visit('/appointments/new')
    cy.wait(2000)
    
    // Verificar se conseguiu acessar (não foi redirecionado para login)
    cy.url().should('include', '/appointments/new')
    cy.contains('Novo Agendamento').should('be.visible')
  })
})
