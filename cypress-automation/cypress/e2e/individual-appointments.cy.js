describe('Individual Appointment Tests', () => {
  beforeEach(() => {
    // Fazer login antes de cada teste
    cy.fixture('appointments').then((data) => {
      const { email, password } = data.user
      cy.login(email, password)
    })
  })

  // Teste para Rex (Golden Retriever)
  it('should create appointment for Rex - Golden Retriever', () => {
    const appointment = {
      petName: 'Rex',
      petType: 'Cachorro',
      petBreed: 'Golden Retriever',
      reason: 'Consulta de Rotina',
      notes: 'Primeira consulta do Rex, verificar vacinas'
    }
    
    cy.createAppointmentWithDate(appointment, 1, '08:00')
    cy.verifyAppointmentCreated('Rex')
  })

  // Teste para Luna (Persa)
  it('should create appointment for Luna - Persa', () => {
    const appointment = {
      petName: 'Luna',
      petType: 'Gato',
      petBreed: 'Persa',
      reason: 'Vacinação',
      notes: 'Aplicar vacina tríplice felina'
    }
    
    cy.createAppointmentWithDate(appointment, 2, '09:00')
    cy.verifyAppointmentCreated('Luna')
  })

  // Teste para Thor (Husky)
  it('should create appointment for Thor - Husky Siberiano', () => {
    const appointment = {
      petName: 'Thor',
      petType: 'Cachorro',
      petBreed: 'Husky Siberiano',
      reason: 'Exame',
      notes: 'Exame de sangue para verificar saúde geral'
    }
    
    cy.createAppointmentWithDate(appointment, 3, '10:00')
    cy.verifyAppointmentCreated('Thor')
  })

  // Teste para Mia (Siamês)
  it('should create appointment for Mia - Siamês', () => {
    const appointment = {
      petName: 'Mia',
      petType: 'Gato',
      petBreed: 'Siamês',
      reason: 'Consulta de Rotina',
      notes: 'Check-up anual, verificar peso e comportamento'
    }
    
    cy.createAppointmentWithDate(appointment, 4, '11:00')
    cy.verifyAppointmentCreated('Mia')
  })

  // Teste para Buddy (Labrador)
  it('should create appointment for Buddy - Labrador', () => {
    const appointment = {
      petName: 'Buddy',
      petType: 'Cachorro',
      petBreed: 'Labrador',
      reason: 'Vacinação',
      notes: 'Aplicar vacina antirrábica'
    }
    
    cy.createAppointmentWithDate(appointment, 5, '12:00')
    cy.verifyAppointmentCreated('Buddy')
  })

  // Teste para Nina (Calopsita)
  it('should create appointment for Nina - Calopsita', () => {
    const appointment = {
      petName: 'Nina',
      petType: 'Ave',
      petBreed: 'Calopsita',
      reason: 'Consulta de Rotina',
      notes: 'Primeira consulta, verificar plumagem e comportamento'
    }
    
    cy.createAppointmentWithDate(appointment, 6, '13:00')
    cy.verifyAppointmentCreated('Nina')
  })

  // Teste para Max (Pastor Alemão)
  it('should create appointment for Max - Pastor Alemão', () => {
    const appointment = {
      petName: 'Max',
      petType: 'Cachorro',
      petBreed: 'Pastor Alemão',
      reason: 'Exame',
      notes: 'Exame cardiológico, verificar sopro no coração'
    }
    
    cy.createAppointmentWithDate(appointment, 7, '14:00')
    cy.verifyAppointmentCreated('Max')
  })

  // Teste para Bella (Maine Coon)
  it('should create appointment for Bella - Maine Coon', () => {
    const appointment = {
      petName: 'Bella',
      petType: 'Gato',
      petBreed: 'Maine Coon',
      reason: 'Cirurgia',
      notes: 'Castração, preparar para cirurgia'
    }
    
    cy.createAppointmentWithDate(appointment, 8, '15:00')
    cy.verifyAppointmentCreated('Bella')
  })

  // Teste para Rocky (Bulldog Francês)
  it('should create appointment for Rocky - Bulldog Francês', () => {
    const appointment = {
      petName: 'Rocky',
      petType: 'Cachorro',
      petBreed: 'Bulldog Francês',
      reason: 'Consulta de Rotina',
      notes: 'Verificar problemas respiratórios'
    }
    
    cy.createAppointmentWithDate(appointment, 9, '16:00')
    cy.verifyAppointmentCreated('Rocky')
  })

  // Teste para Simba (Munchkin)
  it('should create appointment for Simba - Munchkin', () => {
    const appointment = {
      petName: 'Simba',
      petType: 'Gato',
      petBreed: 'Munchkin',
      reason: 'Vacinação',
      notes: 'Aplicar vacina quádrupla felina'
    }
    
    cy.createAppointmentWithDate(appointment, 10, '17:00')
    cy.verifyAppointmentCreated('Simba')
  })

  // Teste para Daisy (Poodle)
  it('should create appointment for Daisy - Poodle', () => {
    const appointment = {
      petName: 'Daisy',
      petType: 'Cachorro',
      petBreed: 'Poodle',
      reason: 'Exame',
      notes: 'Exame oftalmológico, verificar catarata'
    }
    
    cy.createAppointmentWithDate(appointment, 11, '08:00')
    cy.verifyAppointmentCreated('Daisy')
  })

  // Teste para Felix (Ragdoll)
  it('should create appointment for Felix - Ragdoll', () => {
    const appointment = {
      petName: 'Felix',
      petType: 'Gato',
      petBreed: 'Ragdoll',
      reason: 'Consulta de Rotina',
      notes: 'Check-up semestral, verificar peso'
    }
    
    cy.createAppointmentWithDate(appointment, 12, '09:00')
    cy.verifyAppointmentCreated('Felix')
  })

  // Teste para Charlie (Beagle)
  it('should create appointment for Charlie - Beagle', () => {
    const appointment = {
      petName: 'Charlie',
      petType: 'Cachorro',
      petBreed: 'Beagle',
      reason: 'Emergência',
      notes: 'Possível fratura na pata traseira'
    }
    
    cy.createAppointmentWithDate(appointment, 13, '10:00')
    cy.verifyAppointmentCreated('Charlie')
  })

  // Teste para Zoe (Abissínio)
  it('should create appointment for Zoe - Abissínio', () => {
    const appointment = {
      petName: 'Zoe',
      petType: 'Gato',
      petBreed: 'Abissínio',
      reason: 'Vacinação',
      notes: 'Aplicar vacina contra FIV/FeLV'
    }
    
    cy.createAppointmentWithDate(appointment, 14, '11:00')
    cy.verifyAppointmentCreated('Zoe')
  })

  // Teste para Toby (Border Collie)
  it('should create appointment for Toby - Border Collie', () => {
    const appointment = {
      petName: 'Toby',
      petType: 'Cachorro',
      petBreed: 'Border Collie',
      reason: 'Consulta de Rotina',
      notes: 'Verificar comportamento e treinamento'
    }
    
    cy.createAppointmentWithDate(appointment, 15, '12:00')
    cy.verifyAppointmentCreated('Toby')
  })
})
