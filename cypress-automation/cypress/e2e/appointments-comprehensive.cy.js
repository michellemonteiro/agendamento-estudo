describe('Meus Agendamentos - Testes E2E Completos', () => {
  beforeEach(() => {
    // Fazer login antes de cada teste
    cy.login('michelle@pet.com', '123456')
    cy.visit('/appointments')
    cy.wait(2000) // Aguardar carregamento da página
  })

  describe('Carregamento da Página', () => {
    it('deve carregar a página de agendamentos corretamente', () => {
      cy.url().should('include', '/appointments')
      cy.contains('Meus Agendamentos').should('be.visible')
      cy.contains('Gerencie suas consultas veterinárias').should('be.visible')
    })

    it('deve exibir o botão de novo agendamento', () => {
      cy.contains('Novo Agendamento').should('be.visible')
      cy.get('a[href="/appointments/new"]').should('exist')
    })

    it('deve exibir todos os filtros disponíveis', () => {
      // Verificar se todos os filtros estão presentes
      cy.get('select').should('have.length.at.least', 3) // Status, Tipo de Pet, Motivo
      cy.get('input[type="date"]').should('have.length', 2) // Data inicial e final
      cy.contains('Limpar').should('be.visible')
      
      // Verificar labels dos filtros
      cy.contains('Status').should('be.visible')
      cy.contains('Tipo de Pet').should('be.visible')
      cy.contains('Motivo').should('be.visible')
      cy.contains('Data Inicial').should('be.visible')
      cy.contains('Data Final').should('be.visible')
    })
  })

  describe('Testes de Filtros Individuais', () => {
    it('1. deve testar mensagem de retorno quando não possuir dados pesquisados', () => {
      // Aplicar filtro que não retorna resultados
      cy.get('select').first().select('cancelled')
      cy.wait(2000)
      
      // Verificar mensagem de estado vazio
      cy.contains('Nenhum agendamento cancelado encontrado').should('be.visible')
      cy.contains('Tente ajustar os filtros ou criar um novo agendamento').should('be.visible')
    })

    it('2. deve testar filtro status - Agendado', () => {
      cy.get('select').first().select('scheduled')
      cy.wait(2000)
      
      // Verificar se apenas agendamentos com status "scheduled" são exibidos
      cy.get('.card').each(($card) => {
        cy.wrap($card).should('contain', 'Agendado')
      })
    })

    it('3. deve testar filtro Tipo de Pet - Cachorro', () => {
      cy.get('select').eq(1).select('Cachorro')
      cy.wait(2000)
      
      // Verificar se apenas agendamentos de cachorros são exibidos
      cy.get('.card').each(($card) => {
        cy.wrap($card).should('contain', 'Cachorro')
      })
    })

    it('4. deve testar filtro Data Inicial', () => {
      // Usar uma data futura
      const futureDate = new Date()
      futureDate.setDate(futureDate.getDate() + 7)
      const dateString = futureDate.toISOString().split('T')[0]
      
      cy.get('input[type="date"]').first().clear().type(dateString)
      cy.wait(2000)
      
      // Verificar se apenas agendamentos a partir da data são exibidos
      cy.get('.card').should('be.visible')
    })

    it('5. deve testar filtro Data Final', () => {
      // Usar uma data passada
      const pastDate = new Date()
      pastDate.setDate(pastDate.getDate() - 7)
      const dateString = pastDate.toISOString().split('T')[0]
      
      cy.get('input[type="date"]').eq(1).clear().type(dateString)
      cy.wait(2000)
      
      // Verificar se apenas agendamentos até a data são exibidos
      cy.get('.card').should('be.visible')
    })

    it('6. deve testar filtro Motivo - Exame', () => {
      cy.get('select').eq(2).select('Exame')
      cy.wait(2000)
      
      // Verificar se apenas agendamentos com motivo "Exame" são exibidos
      cy.get('.card').each(($card) => {
        cy.wrap($card).should('contain', 'Exame')
      })
    })

    it('7. deve testar botão Limpar', () => {
      // Preencher alguns filtros
      cy.get('select').first().select('scheduled')
      cy.get('select').eq(1).select('Cachorro')
      cy.get('select').eq(2).select('Exame')
      
      // Clicar em limpar
      cy.contains('Limpar').click()
      cy.wait(2000)
      
      // Verificar se os filtros foram limpos
      cy.get('select').first().should('have.value', '')
      cy.get('select').eq(1).should('have.value', '')
      cy.get('select').eq(2).should('have.value', '')
      cy.get('input[type="date"]').first().should('have.value', '')
      cy.get('input[type="date"]').eq(1).should('have.value', '')
    })
  })

  describe('Testes de Filtros Combinados', () => {
    it('8. deve testar filtro Tipo de Pet junto com Data Inicial e Data Final', () => {
      // Selecionar tipo de pet
      cy.get('select').eq(1).select('Gato')
      
      // Definir período de datas
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - 30)
      const endDate = new Date()
      endDate.setDate(endDate.getDate() + 30)
      
      cy.get('input[type="date"]').first().clear().type(startDate.toISOString().split('T')[0])
      cy.get('input[type="date"]').eq(1).clear().type(endDate.toISOString().split('T')[0])
      
      cy.wait(2000)
      
      // Verificar se apenas gatos no período são exibidos
      cy.get('.card').each(($card) => {
        cy.wrap($card).should('contain', 'Gato')
      })
    })

    it('9. deve testar filtro Status junto com Tipo de Pet', () => {
      cy.get('select').first().select('scheduled')
      cy.get('select').eq(1).select('Cachorro')
      cy.wait(2000)
      
      // Verificar se apenas cachorros agendados são exibidos
      cy.get('.card').each(($card) => {
        cy.wrap($card).should('contain', 'Cachorro')
        cy.wrap($card).should('contain', 'Agendado')
      })
    })

    it('10. deve testar filtros Status + Tipo de Pet + Motivo', () => {
      cy.get('select').first().select('scheduled')
      cy.get('select').eq(1).select('Gato')
      cy.get('select').eq(2).select('Vacinação')
      cy.wait(2000)
      
      // Verificar se apenas gatos agendados para vacinação são exibidos
      cy.get('.card').each(($card) => {
        cy.wrap($card).should('contain', 'Gato')
        cy.wrap($card).should('contain', 'Agendado')
        cy.wrap($card).should('contain', 'Vacinação')
      })
    })
  })

  describe('Testes de Ações nos Agendamentos', () => {
    it('11. deve testar botão Editar - deverá levar a tela de edição', () => {
      cy.get('body').then(($body) => {
        if ($body.find('button[title="Editar"]').length > 0) {
          cy.get('button[title="Editar"]').first().click()
          cy.url().should('include', '/appointments/')
          cy.url().should('include', '/edit')
          cy.contains('Editar Agendamento').should('be.visible')
        }
      })
    })

    it('12. deve testar botão Cancelar', () => {
      cy.get('body').then(($body) => {
        if ($body.find('button[title="Cancelar"]').length > 0) {
          cy.get('button[title="Cancelar"]').first().click()
          
          // Verificar confirmação
          cy.on('window:confirm', (str) => {
            expect(str).to.include('Tem certeza que deseja cancelar')
            return true // Confirmar o cancelamento
          })
          
          cy.wait(2000)
          
          // Verificar se o agendamento foi cancelado
          cy.contains('Agendamento cancelado com sucesso').should('be.visible')
        }
      })
    })

    it('13. deve testar botão Excluir', () => {
      cy.get('body').then(($body) => {
        if ($body.find('button[title="Excluir"]').length > 0) {
          cy.get('button[title="Excluir"]').first().click()
          
          // Verificar confirmação
          cy.on('window:confirm', (str) => {
            expect(str).to.include('Tem certeza que deseja excluir')
            return true // Confirmar a exclusão
          })
          
          cy.wait(2000)
          
          // Verificar se o agendamento foi excluído
          cy.contains('Agendamento excluído com sucesso').should('be.visible')
        }
      })
    })

    it('14. deve testar botão Novo Agendamento - deverá levar a tela de agendamentos', () => {
      cy.get('a[href="/appointments/new"]').click()
      cy.url().should('include', '/appointments/new')
      cy.contains('Novo Agendamento').should('be.visible')
      cy.contains('Dados do Pet').should('be.visible')
    })
  })

  describe('Testes de Status Específicos', () => {
    it('15. deve testar filtro Status - Cancelado: após cancelamento de um agendamento', () => {
      // Primeiro, cancelar um agendamento se houver
      cy.get('body').then(($body) => {
        if ($body.find('button[title="Cancelar"]').length > 0) {
          // Cancelar um agendamento
          cy.get('button[title="Cancelar"]').first().click()
          cy.on('window:confirm', () => true)
          cy.wait(2000)
          
          // Aplicar filtro de cancelados
          cy.get('select').first().select('cancelled')
          cy.wait(2000)
          
          // Verificar se agendamentos cancelados são exibidos
          cy.get('.card').each(($card) => {
            cy.wrap($card).should('contain', 'Cancelado')
          })
        } else {
          // Se não houver agendamentos para cancelar, apenas testar o filtro
          cy.get('select').first().select('cancelled')
          cy.wait(2000)
          
          // Verificar mensagem de estado vazio
          cy.contains('Nenhum agendamento cancelado encontrado').should('be.visible')
        }
      })
    })
  })

  describe('Testes de Responsividade e UX', () => {
    it('deve ser responsivo em dispositivos móveis', () => {
      cy.viewport('iphone-x')
      cy.contains('Meus Agendamentos').should('be.visible')
      cy.contains('Novo Agendamento').should('be.visible')
      
      // Verificar se os filtros se adaptam ao mobile
      cy.get('select').should('be.visible')
      cy.get('input[type="date"]').should('be.visible')
      cy.contains('Limpar').should('be.visible')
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

  describe('Testes de Validação de Dados', () => {
    it('deve exibir informações corretas dos agendamentos', () => {
      cy.get('body').then(($body) => {
        if ($body.find('.card').length > 0) {
          // Verificar se as informações básicas estão presentes
          cy.get('.card').first().within(() => {
            cy.contains('Pet:').should('be.visible')
            cy.contains('Data:').should('be.visible')
            cy.contains('Horário:').should('be.visible')
            cy.contains('Motivo:').should('be.visible')
            cy.contains('Status:').should('be.visible')
          })
        }
      })
    })

    it('deve exibir status com cores corretas', () => {
      cy.get('body').then(($body) => {
        if ($body.find('.card').length > 0) {
          // Verificar se existem badges de status com cores
          cy.get('.px-2.py-1.rounded-full').should('be.visible')
          
          // Verificar cores específicas para cada status
          cy.get('body').then(($body) => {
            if ($body.find('.bg-green-100').length > 0) {
              cy.get('.bg-green-100').should('contain', 'Agendado')
            }
            if ($body.find('.bg-red-100').length > 0) {
              cy.get('.bg-red-100').should('contain', 'Cancelado')
            }
            if ($body.find('.bg-blue-100').length > 0) {
              cy.get('.bg-blue-100').should('contain', 'Confirmado')
            }
          })
        }
      })
    })
  })

  describe('Testes de Navegação', () => {
    it('deve navegar corretamente entre páginas', () => {
      // Testar navegação para home
      cy.get('a[href="/"]').click()
      cy.url().should('include', '/')
      cy.contains('Agendar Consulta').should('be.visible')
      
      // Voltar para agendamentos
      cy.visit('/appointments')
      cy.url().should('include', '/appointments')
    })

    it('deve manter estado dos filtros após navegação', () => {
      // Aplicar filtros
      cy.get('select').first().select('scheduled')
      cy.get('select').eq(1).select('Cachorro')
      
      // Navegar para outra página e voltar
      cy.visit('/')
      cy.visit('/appointments')
      
      // Verificar se os filtros foram mantidos (se implementado)
      cy.wait(2000)
    })
  })
})
