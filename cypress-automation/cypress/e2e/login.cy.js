describe('Login Tests', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('should login successfully with valid credentials', () => {
    // Carregar dados do usuário
    cy.fixture('appointments').then((data) => {
      const { email, password } = data.user
      
      // Navegar para página de login
      cy.visit('/login')
      
      // Aguardar carregamento da página
      cy.url().should('include', '/login')
      cy.contains('Entrar na sua conta').should('be.visible')
      
      // Aguardar carregamento dos campos
      cy.get('input[name="email"]').should('be.visible').should('be.enabled')
      cy.get('input[name="password"]').should('be.visible').should('be.enabled')
      
      // Preencher formulário de login
      cy.get('input[name="email"]').clear().type(email)
      cy.get('input[name="password"]').clear().type(password)
      
      // Aguardar um pouco antes de submeter
      cy.wait(500)
      
      // Submeter formulário
      cy.get('button[type="submit"]').should('be.visible').should('be.enabled').click()
      
      // Aguardar redirecionamento com tempo maior
      cy.wait(8000)
      
      // Verificar se foi redirecionado para a página inicial
      cy.url().should('not.include', '/login')
      cy.url().should('include', '/')
      
      // Verificar se o usuário está logado - aguardar mais tempo
      cy.contains('Agendar Consulta', { timeout: 15000 }).should('be.visible')
    })
  })

  it('should show error with invalid credentials', () => {
    cy.visit('/login')
    
    // Aguardar carregamento da página
    cy.url().should('include', '/login')
    cy.contains('Entrar na sua conta').should('be.visible')
    
    // Aguardar carregamento dos campos
    cy.get('input[name="email"]').should('be.visible').should('be.enabled')
    cy.get('input[name="password"]').should('be.visible').should('be.enabled')
    
    // Preencher com credenciais inválidas
    cy.get('input[name="email"]').clear().type('invalid@email.com')
    cy.get('input[name="password"]').clear().type('wrongpassword')
    
    // Aguardar um pouco antes de submeter
    cy.wait(500)
    
    // Submeter formulário
    cy.get('button[type="submit"]').should('be.visible').should('be.enabled').click()
    
    // Aguardar processamento
    cy.wait(1000)
    
    // Verificar se permanece na página de login
    cy.url().should('include', '/login')
  })

  it('should navigate to register page', () => {
    cy.visit('/login')
    
    // Aguardar carregamento da página
    cy.url().should('include', '/login')
    cy.contains('Entrar na sua conta').should('be.visible')
    
    // Aguardar carregamento do link - usar seletor mais específico e pegar apenas o primeiro
    cy.get('a[href="/register"]').first().should('be.visible')
    
    // Clicar no link de cadastro
    cy.get('a[href="/register"]').first().click()
    
    // Aguardar redirecionamento
    cy.wait(2000)
    
    // Verificar se foi redirecionado para a página de registro
    cy.url().should('include', '/register')
    cy.contains('Criar conta').should('be.visible')
  })
})
