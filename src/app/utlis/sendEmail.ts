import httpStatus from 'http-status';
import nodemailer from 'nodemailer';
import config from '../config';
import AppError from '../errors/AppError';

type TSendMailOptions = {
  to: string;
  subject: string;
  html: string;
  text?: string;
};

export const sendEmail = async ({
  to,
  subject,
  html,
  text,
}: TSendMailOptions) => {
  if (!config.email.user || !config.email.pass) {
    throw new AppError(
      httpStatus.INTERNAL_SERVER_ERROR,
      'SMTP email credentials are not configured on the server.',
    );
  }

  const transporter = nodemailer.createTransport({
    host: config.email.host,
    port: config.email.port,
    secure: config.email.port === 465,
    auth: {
      user: config.email.user,
      pass: config.email.pass,
    },
  });

  try {
    await transporter.sendMail({
      from: config.email.from,
      to,
      subject,
      text,
      html,
    });
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === 'EAUTH') {
      throw new AppError(
        httpStatus.BAD_GATEWAY,
        'SMTP authentication failed: Gmail rejected EMAIL_USER or EMAIL_PASS. Please configure a valid Gmail App Password in .env.',
      );
    }
    throw new AppError(
      httpStatus.BAD_GATEWAY,
      'Failed to send verification email via SMTP server.',
    );
  }
};

export const sendOtpEmail = async (
  to: string,
  name: string,
  otp: string,
  expiresInMinutes: number,
) => {
  const subject = `${otp} is your password reset verification code`;
  const text = `Hello ${name},\n\nYour 6-digit password reset verification code is: ${otp}\n\nThis code will expire in ${expiresInMinutes} minutes. If you did not request a password reset, you can safely ignore this email.`;

  const html = `
    <div style="font-family: Arial, Helvetica, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #e5e5e5; border-radius: 6px; overflow: hidden; background-color: #ffffff;">
      <div style="background-color: #000000; padding: 20px 28px;">
        <h2 style="margin: 0; color: #ffffff; font-size: 20px; letter-spacing: 0.5px;">
          electro<span style="color: #F03333;">.</span>
        </h2>
      </div>
      <div style="padding: 28px; color: #333333;">
        <h3 style="margin: 0 0 12px; font-size: 18px; color: #000000;">Password Reset Verification</h3>
        <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.6; color: #555555;">
          Hello <strong>${name}</strong>, use the 6-digit verification code below to reset your account password:
        </p>
        <div style="margin: 22px 0; padding: 16px; text-align: center; background-color: #f8f8f8; border: 1px dashed #F03333; border-radius: 4px;">
          <span style="font-size: 28px; font-weight: 700; letter-spacing: 8px; color: #000000;">${otp}</span>
        </div>
        <p style="margin: 0 0 10px; font-size: 13px; color: #666666;">
          This code expires in <strong>${expiresInMinutes} minutes</strong>.
        </p>
        <p style="margin: 0; font-size: 12.5px; color: #888888;">
          If you did not request a password reset, please ignore this email—your account remains secure.
        </p>
      </div>
    </div>
  `;

  await sendEmail({ to, subject, text, html });
};
