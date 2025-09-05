describe('Autenticação', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('deve permitir registro de novo usuário', () => {
    // Ir para página de registro
    cy.get('a[href="/register"]').click()
    cy.url().should('include', '/register')

    // Preencher formulário de registro
    cy.get('input[name="name"]').type('João Silva')
    cy.get('input[name="email"]').type('joao@teste.com')
    cy.get('input[name="phone"]').type('(11) 99999-9999')
    cy.get('input[name="password"]').type('senha123')
    cy.get('input[name="confirmPassword"]').type('senha123')

    // Submeter formulário
    cy.get('button[type="submit"]').click()

    // Verificar se foi redirecionado para home
    cy.url().should('eq', Cypress.config().baseUrl + '/')
    
    // Verificar se o usuário está logado
    cy.get('[data-testid="user-menu"]').should('be.visible')
    cy.contains('João Silva').should('be.visible')
  })

  it('deve permitir login de usuário existente', () => {
    // Ir para página de login
    cy.get('a[href="/login"]').click()
    cy.url().should('include', '/login')

    // Preencher formulário de login
    cy.get('input[name="email"]').type('admin@clinicaveterinaria.com')
    cy.get('input[name="password"]').type('admin123')

    // Submeter formulário
    cy.get('button[type="submit"]').click()

    // Verificar se foi redirecionado para home
    cy.url().should('eq', Cypress.config().baseUrl + '/')
    
    // Verificar se o usuário está logado
    cy.get('[data-testid="user-menu"]').should('be.visible')
    cy.contains('Administrador').should('be.visible')
  })

  it('deve mostrar erro para credenciais inválidas', () => {
    // Ir para página de login
    cy.get('a[href="/login"]').click()

    // Preencher credenciais inválidas
    cy.get('input[name="email"]').type('email@invalido.com')
    cy.get('input[name="password"]').type('senhaerrada')

    // Submeter formulário
    cy.get('button[type="submit"]').click()

    // Verificar mensagem de erro
    cy.contains('E-mail ou senha inválidos').should('be.visible')
  })

  it('deve permitir logout', () => {
    // Fazer login primeiro
    cy.get('a[href="/login"]').click()
    cy.get('input[name="email"]').type('admin@clinicaveterinaria.com')
    cy.get('input[name="password"]').type('admin123')
    cy.get('button[type="submit"]').click()

    // Verificar se está logado
    cy.get('[data-testid="user-menu"]').should('be.visible')

    // Fazer logout
    cy.get('[data-testid="user-menu"]').click()
    cy.contains('Sair').click()

    // Verificar se foi deslogado
    cy.get('a[href="/login"]').should('be.visible')
    cy.get('a[href="/register"]').should('be.visible')
  })
})
