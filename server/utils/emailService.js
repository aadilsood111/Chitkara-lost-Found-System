const nodemailer = require('nodemailer');

// Create transporter if credentials provided
const createTransporter = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (user && pass) {
    return nodemailer.createTransport({
      service: process.env.EMAIL_SERVICE || 'gmail',
      auth: { user, pass }
    });
  }
  return null;
};

/**
 * Send Chitkara Branded Welcome Email
 */
const sendWelcomeEmail = async ({ toEmail, userName, rollNumber, department }) => {
  const transporter = createTransporter();
  const subject = 'Welcome to Chitkara University Lost & Found Portal';

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; }
        .header { background: #C4161C; padding: 24px; text-align: center; color: white; }
        .header h1 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: 1px; }
        .header p { margin: 4px 0 0; font-size: 11px; opacity: 0.9; }
        .content { padding: 30px; color: #1e293b; line-height: 1.6; }
        .welcome-card { background: #fef2f2; border-left: 4px solid #C4161C; padding: 16px; border-radius: 6px; margin: 20px 0; }
        .details-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin: 20px 0; font-size: 13px; }
        .footer { background: #0f172a; padding: 20px; text-align: center; color: #94a3b8; font-size: 11px; }
        .cta-btn { display: inline-block; background: #C4161C; color: #ffffff !important; padding: 12px 28px; border-radius: 8px; font-weight: bold; text-decoration: none; margin-top: 15px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>CHITKARA UNIVERSITY</h1>
          <p>LOST & FOUND CAMPUS NETWORK • RAJPURA, PUNJAB</p>
        </div>
        <div class="content">
          <h2>Welcome, ${userName}! 🎓</h2>
          <p>Your student profile has been registered on the <strong>Chitkara Lost & Found System</strong>.</p>
          
          <div class="welcome-card">
            <strong style="color: #C4161C;">Official Student Portal Access Granted</strong>
            <p style="margin: 4px 0 0; font-size: 13px; color: #7f1d1d;">
              You can now report lost belongings, browse found items across campus blocks (Edison, Galileo, Square One, Library), and chat safely with finders.
            </p>
          </div>

          <div class="details-box">
            <div><strong>Student Name:</strong> ${userName}</div>
            <div><strong>Roll Number:</strong> ${rollNumber || 'N/A'}</div>
            <div><strong>Email:</strong> ${toEmail}</div>
            <div><strong>Department:</strong> ${department || 'CUIET'}</div>
          </div>

          <p style="font-size: 13px; color: #475569;">
            <strong>Campus Safety Tip:</strong> When claiming a found item, always provide specific identifying marks (such as wallpaper, stickers, or serial numbers) before scheduling a handover at campus security or reception desks.
          </p>

          <div style="text-align: center;">
            <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}" class="cta-btn">Access Student Portal</a>
          </div>
        </div>
        <div class="footer">
          <p>Chitkara University, Punjab Campus • NH-64, Rajpura, Patiala, Punjab - 140401</p>
          <p>Course: 24CAI0303 Back End Engineering | Automated Student Notification Service</p>
        </div>
      </div>
    </body>
    </html>
  `;

  if (transporter) {
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || '"Chitkara Lost & Found" <noreply@chitkara.edu.in>',
        to: toEmail,
        subject,
        html
      });
      console.log(`✅ Welcome email delivered to: ${toEmail}`);
      return { sent: true };
    } catch (err) {
      console.error(`❌ Failed to send welcome email via SMTP:`, err.message);
      return { sent: false, error: err.message };
    }
  } else {
    console.log(`
======================================================================
📧 [DEV SIMULATOR] WELCOME EMAIL (No SMTP configured in .env)
To: ${toEmail}
Subject: ${subject}
Student: ${userName} (Roll: ${rollNumber})
Portal URL: ${process.env.CLIENT_URL || 'http://localhost:5173'}
======================================================================
    `);
    return { sent: true, simulated: true };
  }
};

/**
 * Send Chitkara Branded OTP Email
 */
const sendOtpEmail = async ({ toEmail, otp, purpose = 'login', userName = 'Student' }) => {
  const transporter = createTransporter();
  const subject = `Your One-Time Password (OTP) for Chitkara Portal: ${otp}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Helvetica Neue', Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; }
        .container { max-width: 540px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; }
        .header { background: #C4161C; padding: 20px; text-align: center; color: white; }
        .header h1 { margin: 0; font-size: 18px; font-weight: 800; letter-spacing: 1px; }
        .header p { margin: 3px 0 0; font-size: 10px; opacity: 0.9; }
        .content { padding: 30px; color: #1e293b; text-align: center; }
        .otp-box { background: #fef2f2; border: 2px dashed #C4161C; border-radius: 10px; padding: 18px; margin: 24px auto; max-width: 280px; }
        .otp-code { font-size: 32px; font-weight: 900; letter-spacing: 8px; color: #C4161C; margin: 0; }
        .expiry { color: #dc2626; font-size: 12px; font-weight: bold; margin-top: 8px; }
        .footer { background: #0f172a; padding: 16px; text-align: center; color: #94a3b8; font-size: 11px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>CHITKARA UNIVERSITY</h1>
          <p>SECURE CAMPUS AUTHENTICATION DESK</p>
        </div>
        <div class="content">
          <h2 style="margin-top: 0; color: #0f172a;">Student Identity Verification</h2>
          <p style="font-size: 13px; color: #64748b;">
            Use the following 6-digit One-Time Password (OTP) to ${purpose === 'login' ? 'sign in to your' : 'verify your'} Chitkara Lost & Found account:
          </p>
          
          <div class="otp-box">
            <p class="otp-code">${otp}</p>
            <div class="expiry">⏱️ Valid for 10 minutes only</div>
          </div>

          <p style="font-size: 12px; color: #94a3b8; margin-top: 20px;">
            If you did not request this OTP, please ignore this email. Never share your OTP with anyone on or off campus.
          </p>
        </div>
        <div class="footer">
          <p>Chitkara University, Punjab Campus • NH-64, Rajpura, Patiala, Punjab - 140401</p>
          <p>Official Authentication Service</p>
        </div>
      </div>
    </body>
    </html>
  `;

  if (transporter) {
    try {
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || '"Chitkara Lost & Found" <noreply@chitkara.edu.in>',
        to: toEmail,
        subject,
        html
      });
      console.log(`✅ OTP email sent to ${toEmail}: ${otp}`);
      return { sent: true };
    } catch (err) {
      console.error(`❌ Failed to send OTP email via SMTP:`, err.message);
      return { sent: false, error: err.message };
    }
  } else {
    console.log(`
======================================================================
🔑 [DEV SIMULATOR] STUDENT OTP EMAIL (No SMTP configured in .env)
To: ${toEmail}
Subject: ${subject}
🔐 6-DIGIT OTP: [ ${otp} ] (Valid for 10 minutes)
Purpose: ${purpose}
======================================================================
    `);
    return { sent: true, simulated: true, otp };
  }
};

module.exports = {
  sendWelcomeEmail,
  sendOtpEmail
};
