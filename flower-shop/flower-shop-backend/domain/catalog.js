const { categoryName, occasionName, categories, occasions } = require('../data/categories')

function presentProduct(product) {
  const plain = product?.toObject ? product.toObject() : { ...product }
  delete plain._id
  delete plain.__v
  return {
    ...plain,
    categoryName: categoryName(plain.category),
    occasionNames: (plain.occasions || []).map(occasionName),
    href: plain.kind === 'decoration' ? `/decorations/${plain.slug}` : `/shop/${plain.slug}`,
  }
}

function matchesQuery(product, query) {
  const term = String(query.q || '').trim().toLowerCase()
  if (term) {
    const haystack = [product.name, product.blurb, product.description, product.categoryName, ...(product.includes || [])]
      .join(' ')
      .toLowerCase()
    if (!haystack.includes(term)) return false
  }
  if (query.category && product.category !== query.category) return false
  if (query.occasion && !(product.occasions || []).includes(query.occasion)) return false
  const min = query.minPrice ? Number(query.minPrice) * 100 : null
  const max = query.maxPrice ? Number(query.maxPrice) * 100 : null
  if (min != null && !Number.isNaN(min) && product.pricePaise < min) return false
  if (max != null && !Number.isNaN(max) && product.pricePaise > max) return false
  if (query.rating && product.rating < Number(query.rating)) return false
  return true
}

function sortProducts(list, sort) {
  const copy = [...list]
  if (sort === 'newest') copy.sort((a, b) => String(b.addedOn).localeCompare(String(a.addedOn)))
  else if (sort === 'price-asc') copy.sort((a, b) => a.pricePaise - b.pricePaise)
  else if (sort === 'price-desc') copy.sort((a, b) => b.pricePaise - a.pricePaise)
  else if (sort === 'rating') copy.sort((a, b) => b.rating - a.rating)
  else if (sort === 'name') copy.sort((a, b) => a.name.localeCompare(b.name))
  else copy.sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating)
  return copy
}

function listProducts(products, query = {}) {
  const kind = query.kind || 'flower'
  const pageSize = Number(query.pageSize) || 8
  const page = Math.max(1, Number(query.page) || 1)
  const filtered = sortProducts(
    products
      .filter((item) => item.kind === kind)
      .map(presentProduct)
      .filter((item) => matchesQuery(item, query)),
    query.sort || 'featured',
  )
  const start = (page - 1) * pageSize
  return {
    data: filtered.slice(start, start + pageSize),
    page,
    pageSize,
    total: filtered.length,
  }
}

function productCounts(products) {
  return categories.map((category) => ({
    ...category,
    productCount: products.filter((item) => item.kind === 'flower' && item.category === category.slug).length,
  }))
}

function occasionCounts(products) {
  return occasions.map((occasion) => ({
    ...occasion,
    productCount: products.filter((item) => item.kind === 'flower' && (item.occasions || []).includes(occasion.slug)).length,
  }))
}

function relatedProducts(products, product, limit = 4) {
  return products
    .filter((item) => item.productId !== product.productId && item.kind === product.kind)
    .map(presentProduct)
    .filter((item) => item.category === product.category || (item.occasions || []).some((occasion) => (product.occasions || []).includes(occasion)))
    .slice(0, limit)
}

module.exports = { presentProduct, listProducts, productCounts, occasionCounts, relatedProducts }
