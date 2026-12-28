import { defineField, defineType } from 'sanity';

export const teamMemberType = defineType({
  name: 'teamMember',
  title: 'Team Member',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Full Name',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'role',
      title: 'Job Title / Role',
      type: 'string',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'group',
      title: 'Team Section',
      type: 'string',
      options: {
        list: [
          { title: 'Core leadership', value: 'leadership' },
          { title: 'Training team', value: 'training' },
          { title: 'Office team', value: 'office' },
        ],
      },
      initialValue: 'training',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'photo',
      title: 'Portrait Photo',
      type: 'image',
      options: { hotspot: true },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt text (optional)',
          type: 'string',
        }),
      ],
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'imagePosition',
      title: 'Portrait Crop Position (optional)',
      type: 'string',
      description: 'Use "center top" if the top of a portrait gets cropped.',
      options: {
        list: [
          { title: 'Default (center)', value: 'center center' },
          { title: 'Top (show head clearly)', value: 'center top' },
          { title: 'Upper center', value: 'center 20%' },
        ],
      },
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
    select: { title: 'name', subtitle: 'role', media: 'photo' },
  },
});
