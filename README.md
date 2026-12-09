# Electro E-Commerce Hub — Backend API

Modular Express 5 + MongoDB (Mongoose 8) + TypeScript + Zod 4 authentication and user management backend for **Electro E-Commerce Hub**.

## Roles
- `user` — Customer role (assigned automatically on registration and Google login)
- `admin` — Administrator role (auto-seeded on startup via `SUPER_ADMIN_*` in `.env`)

## Auth & User API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register customer (`name`/`fullName`, `email`, `password`) + issue JWT & refresh cookie |
| `POST` | `/auth/login` | Public | Email & password login + issue JWT & refresh cookie |
| `POST` | `/auth/google` | Public | Verify Google `idToken` (`GOOGLE_CLIENT_ID`), find/create user + issue JWT & refresh cookie |
| `POST` | `/auth/refresh-token` | Cookie / Body | Issue new `accessToken` from `refreshToken` |
| `POST` | `/auth/logout` | Public | Clear `refreshToken` cookie |
| `POST` | `/auth/change-password` | `user`, `admin` | Update password using `oldPassword` + `newPassword` |
| `POST` | `/auth/forgot-password` | Public | Send 6-digit password reset OTP via SMTP |
| `POST` | `/auth/resend-otp` | Public | Resend 6-digit OTP (60s cooldown) |
| `POST` | `/auth/verify-otp` | Public | Verify 6-digit OTP (`email`, `otp`) |
| `POST` | `/auth/reset-password` | Public | Reset password (`email`, `otp`, `newPassword`) |
| `GET` | `/users/me` | `user`, `admin` | Get current authenticated profile |
| `PATCH` | `/users/me` | `user`, `admin` | Update own `name`, `phone`, `avatar` |
| `GET` | `/users` | `admin` | List users with search, filter, sort, pagination |
| `GET` | `/users/:id` | `admin` | Get single user by ID |
| `PATCH` | `/users/:id/status` | `admin` | Block or activate user (`active` \| `blocked`) |
| `PATCH` | `/users/:id/role` | `admin` | Update user role (`user` \| `admin`) |

## Scripts
```bash
npm run dev      # Start dev server with ts-node-dev
npm run build    # Compile TypeScript to dist/
npm run lint     # Run ESLint on src/
```
