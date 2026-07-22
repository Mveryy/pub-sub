import { RabbitMQ } from "./rabbitmq.js";

const amount = Number(process.env.BURST_AMOUNT ?? 10);
const safeAmount =
	Number.isFinite(amount) && amount > 0 ? Math.min(amount, 100) : 10;

const rabbitMQ = new RabbitMQ();

await rabbitMQ.connect();

const messages = Array.from({ length: safeAmount }, (_value, index) => ({
	id: index + 1,
	text: `evento-${index + 1}`,
}));

await rabbitMQ.publishMany(messages);

console.log(`Publicado em rajada: ${safeAmount} eventos`);
