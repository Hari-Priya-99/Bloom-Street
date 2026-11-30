import { Link } from 'react-router-dom'
import { Price } from '../common/Price.jsx'
import { Arrangement } from './Arrangement.jsx'
import { Rating } from './Rating.jsx'

export function ProductCard({ product }) {
  const onSale = product.compareAtPaise && product.compareAtPaise > product.pricePaise
  return (
    <article className="flex h-full flex-col border border-line bg-card p-3">
      <Link to={product.href} className="relative block text-ink">
        <Arrangement product={product} />
        {onSale && <span className="absolute left-2 top-2 bg-amber px-2 py-1 text-xs font-semibold text-paper">Sale</span>}
        {product.kind === 'flower' && product.stock === 0 && (
          <span className="absolute bottom-2 left-2 bg-ink px-2 py-1 text-xs font-semibold text-paper">Out of stock</span>
        )}
        {product.kind === 'decoration' && (
          <span className="absolute bottom-2 left-2 bg-forest px-2 py-1 text-xs font-semibold text-paper">From</span>
        )}
      </Link>
      <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-forest">{product.categoryName}</p>
      <h3 className="mt-1 font-serif text-xl leading-tight">
        <Link to={product.href} className="text-ink">
          {product.name}
        </Link>
      </h3>
      <p className="text-sm text-ink/70">{product.blurb}</p>
      <div className="mt-2">
        <Rating value={product.rating} count={product.reviewCount} />
      </div>
      <Price className="mt-auto pt-3" pricePaise={product.pricePaise} compareAtPaise={product.compareAtPaise} />
      {product.kind === 'flower' && product.stock > 0 && product.stock <= 5 && (
        <p className="text-xs text-spine">Only {product.stock} left</p>
      )}
    </article>
  )
}
