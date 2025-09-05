describe('Appointment Tests', () => {
  beforeEach(() => {
    // Fazer login antes de cada teste
    cy.fixture('appointments').then((data) => {
      const { email, password } = data.user
      cy.login(email, password)
    })
  })

  it('should create 15 different appointments', () => {
    cy.fixture('appointments').then((data) => {
      const appointments = data.appointments
      
      // Criar cada agendamento
      appointments.forEach((appointment, index) => {
        // Gerar data futura (cada agendamento em um dia diferente)
        const futureDate = new Date()
        futureDate.setDate(futureDate.getDate() + index + 1)
        const date = futureDate.toISOString().split('T')[0]
        
        // Gerar horário aleatório
        const times = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00']
        const time = times[index % times.length]
        
        cy.log(`Criando agendamento ${index + 1}/15: ${appointment.petName}`)
        
        // Navegar para página de novo agendamento
        cy.visit('/appointments/new')
        
        // Aguardar carregamento da página
        cy.contains('Novo Agendamento').should('be.visible')
        
        // Preencher dados do pet
        cy.get('input[id="pet_name"]').clear().type(appointment.petName)
        cy.get('select[id="pet_type"]').select(appointment.petType)
        
        if (appointment.petBreed) {
          cy.get('input[id="pet_breed"]').clear().type(appointment.petBreed)
        }
        
        // Selecionar data
        cy.get('input[id="appointment_date"]').clear().type(date)
        
        // Aguardar carregamento dos horários disponíveis
        cy.wait(1000)
        
        // Selecionar horário
        cy.get('select[id="appointment_time"]').select(time)
        
        // Selecionar motivo
        cy.get('select[id="reason"]').select(appointment.reason)
        
        // Adicionar observações
        if (appointment.notes) {
          cy.get('textarea[id="notes"]').clear().type(appointment.notes)
        }
        
        // Submeter formulário
        cy.get('button[type="submit"]').click()
        
        // Verificar se foi redirecionado para a lista de agendamentos
        cy.url().should('include', '/appointments')
        
        // Verificar se o agendamento foi criado
        cy.contains(appointment.petName).should('be.visible')
        
        // Aguardar um pouco antes do próximo agendamento
        cy.wait(500)
      })
    })
  })

  it('should verify all appointments in the list', () => {
    cy.fixture('appointments').then((data) => {
      const appointments = data.appointments
      
      // Navegar para a lista de agendamentos
      cy.visit('/appointments')
      
      // Verificar se todos os agendamentos estão na lista
      appointments.forEach((appointment) => {
        cy.contains(appointment.petName).should('be.visible')
        cy.contains(appointment.petType).should('be.visible')
        cy.contains(appointment.reason).should('be.visible')
      })
    })
  })

  it('should filter appointments by status', () => {
    cy.visit('/appointments')
    
    // Verificar se os filtros estão presentes
    cy.get('select').contains('Status').should('be.visible')
    cy.get('input[type="date"]').should('have.length', 2) // Data inicial e final
  })

  it('should navigate to appointment form from home page', () => {
    cy.visit('/')
    
    // Clicar no botão de agendar consulta
    cy.contains('Agendar Consulta').click()
    
    // Verificar se foi redirecionado para o formulário
    cy.url().should('include', '/appointments/new')
    cy.contains('Novo Agendamento').should('be.visible')
  })

  it('should show appointment details correctly', () => {
    cy.fixture('appointments').then((data) => {
      const firstAppointment = data.appointments[0]
      
      // Navegar para a lista de agendamentos
      cy.visit('/appointments')
      
      // Verificar se os detalhes do primeiro agendamento estão corretos
      cy.contains(firstAppointment.petName).should('be.visible')
      cy.contains(firstAppointment.petType).should('be.visible')
      cy.contains(firstAppointment.reason).should('be.visible')
      
      if (firstAppointment.petBreed) {
        cy.contains(firstAppointment.petBreed).should('be.visible')
      }
    })
  })
})
