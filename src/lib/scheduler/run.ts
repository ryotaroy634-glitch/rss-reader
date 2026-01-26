import { initializeAndStart } from './cron';

async function main() {
  console.log('Starting RSS Reader Scheduler...');

  try {
    await initializeAndStart();
    console.log('Scheduler is running. Press Ctrl+C to stop.');
  } catch (error) {
    console.error('Failed to start scheduler:', error);
    process.exit(1);
  }
}

process.on('SIGINT', () => {
  console.log('\nShutting down scheduler...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nShutting down scheduler...');
  process.exit(0);
});

main();
