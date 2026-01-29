import nodemailer from 'nodemailer';

interface EmailOptions {
    to: string;
    subject: string;
    html: string;
}

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

export async function sendEmail({ to, subject, html }: EmailOptions): Promise<boolean> {
    try {
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
            console.warn('Email credentials not configured, skipping email send');
            return false;
        }

        await transporter.sendMail({
            from: process.env.EMAIL_FROM || process.env.SMTP_USER,
            to,
            subject,
            html,
        });

        console.log(`Email sent to ${to}: ${subject}`);
        return true;
    } catch (error) {
        console.error('Failed to send email:', error);
        return false;
    }
}

export async function sendCapsuleUnlockedEmail(
    email: string,
    capsuleTitle: string,
    capsuleId: string
): Promise<boolean> {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const capsuleUrl = `${baseUrl}/capsules/${capsuleId}`;

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0f0f23; margin: 0; padding: 40px 20px;">
      <div style="max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #1a1a3e 0%, #2d2d5a 100%); border-radius: 20px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.5);">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">
            🎉 Time Capsule Unlocked!
          </h1>
        </div>
        <div style="padding: 40px;">
          <p style="color: #e0e0ff; font-size: 18px; line-height: 1.6; margin-bottom: 20px;">
            Great news! Your time capsule <strong style="color: #a78bfa;">"${capsuleTitle}"</strong> has been unlocked!
          </p>
          <p style="color: #b8b8d0; font-size: 16px; line-height: 1.6; margin-bottom: 30px;">
            The moment you've been waiting for has arrived. Your memories are now ready to be revealed. Click the button below to view your unlocked capsule.
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${capsuleUrl}" style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; padding: 16px 40px; border-radius: 30px; font-weight: 600; font-size: 16px; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
              View Your Memories ✨
            </a>
          </div>
          <p style="color: #8888aa; font-size: 14px; text-align: center; margin-top: 30px;">
            Thank you for using Digital Time Capsule
          </p>
        </div>
      </div>
    </body>
    </html>
  `;

    return sendEmail({
        to: email,
        subject: `🎉 Your Time Capsule "${capsuleTitle}" is now unlocked!`,
        html,
    });
}
