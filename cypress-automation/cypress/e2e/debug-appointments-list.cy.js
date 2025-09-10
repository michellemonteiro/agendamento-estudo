describe('Debug Appointments List', () => {
  beforeEach(() => {
    cy.fixture('appointments').then((data) => {
      const { email, password } = data.user
      cy.login(email, password)
    })
  })

  it('should debug appointments list page', () => {
    // Navegar para a página de agendamentos
    cy.visit('/appointments')
    
    // Aguardar carregamento
    cy.wait(3000)
    
    // Verificar se a página carregou
    cy.contains('Meus Agendamentos').should('be.visible')
    
    // Verificar se há filtros
    cy.get('select').should('contain.text', 'Todos')
    cy.get('input[type="date"]').should('have.length', 2)
    
    // Verificar se há agendamentos na página
    cy.get('body').then($body => {
      if ($body.text().includes('Nenhum agendamento encontrado')) {
        cy.log('Nenhum agendamento encontrado na página')
      } else {
        cy.log('Agendamentos encontrados na página')
        // Listar todos os nomes de pets visíveis
        cy.get('h3').each(($h3) => {
          cy.log(`Pet encontrado: ${$h3.text()}`)
        })
      }
    })
    
    // Verificar se há botão de novo agendamento
    cy.contains('Novo Agendamento').should('be.visible')
  })

  it('should test API directly for appointments', () => {
    // Fazer login via API
    cy.fixture('appointments').then((data) => {
      const { email, password } = data.user
      
      cy.request('POST', 'http://localhost:3000/api/auth/login', {
        email,
        password
      }).then((response) => {
        const token = response.body.data.token
        
        // Buscar agendamentos via API
        cy.request({
          method: 'GET',
          url: 'http://localhost:3000/api/appointments/my-appointments',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }).then((response) => {
          cy.log('Resposta da API de agendamentos:', response.body)
          expect(response.status).to.equal(200)
          expect(response.body.data.appointments).to.be.an('array')
          
          if (response.body.data.appointments.length > 0) {
            cy.log(`Encontrados ${response.body.data.appointments.length} agendamentos`)
            response.body.data.appointments.forEach((appointment, index) => {
              cy.log(`Agendamento ${index + 1}: ${appointment.pet_name} - ${appointment.appointment_date}`)
            })
          } else {
            cy.log('Nenhum agendamento encontrado na API')
          }
        })
      })
    })
  })
})
