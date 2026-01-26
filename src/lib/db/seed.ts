import { PrismaClient } from '@prisma/client';
import { ALL_SOURCES } from '../feeds/sources';
import { Category, SourceType } from '../../types';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  for (const sourceConfig of ALL_SOURCES) {
    const existing = await prisma.source.findUnique({
      where: { url: sourceConfig.url },
    });

    if (!existing) {
      await prisma.source.create({
        data: {
          name: sourceConfig.name,
          url: sourceConfig.url,
          feedUrl: sourceConfig.feedUrl,
          category: sourceConfig.category as Category,
          type: sourceConfig.type as SourceType,
          useScraping: sourceConfig.useScraping ?? false,
        },
      });
      console.log(`Created source: ${sourceConfig.name}`);
    } else {
      console.log(`Source already exists: ${sourceConfig.name}`);
    }
  }

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
