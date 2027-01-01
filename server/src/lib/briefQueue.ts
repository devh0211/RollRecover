import { Queue } from 'bullmq';
import { env } from '../config/env.js';
import { createDedicatedRedis } from './redis.js';
import { logger } from './logger.js';

export const BRIEF_QUEUE = 'ai-brief';

let queue: Queue | null = null;

function getQueue(): Queue | null {
  if (!env.REDIS_URL) return null;
  if (!queue) {
    const connection = createDedicatedRedis();
    if (!connection) return null;
    queue = new Queue(BRIEF_QUEUE, { connection: connection as any });
  }
  return queue;
}

/** Returns true when the job was queued; false means the caller should run inline. */
export async function enqueueBrief(jobId: string, orgId: string): Promise<boolean> {
  if (env.AI_INLINE) return false;
  const q = getQueue();
  if (!q) return false;
  try {
    await Promise.race([
      q.add(
        'brief',
        { jobId, orgId },
        { jobId, removeOnComplete: 50, removeOnFail: 50, attempts: 1 }
      ),
      new Promise((_, reject) => setTimeout(() => reject(new Error('queue timeout')), 1500)),
    ]);
    return true;
  } catch (error) {
    logger.warn({ err: (error as Error).message }, 'AI brief queue unavailable; running inline');
    return false;
  }
}

export async function closeBriefQueue(): Promise<void> {
  if (!queue) return;
  try {
    await queue.close();
  } catch {
    /* ignore */
  }
  queue = null;
}