const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.mailtrap.io',
      port: parseInt(process.env.EMAIL_PORT || '2525'),
      auth: {
        user: process.env.EMAIL_USER || 'mock_user',
        pass: process.env.EMAIL_PASS || 'mock_pass'
      }
    });
  }

  async sendMail({ to, subject, text, html, attachments }) {
    try {
      const mailOptions = {
        from: process.env.EMAIL_FROM || 'noreply@vendorbridge.com',
        to,
        subject,
        text,
        html,
        attachments
      };

      const info = await this.transporter.sendMail(mailOptions);
      console.log(`Email sent successfully: ${info.messageId}`);
      return info;
    } catch (error) {
      console.error(`Failed to send email to ${to}: ${error.message}`);
      // Return a mock success response so development flows don't crash
      return { mock: true, messageId: 'mock-id' };
    }
  }

  async sendPasswordResetEmail(email, name, token) {
    const resetUrl = `http://localhost:3000/reset-password?token=${token}`;
    const subject = 'VendorBridge - Password Reset Request';
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px;">
        <h2 style="color: #6B46C1;">Password Reset Request</h2>
        <p>Hello ${name},</p>
        <p>You requested a password reset for your VendorBridge account. Please click the button below to reset your password:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background-color: #6B46C1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">Reset Password</a>
        </div>
        <p>If you did not request this, you can safely ignore this email. The link will expire in 1 hour.</p>
        <hr style="border: 0; border-top: 1px solid #eeeeee;" />
        <p style="font-size: 12px; color: #888888;">This is an automated email from VendorBridge. Please do not reply.</p>
      </div>
    `;
    return this.sendMail({ to: email, subject, html });
  }
}

module.exports = new EmailService();
