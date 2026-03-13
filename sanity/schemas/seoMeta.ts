import { defineField, defineType } from 'sanity'

export const seoMeta = defineType({
  name: 'seoMeta',
  title: 'SEO Meta',
  type: 'object',
  fields: [
    defineField({ name: 'metaTitle', type: 'object', fields: [
      { name: 'en', type: 'string', title: 'Title (EN)' },
      { name: 'ar', type: 'string', title: 'Title (AR)' },
    ]}),
    defineField({ name: 'metaDescription', type: 'object', fields: [
      { name: 'en', type: 'string', title: 'Description (EN)' },
      { name: 'ar', type: 'string', title: 'Description (AR)' },
    ]}),
    defineField({ name: 'ogImage', type: 'image', title: 'OG Image' }),
  ],
})
