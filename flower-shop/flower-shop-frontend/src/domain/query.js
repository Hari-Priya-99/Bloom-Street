export function catalogQueryFromParams(params) {
  return {
    q: params.get('q') || '',
    category: params.get('category') || '',
    occasion: params.get('occasion') || '',
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || '',
    rating: params.get('rating') || '',
    sort: params.get('sort') || 'featured',
    page: params.get('page') || '1',
  }
}

export function toCatalogParams(query) {
  const params = new URLSearchParams()
  const entries = [
    ['q', query.q],
    ['category', query.category],
    ['occasion', query.occasion],
    ['minPrice', query.minPrice],
    ['maxPrice', query.maxPrice],
    ['rating', query.rating],
    ['sort', query.sort && query.sort !== 'featured' ? query.sort : ''],
    ['page', query.page && String(query.page) !== '1' ? query.page : ''],
  ]
  for (const [key, value] of entries) {
    if (value !== undefined && value !== null && String(value) !== '') params.set(key, String(value))
  }
  return params
}
