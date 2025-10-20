# Payment Service

Payment management service for WanderLanka platform.

## Features

- Payment processing
- Transaction management
- Billing and invoicing
- Payment history tracking

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
```

3. Start the service:
```bash
npm run dev
```

## Environment Variables

- `PORT`: Service port (default: 3004)
- `HOST`: Service host (default: 0.0.0.0)
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: JWT secret key
- `CORS_ORIGIN`: CORS origin URL

## API Endpoints

- `GET /health` - Health check
- `GET /payments` - Get payments (authenticated)
- `POST /payments` - Create payment (authenticated)
- `GET /payments/:id` - Get payment by ID (authenticated)
- `PUT /payments/:id` - Update payment (authenticated)
- `DELETE /payments/:id` - Delete payment (authenticated)

## Authentication

All endpoints require Bearer token authentication except health check.
