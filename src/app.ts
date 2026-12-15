import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Application, Request, Response } from 'express';
import config from './app/config';
import globalErrorHandler from './app/middlwares/globalErrorHandler';
import notFound from './app/middlwares/notFound';
import { PaymentControllers } from './app/modules/Payment/payment.controller';
import router from './app/routes';

const app: Application = express();

const envOrigins = (config.client_url || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set([
    ...envOrigins,
    'https://e-commerce-hub-frontend-v10.vercel.app',
    'http://localhost:3000',
    'http://127.0.0.1:3000',
  ]),
);

// Stripe webhook needs raw request body for signature verification before express.json()
app.post(
  '/api/v1/payment/stripe/webhook',
  express.raw({ type: 'application/json' }),
  PaymentControllers.stripeWebhook,
);

// Parsers
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        /^https:\/\/e-commerce-hub-frontend.*\.vercel\.app$/i.test(origin)
      ) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  }),
);

// Application routes
app.use('/api/v1', router);

// Health check
app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Electro E-Commerce Hub API is running!',
    version: '1.0.0',
  });
});

// Global error handler
app.use(globalErrorHandler);

// 404 Not Found
app.use(notFound);

export default app;
