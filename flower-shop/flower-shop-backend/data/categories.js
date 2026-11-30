const categories = [
  { categoryId: 'cat_bouquets', slug: 'bouquets', name: 'Bouquets', blurb: 'Hand-tied bunches, wrapped to give.' },
  { categoryId: 'cat_bunches', slug: 'bunches', name: 'Bunches', blurb: 'Loose stems for a vase at home.' },
  { categoryId: 'cat_plants', slug: 'plants', name: 'Plants', blurb: 'Pots that stay after the flowers fade.' },
  { categoryId: 'cat_hampers', slug: 'hampers', name: 'Hampers', blurb: 'Flowers packed with a small gift.' },
]

const occasions = [
  { slug: 'birthday', name: 'Birthday', blurb: 'Colour for a cake and a doorway.' },
  { slug: 'anniversary', name: 'Anniversary', blurb: 'Roses and a note that can be short.' },
  { slug: 'wedding', name: 'Wedding', blurb: 'Posies, jasmine, and aisle flowers.' },
  { slug: 'sympathy', name: 'Sympathy', blurb: 'Quiet whites and soft greens.' },
  { slug: 'congratulations', name: 'Congratulations', blurb: 'For a new house, a baby, or a result.' },
  { slug: 'just-because', name: 'Just because', blurb: 'No occasion required.' },
]

const decorationCategories = [
  { slug: 'wedding', name: 'Wedding', blurb: 'Mandap, aisle, and reception flowers.' },
  { slug: 'engagement', name: 'Engagement', blurb: 'Entrance and a table the photos can use.' },
  { slug: 'birthday', name: 'Birthday function', blurb: 'Stage, backdrop, and a welcome bunch.' },
  { slug: 'housewarming', name: 'Housewarming', blurb: 'Pooja flowers and a doorway garland.' },
  { slug: 'corporate', name: 'Corporate', blurb: 'Lobby pieces and a stage that stays tidy.' },
]

function categoryName(slug) {
  return (
    categories.find((item) => item.slug === slug)?.name ||
    decorationCategories.find((item) => item.slug === slug)?.name ||
    slug
  )
}

function occasionName(slug) {
  return occasions.find((item) => item.slug === slug)?.name || slug
}

module.exports = { categories, occasions, decorationCategories, categoryName, occasionName }
