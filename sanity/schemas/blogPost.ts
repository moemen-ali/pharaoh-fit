import { defineField, defineType } from 'sanity'

export const blogPost = defineType({
  name: 'blogPost',
  title: 'Blog Post',
  type: 'document',
  fields: [
    defineField({ name: 'slug', type: 'slug', options: { source: 'title.en' }, validation: r => r.required() }),
    defineField({ name: 'title', type: 'object', fields: [
      { name: 'en', type: 'string' }, { name: 'ar', type: 'string' },
    ]}),
    defineField({ name: 'body', type: 'object', fields: [
      { name: 'en', type: 'array', of: [{ type: 'block' }] },
      { name: 'ar', type: 'array', of: [{ type: 'block' }] },
    ]}),
    defineField({ name: 'coverImage', type: 'image', options: { hotspot: true } }),
    defineField({ name: 'publishedAt', type: 'datetime' }),
    defineField({ name: 'author', type: 'object', fields: [
      { name: 'name', type: 'object', fields: [
        { name: 'en', type: 'string' }, { name: 'ar', type: 'string' },
      ]},
      { name: 'bio', type: 'object', fields: [
        { name: 'en', type: 'text' }, { name: 'ar', type: 'text' },
      ]},
      { name: 'photo', type: 'image' },
    ]}),
    defineField({ name: 'relatedProducts', type: 'array', of: [{ type: 'reference', to: [{ type: 'product' }] }] }),
    defineField({ name: 'seo', type: 'seoMeta' }),
  ],
})
