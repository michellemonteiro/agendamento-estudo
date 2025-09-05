# 🏥 Plataforma de Agendamento Veterinário

Uma plataforma completa para agendamento de consultas veterinárias, desenvolvida com Node.js, PostgreSQL, Vue.js 3 e Cypress para testes E2E.

## 🚀 Tecnologias Utilizadas

### Backend
- **Node.js** com **Express.js**
- **PostgreSQL** como banco de dados
- **bcrypt** para hash de senhas
- **jsonwebtoken** para autenticação
- **nodemailer** para envio de e-mails
- **Jest** para testes unitários

### Frontend
- **Vue.js 3** com Composition API
- **Pinia** para gerenciamento de estado
- **Vue Router** para roteamento
- **Axios** para requisições HTTP
- **Tailwind CSS** para estilização
- **Vue Calendar** para componente de calendário

### Testes
- **Cypress** para testes E2E
- **Jest** para testes unitários

## 📁 Estrutura do Projeto

```
agendamento-veterinario/
├── backend/                 # API Node.js/Express
│   ├── src/
│   │   ├── controllers/     # Controladores da API
│   │   ├── models/         # Modelos do banco de dados
│   │   ├── routes/         # Rotas da API
│   │   ├── middleware/     # Middlewares (auth, validação)
│   │   ├── services/       # Lógica de negócio
│   │   ├── utils/          # Utilitários
│   │   └── config/         # Configurações
│   ├── tests/              # Testes unitários
│   └── package.json
├── frontend/               # Aplicação Vue.js 3
│   ├── src/
│   │   ├── components/     # Componentes Vue
│   │   ├── views/          # Páginas/Views
│   │   ├── stores/         # Stores Pinia
│   │   ├── router/         # Configuração de rotas
│   │   ├── services/       # Serviços de API
│   │   └── assets/         # Recursos estáticos
│   ├── tests/              # Testes E2E Cypress
│   └── package.json
├── database/               # Scripts de banco de dados
│   ├── migrations/         # Migrações
│   └── seeds/             # Dados iniciais
└── README.md
```

## 🛠️ Instalação e Configuração

### Pré-requisitos
- Node.js 18+ 
- PostgreSQL 14+
- npm ou yarn

### 1. Clone o repositório
```bash
git clone <repository-url>
cd agendamento-veterinario
```

### 2. Configure o banco de dados
```bash
# Crie um banco PostgreSQL
createdb agendamento_veterinario

# Execute as migrações
cd database
npm run migrate
npm run seed
```

### 3. Configure o Backend
```bash
cd backend
npm install
cp .env.example .env
# Edite o arquivo .env com suas configurações
npm run dev
```

### 4. Configure o Frontend
```bash
cd frontend
npm install
cp .env.example .env
# Edite o arquivo .env com suas configurações
npm run dev
```

## 🔧 Configuração de Variáveis de Ambiente

### Backend (.env)
```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://user:password@localhost:5432/agendamento_veterinario
JWT_SECRET=your_jwt_secret_here
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_email_password
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:3000/api
```

## 🚀 Scripts Disponíveis

### Backend
```bash
npm run dev          # Desenvolvimento com nodemon
npm run start        # Produção
npm run test         # Executar testes
npm run test:watch   # Testes em modo watch
```

### Frontend
```bash
npm run dev          # Desenvolvimento
npm run build        # Build para produção
npm run preview      # Preview da build
npm run test:e2e     # Testes E2E com Cypress
```

## 📋 Funcionalidades

### 🔐 Autenticação
- Login com e-mail e senha
- Registro de novos usuários
- Hash seguro de senhas com bcrypt
- Tokens JWT para sessões

### 📅 Agendamentos
- Visualização de horários disponíveis
- Agendamento de consultas
- Cancelamento de agendamentos
- Confirmação por e-mail

### 👤 Painel do Usuário
- Visualização de agendamentos pessoais
- Histórico de consultas
- Perfil do usuário

### 🛠️ Painel Administrativo
- Gerenciamento de todos os agendamentos
- Gestão de usuários
- Configurações do sistema
- Relatórios

## 🧪 Testes

### Testes E2E (Cypress)
```bash
cd frontend
npm run test:e2e
```

Cenários testados:
- ✅ Login e registro de usuários
- ✅ Agendamento de consultas
- ✅ Cancelamento de agendamentos
- ✅ Navegação entre páginas
- ✅ Validações de formulários

### Testes Unitários (Jest)
```bash
cd backend
npm run test
```

## 🔒 Segurança

- Hash seguro de senhas com bcrypt
- Autenticação JWT
- Validação de entrada em todas as rotas
- CORS configurado adequadamente
- Rate limiting implementado

## 📧 E-mails

O sistema envia e-mails automáticos para:
- Confirmação de agendamento
- Lembrete de consulta (24h antes)
- Cancelamento de agendamento

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👥 Autores

- Desenvolvido como projeto de demonstração de habilidades full-stack

## 📞 Suporte

Para dúvidas ou suporte, abra uma issue no repositório.
