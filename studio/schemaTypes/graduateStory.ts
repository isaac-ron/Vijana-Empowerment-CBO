import { defineField, defineType } from 'sanity';

export const graduateStoryType = defineType({
  name: 'graduateStory',
  title: 'Graduate Success Story',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Graduate First Name / Display Name',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'title',
      title: 'Story Headline',
      type: 'string',
      description: 'Example: "Sarah\'s stitch of success"',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'tag',
      title: 'Role / Track Badge',
      type: 'string',
      description: 'Example: "Fashion Entrepreneur" or "Digital Specialist"',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'quote',
      title: 'Quote',
      type: 'text',
      rows: 4,
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'photo',
      title: 'Graduate Photo',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Photo description (alt text)',
          type: 'string',
          validation: (r) => r.required(),
        }),
      ],
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      initialValue: 1,
    }),
  ],
  orderings: [
    {
      title: 'Display order',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
  ],
  preview: {
    select: { title: 'title', subtitle: 'tag', media: 'photo' },
  },
});
