import { defineField, defineType } from 'sanity'

export const gymPartner = defineType({
  name: 'gymPartner',
  title: 'Gym Partner',
  type: 'document',
  fields: [
    defineField({ name: 'name', type: 'string' }),
    defineField({ name: 'city', type: 'string', options: { list: ['Cairo', 'Alexandria', 'Other'] } }),
    defineField({ name: 'address', type: 'object', fields: [
      { name: 'en', type: 'string' }, { name: 'ar', type: 'string' },
    ]}),
    defineField({ name: 'mapUrl', type: 'url' }),
    defineField({ name: 'logo', type: 'image' }),
  ],
})
