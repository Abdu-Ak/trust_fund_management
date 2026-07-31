import nodemailer from "nodemailer";

export function buildResetPasswordHtml(resetUrl: string): string {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Reset Your Password - Nabawi Mosque Trust Fund</title>
      <style>
        body {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background-color: #f8fafc;
          margin: 0;
          padding: 0;
          color: #0f172a;
        }
        .container {
          max-width: 560px;
          margin: 40px auto;
          background-color: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
        }
        .header {
          background-color: #ffffff;
          padding: 32px 24px 20px 24px;
          text-align: center;
          border-bottom: 1px solid #f1f5f9;
        }
        .header h1 {
          color: #15803d;
          font-size: 20px;
          margin: 12px 0 4px 0;
          font-weight: 700;
        }
        .header p {
          color: #64748b;
          font-size: 12px;
          margin: 0;
        }
        .content {
          padding: 32px 24px;
          text-align: center;
        }
        .content h2 {
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
          margin-top: 0;
        }
        .content p {
          font-size: 14px;
          color: #475569;
          line-height: 1.6;
          margin-bottom: 28px;
        }
        .button {
          display: inline-block;
          background-color: #15803d;
          color: #ffffff !important;
          font-weight: 600;
          font-size: 14px;
          padding: 12px 28px;
          border-radius: 8px;
          text-decoration: none;
          transition: background-color 0.2s;
        }
        .button:hover {
          background-color: #166534;
        }
        .footer {
          background-color: #f8fafc;
          padding: 20px 24px;
          text-align: center;
          font-size: 11px;
          color: #94a3b8;
          border-top: 1px solid #f1f5f9;
        }
        .link-alt {
          margin-top: 24px;
          font-size: 11px;
          color: #94a3b8;
          word-break: break-all;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Nabawi Mosque Trust Fund</h1>
          <p>Community Canteen &amp; Financial Management System</p>
        </div>
        <div class="content">
          <h2>Password Reset Request</h2>
          <p>We received a request to reset the password for your admin account. Click the button below to choose a new password.</p>
          
          <div>
            <a href="${resetUrl}" class="button" target="_blank">Reset My Password</a>
          </div>

          <div class="link-alt">
            Or copy and paste this link into your browser:<br>
            <a href="${resetUrl}" style="color: #15803d;">${resetUrl}</a>
          </div>
        </div>
        <div class="footer">
          If you did not request a password reset, you can safely ignore this email.<br>
          © ${new Date().getFullYear()} Nabawi Mosque Trust Fund. All rights reserved.
        </div>
      </div>
    </body>
    </html>
  `;
}

// Mailer transporter using Gmail SMTP credentials
export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  const emailUser = process.env.EMAIL_USER ;
  const emailPass = process.env.EMAIL_PASSWORD;
  const emailService = process.env.EMAIL_SERVICE;

  const transporter = nodemailer.createTransport({
    service: emailService,
    auth: {
      user: emailUser,
      pass: emailPass,
    },
  });

  const info = await transporter.sendMail({
    from: `"Nabawi Mosque Trust Fund" <${emailUser}>`,
    to,
    subject,
    html,
  });

  console.log("Gmail SMTP email sent successfully: %s", info.messageId);
  return { messageId: info.messageId };
}
