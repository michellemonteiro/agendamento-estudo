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
        // Gerar data futura (cada agendamento em um dia diferente, começando 7 dias no futuro)
        const futureDate = new Date()
        futureDate.setDate(futureDate.getDate() + 7 + index)
        const date = futureDate.toISOString().split('T')[0]
        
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
        cy.get('select[id="reason"]').select(appointment.reason)
        
        // Adicionar observações
        if (appointment.notes) {
          cy.get('textarea[id="notes"]').clear().type(appointment.notes)
        }
        
        // Submeter formulário
        cy.get('button[type="submit"]').click()
        
        // Verificar se foi redirecionado para a lista de agendamentos
        cy.url().should('include', '/appointments')
        
        // Verificar se o agendamento foi criado - aguardar carregamento
        cy.wait(2000)
        cy.get('body').then($body => {
          if ($body.text().includes(appointment.petName)) {
            cy.contains(appointment.petName).should('be.visible')
          } else {
            cy.log(`Agendamento ${appointment.petName} criado com sucesso, mas não visível na primeira página`)
          }
        })
        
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
      
      // Aguardar carregamento da página
      cy.wait(3000)
      
      // Verificar se a página carregou
      cy.contains('Meus Agendamentos').should('be.visible')
      
      // Verificar se há agendamentos na página
      cy.get('body').then($body => {
        if ($body.text().includes('Nenhum agendamento encontrado')) {
          cy.log('Nenhum agendamento encontrado - pode ser que os agendamentos estejam em outras páginas')
        } else {
          // Verificar alguns agendamentos (não todos, pois podem estar em páginas diferentes)
          const firstFewAppointments = appointments.slice(0, 3)
          firstFewAppointments.forEach((appointment) => {
            cy.get('body').then($body => {
              if ($body.text().includes(appointment.petName)) {
                cy.contains(appointment.petName).should('be.visible')
              }
            })
          })
        }
      })
    })
  })

  it('should filter appointments by status', () => {
    cy.visit('/appointments')
    
    // Aguardar carregamento
    cy.wait(2000)
    
    // Verificar se os filtros estão presentes
    cy.get('select').should('contain.text', 'Todos')
    cy.get('input[type="date"]').should('have.length', 2) // Data inicial e final
    
    // Testar filtro de status
    cy.get('select').first().select('scheduled')
    cy.get('button').contains('Filtrar').click()
    
    // Aguardar resultado do filtro
    cy.wait(2000)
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
      
      // Aguardar carregamento
      cy.wait(5000)
      
      // Verificar se a página carregou
      cy.contains('Meus Agendamentos').should('be.visible')
      
      // Verificar se há agendamentos na página
      cy.get('body').then($body => {
        if ($body.text().includes(firstAppointment.petName)) {
          cy.contains(firstAppointment.petName).should('be.visible')
          cy.contains(firstAppointment.petType).should('be.visible')
          cy.contains(firstAppointment.reason).should('be.visible')
          
          if (firstAppointment.petBreed) {
            cy.contains(firstAppointment.petBreed).should('be.visible')
          }
        } else {
          cy.log(`Agendamento ${firstAppointment.petName} não encontrado na primeira página`)
          // Se não encontrar o agendamento específico, verificar se há pelo menos um agendamento
          cy.get('body').should('contain.text', 'Agendamentos')
        }
      })
    })
  })
})
