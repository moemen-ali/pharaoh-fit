import { defineField, defineType } from 'sanity'

export const product = defineType({
  name: 'product',
  title: 'Product',
  type: 'document',
  fields: [
    defineField({ name: 'slug', type: 'slug', title: 'Slug', options: { source: 'name.en' }, validation: r => r.required() }),
    defineField({ name: 'name', type: 'object', fields: [
      { name: 'en', type: 'string', title: 'Name (EN)', validation: (r: any) => r.required() },
      { name: 'ar', type: 'string', title: 'Name (AR)', validation: (r: any) => r.required() },
    ]}),
    defineField({ name: 'tagline', type: 'object', fields: [
      { name: 'en', type: 'string' }, { name: 'ar', type: 'string' },
    ]}),
    defineField({ name: 'description', type: 'object', fields: [
      { name: 'en', type: 'array', of: [{ type: 'block' }] },
      { name: 'ar', type: 'array', of: [{ type: 'block' }] },
    ]}),
    defineField({ name: 'pharaohLore', type: 'object', fields: [
      { name: 'en', type: 'array', of: [{ type: 'block' }] },
      { name: 'ar', type: 'array', of: [{ type: 'block' }] },
    ]}),
    defineField({ name: 'images', type: 'array', of: [{ type: 'image', options: { hotspot: true } }] }),
    defineField({ name: 'price', type: 'number', title: 'Price (EGP)', validation: r => r.required() }),
    defineField({ name: 'category', type: 'reference', to: [{ type: 'category' }] }),
    defineField({ name: 'nutrition', type: 'reference', to: [{ type: 'nutritionFacts' }] }),
    defineField({
      name: 'tags', type: 'array', of: [{ type: 'string' }],
      options: { list: ['pre-workout', 'weight-loss', 'muscle'] },
    }),
    defineField({ name: 'available', type: 'boolean', initialValue: true }),
    defineField({ name: 'featured', type: 'boolean', initialValue: false }),
    defineField({ name: 'seo', type: 'seoMeta' }),
  ],
})
