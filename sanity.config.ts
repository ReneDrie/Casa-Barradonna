import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './studio/schemaTypes';
import { pageTemplates, structure } from './studio/structure';

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || process.env.PUBLIC_SANITY_PROJECT_ID;
if (!projectId) {
  throw new Error('Set SANITY_STUDIO_PROJECT_ID before starting Sanity Studio. See .env.example.');
}

export default defineConfig({
  name: 'casa-barradonna',
  title: 'Casa Barradonna',
  projectId,
  dataset: process.env.SANITY_STUDIO_DATASET || process.env.PUBLIC_SANITY_DATASET || 'production',
  plugins: [structureTool({ structure })],
  schema: {
    types: schemaTypes,
    // New pages always start with a language: replace the plain page template with one per language.
    templates: (previous) => [...previous.filter((template) => !['page', 'siteSettings'].includes(template.id)), ...pageTemplates],
  },
  document: {
    // Site settings is a single document: it can be published or reverted, never duplicated, unpublished or deleted.
    actions: (previous, { schemaType }) =>
      schemaType === 'siteSettings' ? previous.filter(({ action }) => ['publish', 'discardChanges', 'restore'].includes(action ?? '')) : previous,
  },
});
