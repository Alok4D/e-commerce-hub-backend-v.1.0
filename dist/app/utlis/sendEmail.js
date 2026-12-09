"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendOtpEmail = exports.sendEmail = void 0;
const http_status_1 = __importDefault(require("http-status"));
const nodemailer_1 = __importDefault(require("nodemailer"));
const config_1 = __importDefault(require("../config"));
const AppError_1 = __importDefault(require("../errors/AppError"));
const sendEmail = (_a) => __awaiter(void 0, [_a], void 0, function* ({ to, subject, html, text, }) {
    if (!config_1.default.email.user || !config_1.default.email.pass) {
        throw new AppError_1.default(http_status_1.default.INTERNAL_SERVER_ERROR, 'SMTP email credentials are not configured on the server.');
    }
    const transporter = nodemailer_1.default.createTransport({
        host: config_1.default.email.host,
        port: config_1.default.email.port,
        secure: config_1.default.email.port === 465,
        auth: {
            user: config_1.default.email.user,
            pass: config_1.default.email.pass,
        },
    });
    try {
        yield transporter.sendMail({
            from: config_1.default.email.from,
            to,
            subject,
            text,
            html,
        });
    }
    catch (err) {
        const code = err === null || err === void 0 ? void 0 : err.code;
        if (code === 'EAUTH') {
            throw new AppError_1.default(http_status_1.default.BAD_GATEWAY, 'SMTP authentication failed: Gmail rejected EMAIL_USER or EMAIL_PASS. Please configure a valid Gmail App Password in .env.');
        }
        throw new AppError_1.default(http_status_1.default.BAD_GATEWAY, 'Failed to send verification email via SMTP server.');
    }
});
exports.sendEmail = sendEmail;
const sendOtpEmail = (to, name, otp, expiresInMinutes) => __awaiter(void 0, void 0, void 0, function* () {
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
    yield (0, exports.sendEmail)({ to, subject, text, html });
});
exports.sendOtpEmail = sendOtpEmail;
