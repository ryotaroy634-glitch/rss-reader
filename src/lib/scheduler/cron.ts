import cron from 'node-cron';
import { fetchAllSources, initializeSources } from '@/lib/feeds/fetcher';
import { isWithinActiveHours, getPacificTimeString } from './timezone';

let isRunning = false;
let scheduledTask: cron.ScheduledTask | null = null;

export async function runFeedUpdate(): Promise<void> {
  if (isRunning) {
    console.log('Feed update already in progress, skipping...');
    return;
  }

  if (!isWithinActiveHours()) {
    console.log(`Outside active hours (PT ${getPacificTimeString()}), skipping update`);
    return;
  }

  isRunning = true;
  console.log(`Starting feed update at PT ${getPacificTimeString()}`);

  try {
    const result = await fetchAllSources();
    console.log(`Feed update complete: ${result.success}/${result.total} sources, ${result.newArticles} new articles`);
  } catch (error) {
    console.error('Feed update failed:', error);
  } finally {
    isRunning = false;
  }
}

export function startScheduler(): void {
  if (scheduledTask) {
    console.log('Scheduler already running');
    return;
  }

  scheduledTask = cron.schedule('*/30 * * * *', async () => {
    await runFeedUpdate();
  });

  console.log('Scheduler started: running every 30 minutes during PT 5:00-22:00');
}

export function stopScheduler(): void {
  if (scheduledTask) {
    scheduledTask.stop();
    scheduledTask = null;
    console.log('Scheduler stopped');
  }
}

export function isSchedulerRunning(): boolean {
  return scheduledTask !== null;
}

export async function initializeAndStart(): Promise<void> {
  await initializeSources();
  startScheduler();

  if (isWithinActiveHours()) {
    console.log('Running initial feed update...');
    await runFeedUpdate();
  }
}
