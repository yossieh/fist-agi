import "server-only";
import { env, requireEnv } from "@/server/env";

export type Job<T = unknown> = { type: string; payload: T; idempotencyKey: string; attempt?: number };
export interface Queue { enqueue<T>(job: Job<T>, options?: { delaySeconds?: number }): Promise<void> }

class InlineQueue implements Queue {
  async enqueue<T>(job: Job<T>) {
    if (env.NODE_ENV === "production") throw new Error("Inline queue is disabled in production; configure QUEUE_PROVIDER=qstash");
    console.info(JSON.stringify({ event: "queue.inline", jobType: job.type, idempotencyKey: job.idempotencyKey }));
  }
}

class QStashQueue implements Queue {
  async enqueue<T>(job: Job<T>, options?: { delaySeconds?: number }) {
    const config = requireEnv("QSTASH_URL", "QSTASH_TOKEN", "APP_URL");
    const destination = `${config.APP_URL}/api/jobs`;
    const response = await fetch(`${config.QSTASH_URL.replace(/\/$/, "")}/v2/publish/${encodeURIComponent(destination)}`, {
      method: "POST",
      headers: { authorization: `Bearer ${config.QSTASH_TOKEN}`, "content-type": "application/json", "Upstash-Retries": "5", ...(options?.delaySeconds ? { "Upstash-Delay": `${options.delaySeconds}s` } : {}) },
      body: JSON.stringify(job),
    });
    if (!response.ok) throw new Error(`Queue publish failed (${response.status})`);
  }
}

export const queue: Queue = env.QUEUE_PROVIDER === "qstash" ? new QStashQueue() : new InlineQueue();
