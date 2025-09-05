describe('Agendamentos', () => {
  beforeEach(() => {
    // Fazer login antes de cada teste
    cy.visit('/login')
    cy.get('input[name="email"]').type('admin@clinicaveterinaria.com')
    cy.get('input[name="password"]').type('admin123')
    cy.get('button[type="submit"]').click()
    cy.url().should('eq', Cypress.config().baseUrl + '/')
  })

  it('deve permitir criar novo agendamento', () => {
    // Ir para página de novo agendamento
    cy.visit('/appointments/new')

    // Preencher formulário de agendamento
    cy.get('input[name="pet_name"]').type('Rex')
    cy.get('select[name="pet_type"]').select('cachorro')
    cy.get('input[name="pet_breed"]').type('Labrador')
    cy.get('input[name="appointment_date"]').type('2024-12-25')
    cy.get('select[name="appointment_time"]').select('10:00')
    cy.get('textarea[name="reason"]').type('Consulta de rotina')

    // Submeter formulário
    cy.get('button[type="submit"]').click()

    // Verificar mensagem de sucesso
    cy.contains('Agendamento criado com sucesso').should('be.visible')

    // Verificar se foi redirecionado para lista de agendamentos
    cy.url().should('include', '/appointments')
  })

  it('deve permitir cancelar agendamento', () => {
    // Ir para lista de agendamentos
    cy.visit('/appointments')

    // Verificar se há agendamentos
    cy.get('[data-testid="appointment-item"]').should('have.length.at.least', 1)

    // Clicar no botão de cancelar do primeiro agendamento
    cy.get('[data-testid="appointment-item"]').first().within(() => {
      cy.get('[data-testid="cancel-button"]').click()
    })

    // Confirmar cancelamento
    cy.get('[data-testid="confirm-cancel"]').click()

    // Verificar mensagem de sucesso
    cy.contains('Agendamento cancelado com sucesso').should('be.visible')
  })

  it('deve mostrar horários disponíveis', () => {
    // Ir para página de novo agendamento
    cy.visit('/appointments/new')

    // Selecionar uma data
    cy.get('input[name="appointment_date"]').type('2024-12-25')

    // Verificar se os horários disponíveis são carregados
    cy.get('select[name="appointment_time"] option').should('have.length.at.least', 1)
  })

  it('deve validar formulário de agendamento', () => {
    // Ir para página de novo agendamento
    cy.visit('/appointments/new')

    // Tentar submeter formulário vazio
    cy.get('button[type="submit"]').click()

    // Verificar mensagens de erro
    cy.contains('Nome do pet é obrigatório').should('be.visible')
    cy.contains('Tipo de pet é obrigatório').should('be.visible')
    cy.contains('Data do agendamento é obrigatória').should('be.visible')
    cy.contains('Horário é obrigatório').should('be.visible')
    cy.contains('Motivo é obrigatório').should('be.visible')
  })

  it('deve permitir editar agendamento', () => {
    // Ir para lista de agendamentos
    cy.visit('/appointments')

    // Clicar no botão de editar do primeiro agendamento
    cy.get('[data-testid="appointment-item"]').first().within(() => {
      cy.get('[data-testid="edit-button"]').click()
    })

    // Verificar se está na página de edição
    cy.url().should('include', '/edit')

    // Modificar dados
    cy.get('input[name="pet_name"]').clear().type('Rex Atualizado')
    cy.get('textarea[name="reason"]').clear().type('Consulta atualizada')

    // Salvar alterações
    cy.get('button[type="submit"]').click()

    // Verificar mensagem de sucesso
    cy.contains('Agendamento atualizado com sucesso').should('be.visible')
  })
})
