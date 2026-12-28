import { defineField, defineType } from 'sanity';

export const programType = defineType({
  name: 'program',
  title: 'Training Program',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Program Name',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Program Route',
      type: 'string',
      options: {
        list: [
          { title: 'Fashion & Design (/programs/fashion-and-design)', value: 'fashion-and-design' },
          { title: 'Beauty Therapy (/programs/beauty-therapy)', value: 'beauty-therapy' },
          { title: 'Driving & Mechanics (/programs/driving-mechanics)', value: 'driving-mechanics' },
          { title: 'Computer Training (/programs/computer-training)', value: 'computer-training' },
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'tag',
      title: 'Category Tag',
      type: 'string',
      description: 'e.g. Fashion & Textiles, Cosmetology, Driving & Mechanics, ICT',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'enrollmentOpen',
      title: 'Enrollment Currently Open?',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'lede',
      title: 'Hero Description',
      type: 'text',
      rows: 4,
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'heroImage',
      title: 'Hero Photo',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({ name: 'alt', title: 'Alt text', type: 'string' }),
      ],
    }),
    defineField({
      name: 'galleryImage',
      title: 'Secondary / Pathways Photo',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({ name: 'alt', title: 'Alt text', type: 'string' }),
      ],
    }),
    defineField({
      name: 'modulesIntro',
      title: 'Curriculum Section Heading',
      type: 'string',
    }),
    defineField({
      name: 'modules',
      title: 'Curriculum Modules',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'icon', title: 'Material Icon Name', type: 'string', initialValue: 'school' }),
            defineField({ name: 'title', title: 'Module Title', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'body', title: 'Description', type: 'text', rows: 2, validation: (r) => r.required() }),
          ],
        },
      ],
    }),
    defineField({
      name: 'stats',
      title: 'Key Program Stats (up to 4)',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({ name: 'val', title: 'Value (e.g. 80%, 6mo)', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'label', title: 'Label', type: 'string', validation: (r) => r.required() }),
          ],
        },
      ],
    }),
    defineField({
      name: 'interestOptions',
      title: 'Enrollment Form Interest Options',
      type: 'array',
      of: [{ type: 'string' }],
    }),
  ],
  preview: {
    select: { title: 'title', subtitle: 'tag', media: 'heroImage' },
  },
});
