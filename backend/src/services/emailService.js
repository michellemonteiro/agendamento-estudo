const nodemailer = require('nodemailer');
const moment = require('moment');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendEmail(to, subject, html) {
    try {
      const mailOptions = {
        from: `"Clínica Veterinária" <${process.env.SMTP_USER}>`,
        to,
        subject,
        html,
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log('✅ E-mail enviado:', info.messageId);
      return info;
    } catch (error) {
      console.error('❌ Erro ao enviar e-mail:', error);
      throw new Error(`Falha ao enviar e-mail: ${error.message}`);
    }
  }

  async sendAppointmentConfirmation(appointment) {
    const { user_name, user_email, pet_name, appointment_date, appointment_time, reason } = appointment;
    
    const formattedDate = moment(appointment_date).format('DD/MM/YYYY');
    const formattedTime = appointment_time;
    
    const subject = '✅ Confirmação de Agendamento - Clínica Veterinária';
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4CAF50; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }
          .appointment-details { background: white; padding: 15px; margin: 15px 0; border-radius: 5px; border-left: 4px solid #4CAF50; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏥 Clínica Veterinária</h1>
            <p>Agendamento Confirmado</p>
          </div>
          
          <div class="content">
            <h2>Olá, ${user_name}!</h2>
            <p>Seu agendamento foi confirmado com sucesso!</p>
            
            <div class="appointment-details">
              <h3>📅 Detalhes do Agendamento:</h3>
              <p><strong>Pet:</strong> ${pet_name}</p>
              <p><strong>Data:</strong> ${formattedDate}</p>
              <p><strong>Horário:</strong> ${formattedTime}</p>
              <p><strong>Motivo:</strong> ${reason}</p>
            </div>
            
            <p><strong>📍 Local:</strong> Rua das Flores, 123 - Centro</p>
            <p><strong>📞 Telefone:</strong> (11) 99999-9999</p>
            
            <p><strong>⚠️ Importante:</strong></p>
            <ul>
              <li>Chegue com 10 minutos de antecedência</li>
              <li>Traga documentos do pet (se houver)</li>
              <li>Em caso de cancelamento, entre em contato com pelo menos 24h de antecedência</li>
            </ul>
            
            <p>Obrigado por escolher nossa clínica!</p>
          </div>
          
          <div class="footer">
            <p>Este é um e-mail automático, não responda a esta mensagem.</p>
            <p>© 2024 Clínica Veterinária. Todos os direitos reservados.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return await this.sendEmail(user_email, subject, html);
  }

  async sendAppointmentReminder(appointment) {
    const { user_name, user_email, pet_name, appointment_date, appointment_time, reason } = appointment;
    
    const formattedDate = moment(appointment_date).format('DD/MM/YYYY');
    const formattedTime = appointment_time;
    
    const subject = '⏰ Lembrete de Consulta - Clínica Veterinária';
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #FF9800; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }
          .appointment-details { background: white; padding: 15px; margin: 15px 0; border-radius: 5px; border-left: 4px solid #FF9800; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏥 Clínica Veterinária</h1>
            <p>Lembrete de Consulta</p>
          </div>
          
          <div class="content">
            <h2>Olá, ${user_name}!</h2>
            <p>Este é um lembrete da sua consulta agendada para <strong>amanhã</strong>!</p>
            
            <div class="appointment-details">
              <h3>📅 Detalhes do Agendamento:</h3>
              <p><strong>Pet:</strong> ${pet_name}</p>
              <p><strong>Data:</strong> ${formattedDate}</p>
              <p><strong>Horário:</strong> ${formattedTime}</p>
              <p><strong>Motivo:</strong> ${reason}</p>
            </div>
            
            <p><strong>📍 Local:</strong> Rua das Flores, 123 - Centro</p>
            <p><strong>📞 Telefone:</strong> (11) 99999-9999</p>
            
            <p><strong>⚠️ Não se esqueça:</strong></p>
            <ul>
              <li>Chegue com 10 minutos de antecedência</li>
              <li>Traga documentos do pet (se houver)</li>
              <li>Se precisar cancelar, entre em contato imediatamente</li>
            </ul>
            
            <p>Até amanhã!</p>
          </div>
          
          <div class="footer">
            <p>Este é um e-mail automático, não responda a esta mensagem.</p>
            <p>© 2024 Clínica Veterinária. Todos os direitos reservados.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return await this.sendEmail(user_email, subject, html);
  }

  async sendAppointmentCancellation(appointment) {
    const { user_name, user_email, pet_name, appointment_date, appointment_time } = appointment;
    
    const formattedDate = moment(appointment_date).format('DD/MM/YYYY');
    const formattedTime = appointment_time;
    
    const subject = '❌ Cancelamento de Agendamento - Clínica Veterinária';
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #f44336; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }
          .appointment-details { background: white; padding: 15px; margin: 15px 0; border-radius: 5px; border-left: 4px solid #f44336; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏥 Clínica Veterinária</h1>
            <p>Agendamento Cancelado</p>
          </div>
          
          <div class="content">
            <h2>Olá, ${user_name}!</h2>
            <p>Seu agendamento foi cancelado conforme solicitado.</p>
            
            <div class="appointment-details">
              <h3>📅 Agendamento Cancelado:</h3>
              <p><strong>Pet:</strong> ${pet_name}</p>
              <p><strong>Data:</strong> ${formattedDate}</p>
              <p><strong>Horário:</strong> ${formattedTime}</p>
            </div>
            
            <p>Para reagendar uma nova consulta, acesse nossa plataforma ou entre em contato conosco.</p>
            
            <p><strong>📞 Telefone:</strong> (11) 99999-9999</p>
            <p><strong>🌐 Website:</strong> www.clinicaveterinaria.com.br</p>
            
            <p>Obrigado por escolher nossa clínica!</p>
          </div>
          
          <div class="footer">
            <p>Este é um e-mail automático, não responda a esta mensagem.</p>
            <p>© 2024 Clínica Veterinária. Todos os direitos reservados.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return await this.sendEmail(user_email, subject, html);
  }

  async sendWelcomeEmail(user) {
    const { name, email } = user;
    
    const subject = '🎉 Bem-vindo à Clínica Veterinária!';
    
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2196F3; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 5px 5px; }
          .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏥 Clínica Veterinária</h1>
            <p>Bem-vindo!</p>
          </div>
          
          <div class="content">
            <h2>Olá, ${name}!</h2>
            <p>Seja bem-vindo à nossa plataforma de agendamento veterinário!</p>
            
            <p>Agora você pode:</p>
            <ul>
              <li>✅ Agendar consultas para seus pets</li>
              <li>📅 Visualizar seus agendamentos</li>
              <li>🔄 Cancelar ou reagendar consultas</li>
              <li>📧 Receber lembretes por e-mail</li>
            </ul>
            
            <p><strong>📍 Local:</strong> Rua das Flores, 123 - Centro</p>
            <p><strong>📞 Telefone:</strong> (11) 99999-9999</p>
            <p><strong>🌐 Website:</strong> www.clinicaveterinaria.com.br</p>
            
            <p>Estamos aqui para cuidar dos seus melhores amigos!</p>
          </div>
          
          <div class="footer">
            <p>Este é um e-mail automático, não responda a esta mensagem.</p>
            <p>© 2024 Clínica Veterinária. Todos os direitos reservados.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    return await this.sendEmail(email, subject, html);
  }
}

module.exports = new EmailService();
