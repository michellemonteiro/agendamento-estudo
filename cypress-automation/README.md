# 🧪 Automação de Testes E2E - Sistema de Agendamento Veterinário

Este projeto contém testes automatizados E2E usando Cypress para o sistema de agendamento veterinário.

## 📋 Pré-requisitos

1. **Sistema de Agendamento rodando:**
   - Backend: http://localhost:3000
   - Frontend: http://localhost:5173

2. **Usuário de teste configurado:**
   - Email: `michelle@pet.com`
   - Senha: `Padrao01*`

## 🚀 Como executar os testes

### 1. Instalar dependências
```bash
npm install
```

### 2. Executar todos os testes
```bash
npm test
```

### 3. Executar testes específicos

**Apenas testes de login:**
```bash
npm run test:login
```

**Apenas testes de agendamentos (15 agendamentos):**
```bash
npm run test:appointments
```

**Testes individuais de cada agendamento:**
```bash
npm run test:individual
```

**Todos os testes:**
```bash
npm run test:all
```

### 4. Executar testes em modo interativo
```bash
npm run test:open
```

## 📝 Testes incluídos

### 1. **Testes de Login** (`login.cy.js`)
- ✅ Login com credenciais válidas
- ❌ Login com credenciais inválidas
- 🔗 Navegação para página de registro

### 2. **Testes de Agendamentos** (`appointments.cy.js`)
- ✅ Criar 15 agendamentos diferentes
- ✅ Verificar todos os agendamentos na lista
- ✅ Testar filtros de agendamentos
- ✅ Navegação entre páginas
- ✅ Verificar detalhes dos agendamentos

### 3. **Testes Individuais** (`individual-appointments.cy.js`)
- ✅ 15 testes individuais, um para cada pet:
  1. **Rex** - Golden Retriever (Consulta de Rotina)
  2. **Luna** - Persa (Vacinação)
  3. **Thor** - Husky Siberiano (Exame)
  4. **Mia** - Siamês (Consulta de Rotina)
  5. **Buddy** - Labrador (Vacinação)
  6. **Nina** - Calopsita (Consulta de Rotina)
  7. **Max** - Pastor Alemão (Exame)
  8. **Bella** - Maine Coon (Cirurgia)
  9. **Rocky** - Bulldog Francês (Consulta de Rotina)
  10. **Simba** - Munchkin (Vacinação)
  11. **Daisy** - Poodle (Exame)
  12. **Felix** - Ragdoll (Consulta de Rotina)
  13. **Charlie** - Beagle (Emergência)
  14. **Zoe** - Abissínio (Vacinação)
  15. **Toby** - Border Collie (Consulta de Rotina)

## 🐾 Dados dos Agendamentos

Cada agendamento inclui:
- **Nome do pet** (único)
- **Tipo de pet** (Cachorro, Gato, Ave, Peixe, Réptil, Outro)
- **Raça** (específica para cada pet)
- **Motivo da consulta** (Consulta de Rotina, Vacinação, Exame, Cirurgia, Emergência)
- **Observações** (descrições detalhadas)
- **Data** (cada agendamento em um dia diferente)
- **Horário** (distribuído entre 08:00 e 17:00)

## ⚙️ Configuração

### Arquivo de configuração: `cypress.config.js`
- **URL base:** http://localhost:5173
- **Viewport:** 1280x720
- **Timeouts:** 10 segundos
- **Vídeos:** Desabilitados
- **Screenshots:** Habilitados em caso de falha

### Dados de teste: `cypress/fixtures/appointments.json`
- Credenciais do usuário
- Dados de todos os 15 agendamentos

## 🔧 Comandos personalizados

### `cy.login(email, password)`
Faz login automaticamente com as credenciais fornecidas.

### `cy.createAppointment(appointmentData)`
Cria um agendamento com os dados fornecidos.

### `cy.createAppointmentWithDate(appointmentData, daysFromNow, time)`
Cria um agendamento com data e horário específicos.

### `cy.verifyAppointmentCreated(petName)`
Verifica se o agendamento foi criado na lista.

### `cy.generateFutureDate(daysFromNow)`
Gera uma data futura para agendamentos.

### `cy.generateRandomTime()`
Gera um horário aleatório entre 08:00 e 17:00.

## 📊 Relatórios

Os testes geram:
- **Screenshots** em caso de falha (pasta `cypress/screenshots/`)
- **Logs** detalhados no console
- **Vídeos** (se habilitados)

## 🐛 Solução de problemas

### Erro: "Cannot connect to localhost:5173"
- Verifique se o frontend está rodando em http://localhost:5173
- Verifique se o backend está rodando em http://localhost:3000

### Erro: "Login failed"
- Verifique se o usuário `michelle@pet.com` existe no sistema
- Verifique se a senha está correta: `Padrao01*`

### Erro: "Element not found"
- Verifique se os IDs dos elementos no frontend correspondem aos usados nos testes
- Verifique se a página carregou completamente

## 📁 Estrutura do projeto

```
cypress-automation/
├── cypress/
│   ├── e2e/
│   │   ├── login.cy.js
│   │   ├── appointments.cy.js
│   │   └── individual-appointments.cy.js
│   ├── fixtures/
│   │   └── appointments.json
│   └── support/
│       ├── commands.js
│       └── e2e.js
├── cypress.config.js
├── package.json
└── README.md
```

## 🎯 Objetivos dos testes

1. **Validar funcionalidade de login**
2. **Criar 15 agendamentos diferentes**
3. **Verificar se todos os agendamentos são salvos**
4. **Testar navegação entre páginas**
5. **Validar filtros e listagem**
6. **Garantir que cada pet tenha dados únicos**
7. **Testar diferentes tipos de consultas**
8. **Verificar responsividade e usabilidade**

---

**Desenvolvido para o Sistema de Agendamento Veterinário** 🏥🐾
