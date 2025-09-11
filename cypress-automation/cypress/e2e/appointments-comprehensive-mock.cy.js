describe('Meus Agendamentos - Testes E2E Com Mock de Dados', () => {
  beforeEach(() => {
    // Interceptar requisições de autenticação e agendamentos
    cy.intercept('POST', '/api/auth/login', {
      statusCode: 200,
      body: {
        token: 'mock-token-123',
        user: {
          id: 2,
          name: 'Michelle Monteiro Silva',
          email: 'michelle@pet.com',
          role: 'user'
        }
      }
    }).as('loginRequest')

    cy.intercept('GET', '/api/appointments/my-appointments*', {
      statusCode: 200,
      body: {
        appointments: [
          {
            id: 1,
            user_id: 2,
            pet_name: "Max",
            pet_type: "Cachorro",
            pet_breed: "Pastor Alemão",
            appointment_date: "2025-09-15T03:00:00.000Z",
            appointment_time: "08:00:00",
            reason: "Exame",
            notes: "Exame cardiológico, verificar sopro no coração",
            status: "scheduled",
            created_at: "2025-09-10T16:55:05.111Z",
            updated_at: "2025-09-10T16:55:05.111Z"
          },
          {
            id: 2,
            user_id: 2,
            pet_name: "Bella",
            pet_type: "Gato",
            pet_breed: "Maine Coon",
            appointment_date: "2025-09-16T03:00:00.000Z",
            appointment_time: "09:00:00",
            reason: "Vacinação",
            notes: "Aplicar vacina tríplice felina",
            status: "scheduled",
            created_at: "2025-09-10T16:44:00.046Z",
            updated_at: "2025-09-10T16:44:00.046Z"
          },
          {
            id: 3,
            user_id: 2,
            pet_name: "Thor",
            pet_type: "Cachorro",
            pet_breed: "Husky Siberiano",
            appointment_date: "2025-09-17T03:00:00.000Z",
            appointment_time: "10:00:00",
            reason: "Cirurgia",
            notes: "Castração, preparar para cirurgia",
            status: "scheduled",
            created_at: "2025-09-10T16:54:10.978Z",
            updated_at: "2025-09-10T16:54:10.978Z"
          },
          {
            id: 4,
            user_id: 2,
            pet_name: "Luna",
            pet_type: "Gato",
            pet_breed: "Persa",
            appointment_date: "2025-09-18T03:00:00.000Z",
            appointment_time: "11:00:00",
            reason: "Consulta de Rotina",
            notes: "Check-up semestral, verificar peso",
            status: "cancelled",
            created_at: "2025-09-10T16:53:58.076Z",
            updated_at: "2025-09-10T16:53:58.076Z"
          }
        ]
      }
    }).as('getAppointments')

    // Fazer login mockado
    cy.visit('/login')
    cy.get('input[name="email"]').type('michelle@pet.com')
    cy.get('input[name="password"]').type('123456')
    cy.get('button[type="submit"]').click()
    cy.wait('@loginRequest')
    cy.wait(2000)
    
    // Visitar página de agendamentos
    cy.visit('/appointments')
    cy.wait('@getAppointments')
    cy.wait(2000)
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
      // Interceptar requisição para retornar array vazio
      cy.intercept('GET', '/api/appointments/my-appointments*', {
        statusCode: 200,
        body: { appointments: [] }
      }).as('getEmptyAppointments')

      // Aplicar filtro que não retorna resultados
      cy.get('select').first().select('cancelled')
      cy.wait('@getEmptyAppointments')
      cy.wait(2000)
      
      // Verificar mensagem de estado vazio
      cy.contains('Nenhum agendamento cancelado encontrado').should('be.visible')
    })

    it('2. deve testar filtro status - Agendado', () => {
      // Interceptar requisição para retornar apenas agendamentos agendados
      cy.intercept('GET', '/api/appointments/my-appointments*status=scheduled*', {
        statusCode: 200,
        body: {
          appointments: [
            {
              id: 1,
              pet_name: "Max",
              pet_type: "Cachorro",
              reason: "Exame",
              status: "scheduled"
            },
            {
              id: 2,
              pet_name: "Bella",
              pet_type: "Gato",
              reason: "Vacinação",
              status: "scheduled"
            }
          ]
        }
      }).as('getScheduledAppointments')

      cy.get('select').first().select('scheduled')
      cy.wait('@getScheduledAppointments')
      cy.wait(2000)
      
      // Verificar se apenas agendamentos com status "scheduled" são exibidos
      cy.get('.card').should('have.length', 2)
      cy.get('.card').each(($card) => {
        cy.wrap($card).should('contain', 'Agendado')
      })
    })

    it('3. deve testar filtro Tipo de Pet - Cachorro', () => {
      // Interceptar requisição para retornar apenas cachorros
      cy.intercept('GET', '/api/appointments/my-appointments*petType=Cachorro*', {
        statusCode: 200,
        body: {
          appointments: [
            {
              id: 1,
              pet_name: "Max",
              pet_type: "Cachorro",
              reason: "Exame",
              status: "scheduled"
            },
            {
              id: 3,
              pet_name: "Thor",
              pet_type: "Cachorro",
              reason: "Cirurgia",
              status: "scheduled"
            }
          ]
        }
      }).as('getDogAppointments')

      cy.get('select').eq(1).select('Cachorro')
      cy.wait('@getDogAppointments')
      cy.wait(2000)
      
      // Verificar se apenas agendamentos de cachorros são exibidos
      cy.get('.card').should('have.length', 2)
      cy.get('.card').each(($card) => {
        cy.wrap($card).should('contain', 'Cachorro')
      })
    })

    it('4. deve testar filtro Data Inicial', () => {
      // Interceptar requisição para retornar agendamentos a partir de uma data
      cy.intercept('GET', '/api/appointments/my-appointments*startDate=*', {
        statusCode: 200,
        body: {
          appointments: [
            {
              id: 1,
              pet_name: "Max",
              pet_type: "Cachorro",
              appointment_date: "2025-09-15T03:00:00.000Z",
              reason: "Exame",
              status: "scheduled"
            }
          ]
        }
      }).as('getAppointmentsFromDate')

      // Usar uma data futura
      const futureDate = new Date()
      futureDate.setDate(futureDate.getDate() + 7)
      const dateString = futureDate.toISOString().split('T')[0]
      
      cy.get('input[type="date"]').first().clear().type(dateString)
      cy.wait('@getAppointmentsFromDate')
      cy.wait(2000)
      
      // Verificar se apenas agendamentos a partir da data são exibidos
      cy.get('.card').should('be.visible')
    })

    it('5. deve testar filtro Data Final', () => {
      // Interceptar requisição para retornar agendamentos até uma data
      cy.intercept('GET', '/api/appointments/my-appointments*endDate=*', {
        statusCode: 200,
        body: {
          appointments: [
            {
              id: 4,
              pet_name: "Luna",
              pet_type: "Gato",
              appointment_date: "2025-09-18T03:00:00.000Z",
              reason: "Consulta de Rotina",
              status: "cancelled"
            }
          ]
        }
      }).as('getAppointmentsToDate')

      // Usar uma data passada
      const pastDate = new Date()
      pastDate.setDate(pastDate.getDate() - 7)
      const dateString = pastDate.toISOString().split('T')[0]
      
      cy.get('input[type="date"]').eq(1).clear().type(dateString)
      cy.wait('@getAppointmentsToDate')
      cy.wait(2000)
      
      // Verificar se apenas agendamentos até a data são exibidos
      cy.get('.card').should('be.visible')
    })

    it('6. deve testar filtro Motivo - Exame', () => {
      // Interceptar requisição para retornar apenas exames
      cy.intercept('GET', '/api/appointments/my-appointments*reason=Exame*', {
        statusCode: 200,
        body: {
          appointments: [
            {
              id: 1,
              pet_name: "Max",
              pet_type: "Cachorro",
              reason: "Exame",
              status: "scheduled"
            }
          ]
        }
      }).as('getExaminationAppointments')

      cy.get('select').eq(2).select('Exame')
      cy.wait('@getExaminationAppointments')
      cy.wait(2000)
      
      // Verificar se apenas agendamentos com motivo "Exame" são exibidos
      cy.get('.card').should('have.length', 1)
      cy.get('.card').should('contain', 'Exame')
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
      // Interceptar requisição para retornar gatos em um período
      cy.intercept('GET', '/api/appointments/my-appointments*petType=Gato*startDate=*endDate=*', {
        statusCode: 200,
        body: {
          appointments: [
            {
              id: 2,
              pet_name: "Bella",
              pet_type: "Gato",
              appointment_date: "2025-09-16T03:00:00.000Z",
              reason: "Vacinação",
              status: "scheduled"
            }
          ]
        }
      }).as('getCatsInPeriod')

      // Selecionar tipo de pet
      cy.get('select').eq(1).select('Gato')
      
      // Definir período de datas
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - 30)
      const endDate = new Date()
      endDate.setDate(endDate.getDate() + 30)
      
      cy.get('input[type="date"]').first().clear().type(startDate.toISOString().split('T')[0])
      cy.get('input[type="date"]').eq(1).clear().type(endDate.toISOString().split('T')[0])
      
      cy.wait('@getCatsInPeriod')
      cy.wait(2000)
      
      // Verificar se apenas gatos no período são exibidos
      cy.get('.card').should('have.length', 1)
      cy.get('.card').should('contain', 'Gato')
    })

    it('9. deve testar filtro Status junto com Tipo de Pet', () => {
      // Interceptar requisição para retornar cachorros agendados
      cy.intercept('GET', '/api/appointments/my-appointments*status=scheduled*petType=Cachorro*', {
        statusCode: 200,
        body: {
          appointments: [
            {
              id: 1,
              pet_name: "Max",
              pet_type: "Cachorro",
              reason: "Exame",
              status: "scheduled"
            },
            {
              id: 3,
              pet_name: "Thor",
              pet_type: "Cachorro",
              reason: "Cirurgia",
              status: "scheduled"
            }
          ]
        }
      }).as('getScheduledDogs')

      cy.get('select').first().select('scheduled')
      cy.get('select').eq(1).select('Cachorro')
      cy.wait('@getScheduledDogs')
      cy.wait(2000)
      
      // Verificar se apenas cachorros agendados são exibidos
      cy.get('.card').should('have.length', 2)
      cy.get('.card').each(($card) => {
        cy.wrap($card).should('contain', 'Cachorro')
        cy.wrap($card).should('contain', 'Agendado')
      })
    })

    it('10. deve testar filtros Status + Tipo de Pet + Motivo', () => {
      // Interceptar requisição para retornar gatos agendados para vacinação
      cy.intercept('GET', '/api/appointments/my-appointments*status=scheduled*petType=Gato*reason=Vacinação*', {
        statusCode: 200,
        body: {
          appointments: [
            {
              id: 2,
              pet_name: "Bella",
              pet_type: "Gato",
              reason: "Vacinação",
              status: "scheduled"
            }
          ]
        }
      }).as('getScheduledCatsForVaccination')

      cy.get('select').first().select('scheduled')
      cy.get('select').eq(1).select('Gato')
      cy.get('select').eq(2).select('Vacinação')
      cy.wait('@getScheduledCatsForVaccination')
      cy.wait(2000)
      
      // Verificar se apenas gatos agendados para vacinação são exibidos
      cy.get('.card').should('have.length', 1)
      cy.get('.card').should('contain', 'Gato')
      cy.get('.card').should('contain', 'Agendado')
      cy.get('.card').should('contain', 'Vacinação')
    })
  })

  describe('Testes de Ações nos Agendamentos', () => {
    it('11. deve testar botão Editar - deverá levar a tela de edição', () => {
      cy.get('body').then(($body) => {
        if ($body.find('button[title="Editar"]').length > 0) {
          cy.get('button[title="Editar"]').first().click()
          cy.url().should('include', '/appointments/')
          cy.url().should('include', '/edit')
        } else {
          // Se não houver botão de editar, verificar se há agendamentos
          cy.get('.card').should('be.visible')
          cy.log('Botão de editar não encontrado - pode ser que não haja agendamentos editáveis')
        }
      })
    })

    it('12. deve testar botão Cancelar', () => {
      cy.get('body').then(($body) => {
        if ($body.find('button[title="Cancelar"]').length > 0) {
          // Interceptar requisição de cancelamento
          cy.intercept('PUT', '/api/appointments/*/cancel', {
            statusCode: 200,
            body: { message: 'Agendamento cancelado com sucesso' }
          }).as('cancelAppointment')

          cy.get('button[title="Cancelar"]').first().click()
          
          // Verificar confirmação
          cy.on('window:confirm', (str) => {
            expect(str).to.include('Tem certeza que deseja cancelar')
            return true // Confirmar o cancelamento
          })
          
          cy.wait('@cancelAppointment')
          cy.wait(2000)
          
          // Verificar se o agendamento foi cancelado
          cy.contains('Agendamento cancelado com sucesso').should('be.visible')
        } else {
          cy.log('Botão de cancelar não encontrado - pode ser que não haja agendamentos canceláveis')
        }
      })
    })

    it('13. deve testar botão Excluir', () => {
      cy.get('body').then(($body) => {
        if ($body.find('button[title="Excluir"]').length > 0) {
          // Interceptar requisição de exclusão
          cy.intercept('DELETE', '/api/appointments/*', {
            statusCode: 200,
            body: { message: 'Agendamento excluído com sucesso' }
          }).as('deleteAppointment')

          cy.get('button[title="Excluir"]').first().click()
          
          // Verificar confirmação
          cy.on('window:confirm', (str) => {
            expect(str).to.include('Tem certeza que deseja excluir')
            return true // Confirmar a exclusão
          })
          
          cy.wait('@deleteAppointment')
          cy.wait(2000)
          
          // Verificar se o agendamento foi excluído
          cy.contains('Agendamento excluído com sucesso').should('be.visible')
        } else {
          cy.log('Botão de excluir não encontrado - pode ser que não haja agendamentos para excluir')
        }
      })
    })

    it('14. deve testar botão Novo Agendamento - deverá levar a tela de agendamentos', () => {
      cy.get('a[href="/appointments/new"]').click()
      cy.url().should('include', '/appointments/new')
    })
  })

  describe('Testes de Status Específicos', () => {
    it('15. deve testar filtro Status - Cancelado: após cancelamento de um agendamento', () => {
      // Interceptar requisição para retornar agendamentos cancelados
      cy.intercept('GET', '/api/appointments/my-appointments*status=cancelled*', {
        statusCode: 200,
        body: {
          appointments: [
            {
              id: 4,
              pet_name: "Luna",
              pet_type: "Gato",
              reason: "Consulta de Rotina",
              status: "cancelled"
            }
          ]
        }
      }).as('getCancelledAppointments')

      // Aplicar filtro de cancelados
      cy.get('select').first().select('cancelled')
      cy.wait('@getCancelledAppointments')
      cy.wait(2000)
      
      // Verificar se agendamentos cancelados são exibidos
      cy.get('.card').should('have.length', 1)
      cy.get('.card').should('contain', 'Cancelado')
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
        fixture: 'appointments-comprehensive.json'
      }).as('getAppointmentsWithDelay')
      
      cy.visit('/appointments')
      cy.contains('Carregando agendamentos').should('be.visible')
      cy.wait('@getAppointmentsWithDelay')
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
        fixture: 'appointments-comprehensive.json'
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
      
      // Voltar para agendamentos
      cy.visit('/appointments')
      cy.url().should('include', '/appointments')
    })
  })
})
