const express = require('express');
const cors = require('cors');
const { Resend } = require('resend');
require('dotenv').config({ path: '../.env' });

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize Resend
const resend = new Resend(process.env.REACT_APP_RESEND_API_KEY);

// Middleware
app.use(cors());
app.use(express.json());

// Email templates
const emailTemplates = {
  welcome: (userName, userEmail) => ({
    from: 'Devotional App <noreply@devotionalapp.com>',
    to: [userEmail],
    subject: 'Welcome to Devotional App! 🙏',
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Devotional App</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
          .container { max-width: 600px; margin: 0 auto; background-color: white; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; text-align: center; }
          .header h1 { color: white; margin: 0; font-size: 28px; font-weight: 600; }
          .content { padding: 40px 30px; }
          .welcome-message { font-size: 18px; color: #374151; line-height: 1.6; margin-bottom: 30px; }
          .features { background-color: #f9fafb; padding: 30px; border-radius: 12px; margin: 30px 0; }
          .feature { display: flex; align-items: center; margin-bottom: 20px; }
          .feature-icon { width: 24px; height: 24px; margin-right: 15px; }
          .feature-text { color: #4b5563; font-size: 16px; }
          .cta-button { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; }
          .footer { background-color: #f3f4f6; padding: 30px; text-align: center; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to Devotional App</h1>
          </div>
          <div class="content">
            <p class="welcome-message">
              Hello ${userName},<br><br>
              Welcome to Devotional App! We're thrilled to have you join our community of believers seeking to grow closer to God through daily devotions and spiritual practices.
            </p>
            
            <div class="features">
              <h3 style="color: #374151; margin-top: 0;">What you can do with Devotional App:</h3>
              <div class="feature">
                <span class="feature-icon">📖</span>
                <span class="feature-text">Read daily devotionals with inspiring messages</span>
              </div>
              <div class="feature">
                <span class="feature-icon">🙏</span>
                <span class="feature-text">Keep a personal prayer journal</span>
              </div>
              <div class="feature">
                <span class="feature-icon">🔍</span>
                <span class="feature-text">Search and bookmark Bible verses</span>
              </div>
              <div class="feature">
                <span class="feature-icon">🧘</span>
                <span class="feature-text">Use our meditation timer for quiet reflection</span>
              </div>
            </div>
            
            <p style="color: #4b5563; font-size: 16px; line-height: 1.6;">
              Your spiritual journey is unique, and we're here to support you every step of the way. Start exploring today and discover how Devotional App can enrich your daily walk with God.
            </p>
            
            <center>
              <a href="#" class="cta-button">Start Your Journey</a>
            </center>
          </div>
          <div class="footer">
            <p>Blessings,<br>The Devotional App Team</p>
            <p>This email was sent to ${userEmail}. If you didn't create an account, please ignore this email.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  login: (userName, userEmail, loginTime, location) => ({
    from: 'Devotional App <noreply@devotionalapp.com>',
    to: [userEmail],
    subject: 'Login Notification - Devotional App',
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Login Notification</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
          .container { max-width: 600px; margin: 0 auto; background-color: white; }
          .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px 20px; text-align: center; }
          .header h1 { color: white; margin: 0; font-size: 24px; font-weight: 600; }
          .content { padding: 30px; }
          .login-info { background-color: #f0fdf4; border-left: 4px solid #10b981; padding: 20px; margin: 20px 0; border-radius: 4px; }
          .info-row { display: flex; justify-content: space-between; margin-bottom: 10px; }
          .info-label { font-weight: 600; color: #374151; }
          .info-value { color: #6b7280; }
          .security-note { background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 4px; }
          .footer { background-color: #f3f4f6; padding: 20px; text-align: center; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Successful Login</h1>
          </div>
          <div class="content">
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">
              Hello ${userName},<br><br>
              We wanted to let you know that your Devotional App account was accessed successfully.
            </p>
            
            <div class="login-info">
              <h3 style="color: #374151; margin-top: 0;">Login Details:</h3>
              <div class="info-row">
                <span class="info-label">Time:</span>
                <span class="info-value">${loginTime}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Location:</span>
                <span class="info-value">${location || 'Unknown'}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Email:</span>
                <span class="info-value">${userEmail}</span>
              </div>
            </div>
            
            <div class="security-note">
              <p style="margin: 0; color: #92400e; font-size: 14px;">
                <strong>Security Notice:</strong> If this wasn't you, please secure your account immediately by changing your password and contacting our support team.
              </p>
            </div>
          </div>
          <div class="footer">
            <p>Stay blessed,<br>The Devotional App Team</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  logout: (userName, userEmail, logoutTime) => ({
    from: 'Devotional App <noreply@devotionalapp.com>',
    to: [userEmail],
    subject: 'Logout Notification - Devotional App',
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Logout Notification</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
          .container { max-width: 600px; margin: 0 auto; background-color: white; }
          .header { background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 30px 20px; text-align: center; }
          .header h1 { color: white; margin: 0; font-size: 24px; font-weight: 600; }
          .content { padding: 30px; text-align: center; }
          .logout-info { background-color: #f8fafc; border-radius: 12px; padding: 30px; margin: 20px 0; }
          .footer { background-color: #f3f4f6; padding: 20px; text-align: center; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>👋 Until Next Time</h1>
          </div>
          <div class="content">
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">
              Hello ${userName},<br><br>
              You have successfully logged out of your Devotional App account at ${logoutTime}.
            </p>
            
            <div class="logout-info">
              <h3 style="color: #374151; margin-top: 0;">Thank you for spending time with us today!</h3>
              <p style="color: #6b7280; font-size: 16px; line-height: 1.6;">
                We hope your time in prayer and reflection was meaningful. Remember, God's love and grace are with you always.
              </p>
              <p style="color: #4b5563; font-style: italic; margin-top: 20px;">
                "Be still and know that I am God." - Psalm 46:10
              </p>
            </div>
            
            <p style="color: #6b7280; font-size: 14px;">
              We look forward to welcoming you back for your next devotional time.
            </p>
          </div>
          <div class="footer">
            <p>God bless,<br>The Devotional App Team</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  passwordReset: (userName, userEmail, resetLink) => ({
    from: 'Devotional App <noreply@devotionalapp.com>',
    to: [userEmail],
    subject: 'Password Reset Request - Devotional App',
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f8fafc; }
          .container { max-width: 600px; margin: 0 auto; background-color: white; }
          .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); padding: 30px 20px; text-align: center; }
          .header h1 { color: white; margin: 0; font-size: 24px; font-weight: 600; }
          .content { padding: 30px; }
          .reset-button { display: inline-block; background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; }
          .security-info { background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 20px; margin: 20px 0; border-radius: 4px; }
          .footer { background-color: #f3f4f6; padding: 20px; text-align: center; color: #6b7280; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Password Reset Request</h1>
          </div>
          <div class="content">
            <p style="color: #374151; font-size: 16px; line-height: 1.6;">
              Hello ${userName},<br><br>
              We received a request to reset the password for your Devotional App account. If you made this request, click the button below to reset your password.
            </p>
            
            <center>
              <a href="${resetLink}" class="reset-button">Reset My Password</a>
            </center>
            
            <div class="security-info">
              <h3 style="color: #374151; margin-top: 0;">Security Information:</h3>
              <ul style="color: #6b7280; font-size: 14px; line-height: 1.6;">
                <li>This link will expire in 1 hour for your security</li>
                <li>If you didn't request this reset, please ignore this email</li>
                <li>Your password will remain unchanged unless you click the link above</li>
                <li>For security, never share this email with anyone</li>
              </ul>
            </div>
            
            <p style="color: #6b7280; font-size: 14px; line-height: 1.6;">
              If the button doesn't work, copy and paste this link into your browser:<br>
              <a href="${resetLink}" style="color: #3b82f6; word-break: break-all;">${resetLink}</a>
            </p>
          </div>
          <div class="footer">
            <p>Stay secure,<br>The Devotional App Team</p>
            <p>If you need help, contact our support team.</p>
          </div>
        </div>
      </body>
      </html>
    `
  })
};

// Email endpoints
app.post('/api/send-welcome-email', async (req, res) => {
  try {
    const { userName, userEmail } = req.body;
    
    if (!userName || !userEmail) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    const emailData = emailTemplates.welcome(userName, userEmail);
    const response = await resend.emails.send(emailData);
    
    console.log('Welcome email sent successfully:', response);
    res.json({ success: true, data: response });
  } catch (error) {
    console.error('Error sending welcome email:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/send-login-notification', async (req, res) => {
  try {
    const { userName, userEmail, loginTime, location } = req.body;
    
    if (!userName || !userEmail) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    const emailData = emailTemplates.login(userName, userEmail, loginTime, location);
    const response = await resend.emails.send(emailData);
    
    console.log('Login notification sent successfully:', response);
    res.json({ success: true, data: response });
  } catch (error) {
    console.error('Error sending login notification:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/send-logout-notification', async (req, res) => {
  try {
    const { userName, userEmail, logoutTime } = req.body;
    
    if (!userName || !userEmail) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    const emailData = emailTemplates.logout(userName, userEmail, logoutTime);
    const response = await resend.emails.send(emailData);
    
    console.log('Logout notification sent successfully:', response);
    res.json({ success: true, data: response });
  } catch (error) {
    console.error('Error sending logout notification:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/send-password-reset', async (req, res) => {
  try {
    const { userName, userEmail, resetLink } = req.body;
    
    if (!userName || !userEmail || !resetLink) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    const emailData = emailTemplates.passwordReset(userName, userEmail, resetLink);
    const response = await resend.emails.send(emailData);
    
    console.log('Password reset email sent successfully:', response);
    res.json({ success: true, data: response });
  } catch (error) {
    console.error('Error sending password reset email:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Email service is running' });
});

app.listen(PORT, () => {
  console.log(`Email service running on port ${PORT}`);
});
