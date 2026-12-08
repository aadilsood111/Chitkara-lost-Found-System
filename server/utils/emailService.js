const nodemailer = require('nodemailer');

const isSmtpConfigured = () => {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return false;
  if (user.includes('your-email') || pass.includes('your-16-char')) return false;
  return true;
};

const createTransporter = () => {
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

const getFromAddress = () => {
  return process.env.SMTP_FROM || `"Chitkara Lost & Found" <${process.env.SMTP_USER}>`;
};

/**
 * Send a welcome email when a student registers.
 */
const sendWelcomeEmail = async ({ to, name, rollNumber }) => {
  if (!isSmtpConfigured()) {
    console.warn(`⚠️ [Email] SMTP not configured in .env. Skipping welcome email to ${to}.`);
    return { sent: false, reason: 'SMTP_NOT_CONFIGURED' };
  }

  const transporter = createTransporter();
  const portalUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      <div style="background-color: #C4161C; color: #ffffff; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 20px;">Chitkara University • Lost &amp; Found Portal</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #fecaca;">Rajpura Campus, Punjab</p>
      </div>
      <div style="padding: 24px; color: #1e293b; line-height: 1.6;">
        <p>Hi <strong>${name}</strong>,</p>
        <p>Welcome to the <strong>Chitkara University Lost &amp; Found Digital Desk</strong>! Your student account has been successfully registered.</p>
        <div style="background-color: #f8fafc; border-left: 4px solid #C4161C; padding: 12px 16px; margin: 16px 0; font-size: 14px;">
          <div><strong>Email:</strong> ${to}</div>
          <div><strong>Roll Number:</strong> ${rollNumber}</div>
        </div>
        <p>You can now sign in using your Chitkara email, password, and email OTP verification to report lost or found items and chat securely with fellow students.</p>
        <p style="margin-top: 20px;">
          <a href="${portalUrl}" style="display: inline-block; background-color: #C4161C; color: #ffffff; text-decoration: none; padding: 10px 18px; border-radius: 6px; font-weight: bold; font-size: 14px;">Open Lost &amp; Found Portal</a>
        </p>
      </div>
      <div style="background-color: #f1f5f9; padding: 12px 24px; font-size: 11px; color: #64748b; text-align: center;">
        Chitkara University, Punjab Campus • NH-64, Rajpura, Punjab - 140401
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: getFromAddress(),
    to,
    subject: 'Welcome to Chitkara University Lost & Found Portal',
    text: `Hi ${name},\n\nWelcome to the Chitkara University Lost & Found Portal! Your account (${rollNumber}) has been registered.\n\nVisit: ${portalUrl}`,
    html
  });

  return { sent: true };
};

/**
 * Send a 6-digit login OTP email.
 */
const sendLoginOtpEmail = async ({ to, name, otp }) => {
  if (!isSmtpConfigured()) {
    console.warn(`⚠️ [Email] SMTP not configured in .env. [DEV OTP] Login OTP for ${to}: ${otp}`);
    return { sent: false, reason: 'SMTP_NOT_CONFIGURED' };
  }

  const transporter = createTransporter();

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      <div style="background-color: #C4161C; color: #ffffff; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 20px;">Chitkara University • Login Verification</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #fecaca;">One-Time Password (OTP)</p>
      </div>
      <div style="padding: 24px; color: #1e293b; line-height: 1.6;">
        <p>Hi <strong>${name}</strong>,</p>
        <p>Use the following One-Time Password (OTP) to complete your sign-in to the Chitkara Lost &amp; Found Portal:</p>
        <div style="text-align: center; margin: 24px 0;">
          <span style="display: inline-block; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #C4161C; background-color: #fef2f2; border: 1px dashed #C4161C; padding: 12px 24px; border-radius: 8px;">${otp}</span>
        </div>
        <p style="font-size: 13px; color: #475569;">This OTP is valid for <strong>5 minutes</strong>. If you did not attempt to sign in, please ignore this email.</p>
      </div>
      <div style="background-color: #f1f5f9; padding: 12px 24px; font-size: 11px; color: #64748b; text-align: center;">
        Chitkara University, Punjab Campus • NH-64, Rajpura, Punjab - 140401
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: getFromAddress(),
    to,
    subject: `${otp} is your Chitkara Lost & Found Login OTP`,
    text: `Hi ${name},\n\nYour Chitkara Lost & Found login OTP is: ${otp}\n\nThis code is valid for 5 minutes.`,
    html
  });

  return { sent: true };
};

module.exports = {
  isSmtpConfigured,
  sendWelcomeEmail,
  sendLoginOtpEmail
};
