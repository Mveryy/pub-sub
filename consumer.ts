import { RabbitMQ } from "./rabbitmq.js";

export async function startConsumer(name: string) {
	const rabbitMQ = new RabbitMQ();

	await rabbitMQ.connect();
	await rabbitMQ.subscribe(name, (message) => {
		console.log(`[${name}] processada ${message}`);

		console.log(`Consumer ${name} running`);
	});
}
