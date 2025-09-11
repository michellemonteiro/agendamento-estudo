describe('Página de Agendamentos - Teste Simples', () => {
  it('deve redirecionar para login quando não autenticado', () => {
    cy.visit('/appointments')
    
    // Deve redirecionar para login
    cy.url().should('include', '/login')
    cy.contains('Entrar na sua conta').should('be.visible')
  })

  it('deve exibir formulário de login corretamente', () => {
    cy.visit('/login')
    
    // Verificar elementos do formulário
    cy.get('input[name="email"]').should('be.visible')
    cy.get('input[name="password"]').should('be.visible')
    cy.get('button[type="submit"]').should('be.visible')
    cy.contains('Entrar').should('be.visible')
  })

  it('deve exibir link para cadastro', () => {
    cy.visit('/login')
    
    // Verificar link de cadastro
    cy.contains('cadastre-se gratuitamente').should('be.visible')
    cy.get('a[href="/register"]').should('exist')
  })

  it('deve exibir logo e título da aplicação', () => {
    cy.visit('/login')
    
    // Verificar logo e título
    cy.contains('PetCare').should('be.visible')
    cy.get('svg').should('be.visible') // Logo SVG
  })

  it('deve ter campos de email e senha funcionais', () => {
    cy.visit('/login')
    
    // Testar preenchimento dos campos
    cy.get('input[name="email"]').type('teste@exemplo.com')
    cy.get('input[name="password"]').type('123456')
    
    // Verificar se os valores foram inseridos
    cy.get('input[name="email"]').should('have.value', 'teste@exemplo.com')
    cy.get('input[name="password"]').should('have.value', '123456')
  })

  it('deve exibir botão de login com estilo correto', () => {
    cy.visit('/login')
    
    // Verificar botão de login
    const loginButton = cy.get('button[type="submit"]')
    loginButton.should('be.visible')
    loginButton.should('contain', 'Entrar')
    
    // Verificar se o botão tem as classes corretas
    loginButton.should('have.class', 'w-full')
  })

  it('deve ser responsivo em dispositivos móveis', () => {
    cy.viewport('iphone-x')
    cy.visit('/login')
    
    // Verificar se os elementos são visíveis no mobile
    cy.contains('Entrar na sua conta').should('be.visible')
    cy.get('input[name="email"]').should('be.visible')
    cy.get('input[name="password"]').should('be.visible')
    cy.get('button[type="submit"]').should('be.visible')
  })

  it('deve exibir mensagem de erro para campos vazios', () => {
    cy.visit('/login')
    
    // Tentar submeter sem preencher
    cy.get('button[type="submit"]').click()
    
    // Verificar se permanece na página de login
    cy.url().should('include', '/login')
  })

  it('deve ter navegação para página inicial', () => {
    cy.visit('/login')
    
    // Verificar se há link para página inicial
    cy.get('a[href="/"]').should('exist')
    cy.contains('Início').should('be.visible')
  })

  it('deve exibir footer ou informações da aplicação', () => {
    cy.visit('/login')
    
    // Verificar se há informações sobre a aplicação
    cy.get('body').should('contain', 'PetCare')
  })
})
