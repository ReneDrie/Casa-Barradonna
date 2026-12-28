// Exports the published content of the Sanity dataset (documents and assets)
// to a .tar.gz file that `sanity dataset import` can read.
//
// Used by .github/workflows/sanity-backup.yml. It calls Sanity's export library
// directly instead of `sanity dataset export`, because the CLI first lists the
// project's datasets, which a token with the Viewer role is not allowed to do.
//
// Usage: SANITY_AUTH_TOKEN=... node scripts/backup-sanity.mjs OUTPUT.tar.gz
import { createClient } from '@sanity/client';
import { exportDataset } from '@sanity/export';

const projectId = 'b5rbq1la';
const dataset = 'production';

const outputPath = process.argv[2];
const token = process.env.SANITY_AUTH_TOKEN;

if (!outputPath) {
  console.error('Usage: node scripts/backup-sanity.mjs OUTPUT.tar.gz');
  process.exit(1);
}
if (!token) {
  console.error('SANITY_AUTH_TOKEN is not set');
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  token,
  apiVersion: '2025-02-19',
  useCdn: false,
});

const result = await exportDataset({
  client,
  dataset,
  outputPath,
  drafts: false,
  assets: true,
  compress: true,
});

console.log(`Exported ${result.documentCount} documents and ${result.assetCount} assets from ${dataset}`);
