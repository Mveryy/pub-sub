import express from "express";
import { RabbitMQ } from "./rabbitmq.js";

const app = express();
const rabbitMQ = new RabbitMQ();

app.use(express.json());

app.get("/health", (_request, response) => {
	response.json({ status: "ok", role: "publisher" });
});

app.post("/publish", async (request, response) => {
	const { message } = request.body ?? {};

	if (!message) {
		response.status(400).json({ error: "Envie um body com { message }." });
		return;
	}

	await rabbitMQ.publish(message);
	response.status(202).json({ published: true, message });
});

app.post("/burst", async (request, response) => {
	const amount = Number(request.body?.amount ?? 5);
	const safeAmount =
		Number.isFinite(amount) && amount > 0 ? Math.min(amount, 50) : 5;
	const messages = Array.from({ length: safeAmount }, (_value, index) => ({
		id: index + 1,
		text: `evento-${index + 1}`,
	}));

	await rabbitMQ.publishMany(messages);
	response.status(202).json({ published: safeAmount, messages });
});

export async function startPublisher() {
	await rabbitMQ.connect();

	app.listen(3000, () => {
		console.log("Publisher running on port 3000");
	});
}

await startPublisher();
