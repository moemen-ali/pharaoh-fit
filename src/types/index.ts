export type Locale = 'en' | 'ar'

export type SanityImage = {
  asset: { _ref: string }
  hotspot?: { x: number; y: number }
  alt?: string
}

export type NutritionFacts = {
  servingSize?: string
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber: number
  sugar?: number
  sodium?: number
  ingredients?: string
  allergens: string[]
  certifications: string[]
}

export type Product = {
  _id: string
  slug: string
  name: string
  tagline?: string
  description?: any[]
  pharaohLore?: any[]
  price: number
  available: boolean
  featured: boolean
  images: SanityImage[]
  category?: { name: string; goalTag: string }
  nutrition?: NutritionFacts
  seo?: { metaTitle?: string; metaDescription?: string; ogImage?: SanityImage }
}

export type BlogPost = {
  _id: string
  slug: string
  title: string
  body?: any[]
  coverImage?: SanityImage
  publishedAt?: string
  author?: { name: string; bio?: string; photo?: SanityImage }
  relatedProducts?: Product[]
  seo?: { metaTitle?: string; metaDescription?: string }
}

export type GymPartner = {
  _id: string
  name: string
  city: string
  address?: { en: string; ar: string }
  mapUrl?: string
  logo?: SanityImage
}

export type PopUpEvent = {
  _id: string
  title: { en: string; ar: string }
  date: string
  endDate?: string
  location?: { en: string; ar: string }
  city: string
}

export type NutritionRow = {
  slug: string
  name: { en: string; ar: string }
  price: number
  nutrition: Pick<NutritionFacts, 'calories' | 'protein' | 'carbs' | 'fat' | 'fiber'>
}
