import { client } from '../client'

type Locale = 'en' | 'ar'

const productFields = (locale: Locale) => `
  _id,
  "slug": slug.current,
  "name": name.${locale},
  "tagline": tagline.${locale},
  price,
  available,
  featured,
  "images": images[]{asset, hotspot},
  "category": category->{ "name": name.${locale}, "goalTag": goalTag },
  "nutrition": nutrition->{ calories, protein, carbs, fat, fiber, allergens, certifications },
  "seo": seo { "metaTitle": metaTitle.${locale}, "metaDescription": metaDescription.${locale}, ogImage }
`

export async function getAllProducts(locale: Locale) {
  return client.fetch(
    `*[_type == "product"] | order(_createdAt asc) { ${productFields(locale)} }`,
    {},
    { next: { revalidate: 3600, tags: ['products'] } }
  )
}

export async function getFeaturedProducts(locale: Locale) {
  return client.fetch(
    `*[_type == "product" && featured == true][0...3] { ${productFields(locale)} }`,
    {},
    { next: { revalidate: 3600, tags: ['products'] } }
  )
}

export async function getProductBySlug(slug: string, locale: Locale) {
  return client.fetch(
    `*[_type == "product" && slug.current == $slug][0] {
      ${productFields(locale)},
      "description": description.${locale},
      "pharaohLore": pharaohLore.${locale},
      "nutrition": nutrition->{ calories, protein, carbs, fat, fiber, sugar, sodium, allergens, certifications,
        "ingredients": ingredients.${locale}
      }
    }`,
    { slug },
    { next: { revalidate: 3600, tags: ['products'] } }
  )
}

export async function getAllBlogPosts(locale: Locale) {
  return client.fetch(
    `*[_type == "blogPost"] | order(publishedAt desc) {
      _id, "slug": slug.current,
      "title": title.${locale},
      coverImage, publishedAt,
      "author": author { "name": name.${locale}, photo }
    }`,
    {},
    { next: { revalidate: 86400, tags: ['blog'] } }
  )
}

export async function getBlogPostBySlug(slug: string, locale: Locale) {
  return client.fetch(
    `*[_type == "blogPost" && slug.current == $slug][0] {
      "slug": slug.current,
      "title": title.${locale},
      "body": body.${locale},
      coverImage, publishedAt,
      "author": author { "name": name.${locale}, "bio": bio.${locale}, photo },
      "relatedProducts": relatedProducts[]->{ ${productFields(locale)} },
      "seo": seo { "metaTitle": metaTitle.${locale}, "metaDescription": metaDescription.${locale}, ogImage }
    }`,
    { slug },
    { next: { revalidate: 86400, tags: ['blog'] } }
  )
}

export async function getAllGymPartners(locale: Locale) {
  return client.fetch(
    `*[_type == "gymPartner"] | order(city asc) { _id, name, city, "address": address.${locale}, mapUrl, logo }`,
    {},
    { next: { revalidate: 86400, tags: ['partners'] } }
  )
}

export async function getAllPopUpEvents(locale: Locale) {
  return client.fetch(
    `*[_type == "popUpEvent" && active == true] | order(date asc) { _id, "title": title.${locale}, date, endDate, "location": location.${locale}, city }`,
    {},
    { next: { revalidate: 3600, tags: ['events'] } }
  )
}

export async function getNutritionComparison() {
  return client.fetch(
    `*[_type == "product"] | order(_createdAt asc) {
      "slug": slug.current,
      "name": { "en": name.en, "ar": name.ar },
      price,
      "nutrition": nutrition->{ calories, protein, carbs, fat, fiber }
    }`,
    {},
    { next: { revalidate: 3600, tags: ['products'] } }
  )
}
