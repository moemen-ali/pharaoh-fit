import { defineField, defineType } from 'sanity'

export const nutritionFacts = defineType({
  name: 'nutritionFacts',
  title: 'Nutrition Facts',
  type: 'document',
  preview: { select: { title: 'name' } },
  fields: [
    defineField({ name: 'name', type: 'string', title: 'Internal Name (e.g. "Power Bar")' }),
    defineField({ name: 'servingSize', type: 'string' }),
    defineField({ name: 'calories', type: 'number' }),
    defineField({ name: 'protein', type: 'number' }),
    defineField({ name: 'carbs', type: 'number' }),
    defineField({ name: 'fat', type: 'number' }),
    defineField({ name: 'fiber', type: 'number' }),
    defineField({ name: 'sugar', type: 'number' }),
    defineField({ name: 'sodium', type: 'number' }),
    defineField({ name: 'ingredients', type: 'object', fields: [
      { name: 'en', type: 'text', title: 'Ingredients (EN)' },
      { name: 'ar', type: 'text', title: 'Ingredients (AR)' },
    ]}),
    defineField({
      name: 'allergens', type: 'array',
      of: [{ type: 'string' }],
      options: { list: ['gluten', 'nuts', 'dairy', 'soy'] },
    }),
    defineField({
      name: 'certifications', type: 'array',
      of: [{ type: 'string' }],
      options: { list: ['Halal', 'Kosher', 'Vegan', 'GMP', 'No Preservatives'] },
    }),
  ],
})
