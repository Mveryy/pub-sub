import amqp from "amqplib";

export class RabbitMQ {
	private readonly exchangeName = "study.events";

	constructor(
		private readonly url = process.env.RABBITMQ_URL ??
			"amqp://guest:guest@localhost:5672",
		private channel?: amqp.Channel,
	) {
		console.log(`RabbitMQ URL: ${this.url}`);
	}

	async connect() {
		const connection = await amqp.connect(this.url);
		const channel = await connection.createChannel();

		await channel.assertExchange(this.exchangeName, "fanout", {
			durable: true,
		});

		this.channel = channel;
	}

	async publish(message: unknown) {
		if (!this.channel) {
			throw new Error("RabbitMQ ainda não foi conectado.");
		}

		this.channel.publish(
			this.exchangeName,
			"",
			Buffer.from(
				JSON.stringify({
					message,
					timestamp: new Date().toISOString(),
				}),
			),
			{ persistent: true },
		);
	}

	async publishMany(messages: unknown[]) {
		for (const message of messages) {
			await this.publish(message);
		}
	}

	async subscribe(
		name: string,
		onMessage: (message: string) => Promise<void> | void,
	) {
		if (!this.channel) {
			throw new Error("RabbitMQ ainda não foi conectado.");
		}

		await this.channel.prefetch(1);
		const queueName = `${this.exchangeName}.${name}`;
		await this.channel.assertQueue(queueName, {
			durable: true,
		});
		await this.channel.bindQueue(queueName, this.exchangeName, "");

		await this.channel.consume(
			queueName,
			async (message) => {
				if (!message) {
					return;
				}

				try {
					await onMessage(message.content.toString());
					this.channel?.ack(message);
				} catch (error) {
					console.error(`Erro no consumer ${name}:`, error);
					this.channel?.nack(message, false, true);
				}
			},
			{ noAck: false },
		);

		console.log(`Consumer ${name} listening on ${queueName}`);
	}
}
