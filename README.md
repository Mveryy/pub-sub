# RabbitMQ Pub/Sub Study Project

A small Node.js + TypeScript study project that demonstrates a pub/sub pattern with RabbitMQ using a fanout exchange.

## What this project does

- Runs a publisher HTTP service with Express.
- Publishes messages to a RabbitMQ fanout exchange (`study.events`).
- Runs multiple independent consumers (`consumer-a`, `consumer-b`) that each receive all published events.
- Supports burst publishing for quick load tests.

## Tech stack

- Node.js
- TypeScript (executed with `tsx`)
- Express
- RabbitMQ (`amqplib`)
- Docker Compose (for local RabbitMQ)

## Prerequisites

- Node.js 20+ (or a recent LTS)
- npm
- Docker + Docker Compose

## Project structure

- `publisher.ts`: HTTP API that publishes messages.
- `consumer.ts`: shared consumer bootstrap logic.
- `consumer-a.ts`: starts consumer A.
- `consumer-b.ts`: starts consumer B.
- `burst.ts`: publishes many events from CLI.
- `rabbitmq.ts`: RabbitMQ connection and pub/sub abstraction.
- `docker-compose.yml`: local RabbitMQ with management UI.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create/confirm environment file (`.env`):

```env
RABBITMQ_URL=amqp://admin:admin@localhost:5672
```

3. Start RabbitMQ:

```bash
docker compose up -d
```

## Run

Open separate terminals for each process.

1. Start the publisher API:

```bash
npm run dev:publisher
```

2. Start consumers:

```bash
npm run dev:consumer-a
npm run dev:consumer-b
```

3. Optional: publish a burst from CLI:

```bash
npm run dev:burst
```

## HTTP API

Publisher runs on `http://localhost:3000`.

### Health check

```http
GET /health
```

Example response:

```json
{ "status": "ok", "role": "publisher" }
```

### Publish a single message

```http
POST /publish
Content-Type: application/json

{ "message": "hello" }
```

Success response (`202`):

```json
{ "published": true, "message": "hello" }
```

### Publish a burst

```http
POST /burst
Content-Type: application/json

{ "amount": 10 }
```

- `amount` defaults to `5`.
- API caps it at `50`.

Success response (`202`) includes all generated messages.

## RabbitMQ management UI

With the provided Compose setup:

- URL: `http://localhost:15672`
- Username: `admin`
- Password: `admin`

## Troubleshooting

### PRECONDITION_FAILED - inequivalent arg 'durable' for exchange

This happens when the exchange already exists with different settings.

Options:

1. Delete the existing exchange from RabbitMQ UI and restart services.
2. Reset local RabbitMQ data:

```bash
docker compose down -v
docker compose up -d
```

### Connection refused

- Ensure RabbitMQ is running: `docker compose ps`
- Verify `RABBITMQ_URL` in `.env`
- Confirm port `5672` is available

## Useful commands

```bash
npm run dev
npm run dev:publisher
npm run dev:consumer-a
npm run dev:consumer-b
npm run dev:burst
docker compose up -d
docker compose down
```

## Notes

- Exchange type is `fanout`, so all bound queues receive every message.
- Each consumer has its own durable queue (`study.events.consumer-a`, `study.events.consumer-b`).
