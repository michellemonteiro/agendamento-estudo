// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************

// Comando para fazer login
Cypress.Commands.add('login', (email, password) => {
  // Limpar localStorage antes do login
  cy.clearLocalStorage()
  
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
  
  // Interceptar a requisição de login
  cy.intercept('POST', '/api/auth/login').as('loginRequest')
  
  // Submeter formulário
  cy.get('button[type="submit"]').should('be.visible').should('be.enabled').click()
  
  // Aguardar resposta do login
  cy.wait('@loginRequest').then((interception) => {
    // Verificar se a resposta foi 200
    expect(interception.response.statusCode).to.equal(200)
    
    // Verificar se o token foi retornado
    const responseBody = interception.response.body
    expect(responseBody.success).to.be.true
    expect(responseBody.data.token).to.exist
  })
  
  // Aguardar redirecionamento
  cy.wait(3000)
  
  // Verificar se foi redirecionado
  cy.url().should('not.include', '/login')
  cy.url().should('include', '/')
  
  // Verificar se o usuário está logado
  cy.contains('Agendar Consulta').should('be.visible')
  
  // Verificar se o token está no localStorage
  cy.window().then((win) => {
    const token = win.localStorage.getItem('token')
    expect(token).to.exist
  })
  
  // Aguardar carregamento do perfil do usuário
  cy.wait(1000)
})

// Comando para criar um agendamento
Cypress.Commands.add('createAppointment', (appointmentData) => {
  cy.visit('/appointments/new')
  
  // Preencher dados do pet
  cy.get('input[id="pet_name"]').type(appointmentData.petName)
  cy.get('select[id="pet_type"]').select(appointmentData.petType)
  if (appointmentData.petBreed) {
    cy.get('input[id="pet_breed"]').type(appointmentData.petBreed)
  }
  
  // Selecionar data e horário
  cy.get('input[id="appointment_date"]').type(appointmentData.date)
  cy.get('select[id="appointment_time"]').select(appointmentData.time)
  
  // Selecionar motivo
  cy.get('select[id="reason"]').select(appointmentData.reason)
  
  // Adicionar observações se fornecidas
  if (appointmentData.notes) {
    cy.get('textarea[id="notes"]').type(appointmentData.notes)
  }
  
  // Submeter formulário
  cy.get('button[type="submit"]').click()
  
  // Verificar se foi redirecionado para a lista de agendamentos
  cy.url().should('include', '/appointments')
})

// Comando para verificar se o agendamento foi criado
Cypress.Commands.add('verifyAppointmentCreated', (petName) => {
  cy.visit('/appointments')
  cy.contains(petName).should('be.visible')
})

// Comando para gerar data futura
Cypress.Commands.add('generateFutureDate', (daysFromNow = 1) => {
  const date = new Date()
  date.setDate(date.getDate() + daysFromNow)
  return date.toISOString().split('T')[0]
})

// Comando para gerar horário aleatório
Cypress.Commands.add('generateRandomTime', () => {
  const times = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00']
  return times[Math.floor(Math.random() * times.length)]
})

// Comando para criar agendamento com data específica
Cypress.Commands.add('createAppointmentWithDate', (appointmentData, daysFromNow) => {
  // Gerar data futura
  const futureDate = new Date()
  futureDate.setDate(futureDate.getDate() + daysFromNow)
  const date = futureDate.toISOString().split('T')[0]
  
  cy.visit('/appointments/new')
  
  // Aguardar carregamento da página
  cy.contains('Novo Agendamento').should('be.visible')
  
  // Preencher dados do pet
  cy.get('input[id="pet_name"]').clear().type(appointmentData.petName)
  cy.get('select[id="pet_type"]').select(appointmentData.petType)
  
  if (appointmentData.petBreed) {
    cy.get('input[id="pet_breed"]').clear().type(appointmentData.petBreed)
  }
  
  // Selecionar data
  cy.get('input[id="appointment_date"]').clear().type(date)
  
  // Aguardar carregamento dos horários disponíveis - aumentando o tempo de espera
  cy.wait(5000)
  
  // Verificar se o select de horário está habilitado antes de selecionar
  cy.get('select[id="appointment_time"]').should('not.be.disabled', { timeout: 10000 })
  
  // Verificar se existem opções disponíveis
  cy.get('select[id="appointment_time"] option').should('have.length.gt', 1, { timeout: 10000 })
  
  // Abordagem simplificada para selecionar um horário
  cy.get('select[id="appointment_time"]').then($select => {
    // Verificar se o select está habilitado
    if (!$select.prop('disabled')) {
      // Obter todas as opções disponíveis
      const options = $select.find('option').filter((_, el) => {
        return el.value && !el.disabled;
      });
      
      // Se houver opções disponíveis, selecionar a primeira
      if (options.length > 0) {
        const timeValue = options[0].value;
        cy.log(`Selecionando horário disponível: ${timeValue}`);
        cy.get('select[id="appointment_time"]').select(timeValue, { force: true });
      } else {
        // Se não houver opções, tentar selecionar qualquer opção com texto
        cy.get('select[id="appointment_time"] option').then($allOptions => {
          const anyOption = $allOptions.filter((_, el) => el.textContent.trim() !== '').first();
          if (anyOption.length) {
            const anyTimeValue = anyOption.val();
            cy.log(`Tentando selecionar qualquer horário: ${anyTimeValue}`);
            cy.get('select[id="appointment_time"]').select(anyTimeValue, { force: true });
          } else {
            cy.log('Nenhum horário disponível encontrado');
            throw new Error('Nenhum horário disponível encontrado');
          }
        });
      }
    } else {
      cy.log('Select de horário está desabilitado');
      throw new Error('Select de horário está desabilitado');
    }
  });
  
  // Selecionar motivo
  cy.get('select[id="reason"]').select(appointmentData.reason)
  
  // Adicionar observações
  if (appointmentData.notes) {
    cy.get('textarea[id="notes"]').clear().type(appointmentData.notes)
  }
  
  // Submeter formulário
  cy.get('button[type="submit"]').click()
  
  // Verificar se foi redirecionado para a lista de agendamentos
  cy.url().should('include', '/appointments')
})
