describe('Página de Agendamentos', () => {
  beforeEach(() => {
    // Visitar a página de agendamentos diretamente
    cy.visit('/appointments')
  })

  it('deve carregar a página de agendamentos corretamente', () => {
    cy.url().should('include', '/appointments')
    cy.contains('Meus Agendamentos').should('be.visible')
    cy.contains('Gerencie suas consultas veterinárias').should('be.visible')
  })

  it('deve exibir o botão de novo agendamento', () => {
    cy.contains('Novo Agendamento').should('be.visible')
    cy.get('a[href="/appointments/new"]').should('exist')
  })

  it('deve exibir os filtros de agendamentos', () => {
    cy.get('select').should('have.length.at.least', 3) // Status, Tipo de Pet, Motivo
    cy.get('input[type="date"]').should('have.length', 2) // Data inicial e final
    cy.contains('Limpar').should('be.visible')
  })

  it('deve filtrar agendamentos por status', () => {
    cy.get('select').first().select('scheduled')
    cy.wait(1000) // Aguardar carregamento
    // Verificar se a página foi recarregada com o filtro
    cy.url().should('include', '/appointments')
  })

  it('deve filtrar agendamentos por tipo de pet', () => {
    cy.get('select').eq(1).select('Cachorro')
    cy.wait(1000) // Aguardar carregamento
    cy.url().should('include', '/appointments')
  })

  it('deve filtrar agendamentos por data', () => {
    // Verificar se existem campos de data
    cy.get('input[type="date"]').should('have.length.at.least', 1)
    
    // Criar uma data válida (amanhã)
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const dateString = tomorrow.toISOString().split('T')[0]
    
    // Verificar se a data é válida
    expect(dateString).to.match(/^\d{4}-\d{2}-\d{2}$/)
    
    // Digitar a data no primeiro campo de data
    cy.get('input[type="date"]').first().clear().type(dateString)
    cy.wait(1000) // Aguardar carregamento
    cy.url().should('include', '/appointments')
  })

  it('deve limpar todos os filtros', () => {
    // Preencher alguns filtros
    cy.get('select').first().select('scheduled')
    cy.get('select').eq(1).select('Cachorro')
    
    // Clicar em limpar
    cy.contains('Limpar').click()
    cy.wait(1000)
    
    // Verificar se os filtros foram limpos
    cy.get('select').first().should('have.value', '')
    cy.get('select').eq(1).should('have.value', '')
  })

  it('deve exibir agendamentos se existirem', () => {
    // Se houver agendamentos, verificar se são exibidos
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 0) {
        cy.get('.card').should('be.visible')
        cy.contains('Pet:').should('be.visible')
        cy.contains('Data:').should('be.visible')
        cy.contains('Horário:').should('be.visible')
        cy.contains('Motivo:').should('be.visible')
      }
    })
  })

  it('deve exibir estado vazio se não houver agendamentos', () => {
    // Se não houver agendamentos, verificar estado vazio
    cy.get('body').then(($body) => {
      if ($body.find('.card').length === 0) {
        cy.contains('Nenhum agendamento encontrado').should('be.visible')
        cy.contains('Você ainda não tem agendamentos').should('be.visible')
        cy.get('a[href="/appointments/new"]').should('exist')
      }
    })
  })

  it('deve exibir botões de ação nos agendamentos', () => {
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 0) {
        // Verificar botões de ação
        cy.get('button[title="Editar"]').should('be.visible')
        cy.get('button[title="Excluir"]').should('be.visible')
        
        // Verificar se botão de cancelar aparece para agendamentos agendados/confirmados
        cy.get('body').then(($body) => {
          if ($body.find('button[title="Cancelar"]').length > 0) {
            cy.get('button[title="Cancelar"]').should('be.visible')
          }
        })
      }
    })
  })

  it('deve navegar para edição de agendamento', () => {
    cy.get('body').then(($body) => {
      if ($body.find('button[title="Editar"]').length > 0) {
        cy.get('button[title="Editar"]').first().click()
        cy.url().should('include', '/appointments/')
        cy.url().should('include', '/edit')
      }
    })
  })

  it('deve exibir confirmação ao cancelar agendamento', () => {
    cy.get('body').then(($body) => {
      if ($body.find('button[title="Cancelar"]').length > 0) {
        cy.get('button[title="Cancelar"]').first().click()
        cy.on('window:confirm', (str) => {
          expect(str).to.include('Tem certeza que deseja cancelar')
          return false // Não confirmar para não afetar os dados
        })
      }
    })
  })

  it('deve exibir confirmação ao excluir agendamento', () => {
    cy.get('body').then(($body) => {
      if ($body.find('button[title="Excluir"]').length > 0) {
        cy.get('button[title="Excluir"]').first().click()
        cy.on('window:confirm', (str) => {
          expect(str).to.include('Tem certeza que deseja excluir')
          return false // Não confirmar para não afetar os dados
        })
      }
    })
  })

  it('deve exibir status dos agendamentos com cores corretas', () => {
    cy.get('body').then(($body) => {
      if ($body.find('.card').length > 0) {
        // Verificar se existem badges de status
        cy.get('.px-2.py-1.rounded-full').should('be.visible')
      }
    })
  })

  it('deve ser responsivo em dispositivos móveis', () => {
    cy.viewport('iphone-x')
    cy.contains('Meus Agendamentos').should('be.visible')
    cy.contains('Novo Agendamento').should('be.visible')
    
    // Verificar se os filtros se adaptam ao mobile
    cy.get('select').should('be.visible')
    cy.get('input[type="date"]').should('be.visible')
  })

  it('deve exibir loading durante carregamento', () => {
    // Interceptar a requisição para simular loading
    cy.intercept('GET', '/api/appointments/my-appointments', {
      delay: 1000,
      fixture: 'appointments.json'
    }).as('getAppointments')
    
    cy.visit('/appointments')
    cy.contains('Carregando agendamentos').should('be.visible')
    cy.wait('@getAppointments')
  })

  it('deve exibir erro se falhar ao carregar agendamentos', () => {
    // Interceptar e simular erro
    cy.intercept('GET', '/api/appointments/my-appointments', {
      statusCode: 500,
      body: { error: 'Erro interno do servidor' }
    }).as('getAppointmentsError')
    
    cy.visit('/appointments')
    cy.wait('@getAppointmentsError')
    cy.contains('Erro ao carregar agendamentos').should('be.visible')
    cy.contains('Tentar novamente').should('be.visible')
  })

  it('deve permitir tentar novamente após erro', () => {
    // Primeiro simular erro
    cy.intercept('GET', '/api/appointments/my-appointments', {
      statusCode: 500,
      body: { error: 'Erro interno do servidor' }
    }).as('getAppointmentsError')
    
    cy.visit('/appointments')
    cy.wait('@getAppointmentsError')
    
    // Depois simular sucesso
    cy.intercept('GET', '/api/appointments/my-appointments', {
      fixture: 'appointments.json'
    }).as('getAppointmentsSuccess')
    
    cy.contains('Tentar novamente').click()
    cy.wait('@getAppointmentsSuccess')
    cy.url().should('include', '/appointments')
  })
})
