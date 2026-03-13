import { defineField, defineType } from 'sanity'

export const popUpEvent = defineType({
  name: 'popUpEvent',
  title: 'Pop-Up Event',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'object', fields: [
      { name: 'en', type: 'string' }, { name: 'ar', type: 'string' },
    ]}),
    defineField({ name: 'date', type: 'datetime', validation: r => r.required() }),
    defineField({ name: 'endDate', type: 'datetime' }),
    defineField({ name: 'location', type: 'object', fields: [
      { name: 'en', type: 'string' }, { name: 'ar', type: 'string' },
    ]}),
    defineField({ name: 'city', type: 'string', options: { list: ['Cairo', 'Alexandria', 'Other'] } }),
    defineField({ name: 'active', type: 'boolean', initialValue: true }),
  ],
})
