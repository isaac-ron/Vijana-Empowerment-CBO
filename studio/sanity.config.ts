import { defineConfig } from 'sanity';
import { structureTool, type StructureBuilder } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaTypes } from './schemaTypes';

const SINGLETON_TYPES = new Set(['siteSettings']);

const deskStructure = (S: StructureBuilder) =>
  S.list()
    .title('Vijana Empowerment Content')
    .items([
      S.listItem()
        .title('Site Settings & Direct Transfer')
        .id('siteSettings')
        .child(
          S.document()
            .schemaType('siteSettings')
            .documentId('siteSettings')
            .title('Site Settings & Direct Transfer'),
        ),
      S.divider(),
      S.documentTypeListItem('post').title('Blog & Field Updates'),
      S.documentTypeListItem('graduateStory').title('Graduate Success Stories'),
      S.documentTypeListItem('teamMember').title('Team & Staff'),
      S.documentTypeListItem('program').title('Training Programs'),
    ]);

export default defineConfig({
  name: 'vijana-empowerment-cms',
  title: 'Vijana Empowerment CMS',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || 'replace_with_project_id',
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',
  plugins: [
    structureTool({ structure: deskStructure }),
    visionTool(),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) =>
      templates.filter(({ schemaType }) => !SINGLETON_TYPES.has(schemaType)),
  },
  document: {
    actions: (input, context) =>
      SINGLETON_TYPES.has(context.schemaType)
        ? input.filter(({ action }) => action && ['publish', 'discardChanges', 'restore'].includes(action))
        : input,
  },
});
