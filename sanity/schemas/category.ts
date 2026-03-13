import { defineField, defineType } from 'sanity'

export const category = defineType({
  name: 'category',
  title: 'Category',
  type: 'document',
  fields: [
    defineField({ name: 'slug', type: 'slug', title: 'Slug', options: { source: 'goalTag' } }),
    defineField({ name: 'name', type: 'object', fields: [
      { name: 'en', type: 'string', title: 'Name (EN)' },
      { name: 'ar', type: 'string', title: 'Name (AR)' },
    ]}),
    defineField({
      name: 'goalTag', type: 'string', title: 'Goal Tag',
      options: { list: ['pre-workout', 'weight-loss', 'muscle', 'energy'] },
    }),
  ],
})
