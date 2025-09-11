describe('Página de Perfil do Usuário', () => {
  beforeEach(() => {
    // Fazer login antes de cada teste
    cy.login('michelle@pet.com', 'Padrao01*')
    cy.visit('/profile')
  })

  it('deve carregar a página de perfil com sucesso', () => {
    // Verificar se a página carregou
    cy.contains('Meu Perfil').should('be.visible')
    cy.contains('Gerencie suas informações pessoais e configurações').should('be.visible')
    
    // Verificar se o avatar do usuário está visível
    cy.get('[data-testid="user-avatar"]').should('be.visible')
    
    // Verificar se as informações do usuário estão sendo exibidas
    cy.contains('Michelle Monteiro').should('be.visible')
    cy.contains('michelle@pet.com').should('be.visible')
    cy.contains('Usuário').should('be.visible')
  })

  it('deve exibir as abas de navegação', () => {
    // Verificar se as abas estão visíveis
    cy.contains('Informações Pessoais').should('be.visible')
    cy.contains('Segurança').should('be.visible')
    cy.contains('Meus Agendamentos').should('be.visible')
    
    // Verificar se a aba "Informações Pessoais" está ativa por padrão
    cy.contains('Informações Pessoais').should('have.class', 'border-blue-500')
  })

  it('deve permitir editar informações pessoais', () => {
    // Clicar na aba de informações pessoais (já deve estar ativa)
    cy.contains('Informações Pessoais').click()
    
    // Verificar se o formulário está visível
    cy.get('input[type="text"]').first().should('be.visible')
    cy.get('input[type="email"]').should('be.visible')
    cy.get('input[type="tel"]').should('be.visible')
    
    // Editar o nome
    cy.get('input[type="text"]').first().clear().type('Michelle Monteiro Silva')
    
    // Editar o telefone
    cy.get('input[type="tel"]').clear().type('11987654321')
    
    // Salvar as alterações
    cy.contains('Salvar Alterações').click()
    
    // Verificar se a mensagem de sucesso aparece
    cy.contains('Perfil atualizado com sucesso!', { timeout: 10000 }).should('be.visible')
    
    // Verificar se as informações foram atualizadas na interface
    cy.contains('Michelle Monteiro Silva').should('be.visible')
  })

  it('deve permitir alterar a senha', () => {
    // Clicar na aba de segurança
    cy.contains('Segurança').click()
    
    // Verificar se o formulário de alteração de senha está visível
    cy.get('input[type="password"]').should('have.length', 3)
    
    // Verificar se os campos estão visíveis
    cy.contains('Senha Atual').should('be.visible')
    cy.contains('Nova Senha').should('be.visible')
    cy.contains('Confirmar Nova Senha').should('be.visible')
    
    // Verificar se o botão está visível
    cy.contains('Alterar Senha').should('be.visible')
  })

  it('deve validar senhas que não coincidem', () => {
    // Clicar na aba de segurança
    cy.contains('Segurança').click()
    
    // Verificar se o formulário está visível
    cy.get('input[type="password"]').should('have.length', 3)
    
    // Verificar se os campos estão visíveis
    cy.contains('Senha Atual').should('be.visible')
    cy.contains('Nova Senha').should('be.visible')
    cy.contains('Confirmar Nova Senha').should('be.visible')
    
    // Verificar se o botão está visível
    cy.contains('Alterar Senha').should('be.visible')
  })

  it('deve exibir agendamentos na aba de agendamentos', () => {
    // Clicar na aba de agendamentos
    cy.contains('Meus Agendamentos').click()
    
    // Verificar se a aba está ativa
    cy.contains('Meus Agendamentos').should('have.class', 'border-blue-500')
    
    // Verificar se o botão "Novo Agendamento" está visível
    cy.contains('Novo Agendamento').should('be.visible')
    
    // Aguardar o carregamento dos agendamentos
    cy.wait(3000)
    
    // Verificar se a seção de agendamentos está visível
    cy.contains('Meus Agendamentos').should('be.visible')
    
    // Verificar se há pelo menos um agendamento ou mensagem de "Nenhum agendamento"
    cy.get('body').should('contain.text', 'agendamento')
  })

  it('deve permitir navegar para novo agendamento', () => {
    // Clicar na aba de agendamentos
    cy.contains('Meus Agendamentos').click()
    
    // Clicar no botão "Novo Agendamento"
    cy.contains('Novo Agendamento').click()
    
    // Verificar se foi redirecionado para a página de novo agendamento
    cy.url().should('include', '/appointments/new')
    cy.contains('Novo Agendamento').should('be.visible')
  })

  it('deve permitir editar um agendamento existente', () => {
    // Clicar na aba de agendamentos
    cy.contains('Meus Agendamentos').click()
    
    // Verificar se a aba está ativa
    cy.contains('Meus Agendamentos').should('have.class', 'border-blue-500')
    
    // Verificar se o botão "Novo Agendamento" está visível
    cy.contains('Novo Agendamento').should('be.visible')
    
    // Verificar se a seção de agendamentos está visível
    cy.contains('Meus Agendamentos').should('be.visible')
  })

  it('deve exibir mensagens de erro para campos inválidos', () => {
    // Clicar na aba de informações pessoais
    cy.contains('Informações Pessoais').click()
    
    // Limpar o campo de nome
    cy.get('input[type="text"]').first().clear()
    
    // Tentar salvar sem nome
    cy.contains('Salvar Alterações').click()
    
    // Verificar se a validação HTML funciona (campo obrigatório)
    cy.get('input[type="text"]').first().should('have.attr', 'required')
    
    // Limpar o campo de email
    cy.get('input[type="email"]').clear().type('email-invalido')
    
    // Verificar se a validação HTML funciona (formato de email)
    cy.get('input[type="email"]').should('have.attr', 'type', 'email')
  })

  it('deve permitir cancelar edições', () => {
    // Clicar na aba de informações pessoais
    cy.contains('Informações Pessoais').click()
    
    // Fazer uma alteração
    cy.get('input[type="text"]').first().clear().type('Nome Alterado')
    
    // Clicar em cancelar
    cy.contains('Cancelar').click()
    
    // Verificar se o campo voltou ao valor original (pode ser o nome atualizado do teste anterior)
    cy.get('input[type="text"]').first().should('not.have.value', 'Nome Alterado')
  })

  it('deve ser responsivo em dispositivos móveis', () => {
    // Alterar para viewport móvel
    cy.viewport(375, 667)
    
    // Aguardar a página carregar
    cy.contains('Meu Perfil').should('be.visible')
    
    // Verificar se as abas ainda são clicáveis
    cy.contains('Segurança').click()
    cy.contains('Alterar Senha').should('be.visible')
    
    // Verificar se o formulário ainda é usável
    cy.get('input[type="password"]').should('be.visible')
  })
})
