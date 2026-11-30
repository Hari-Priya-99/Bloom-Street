import Accordion from 'react-bootstrap/Accordion'
import { shop } from '../content/shop.js'
import { useTitle } from '../hooks/useTitle.js'

export default function AboutPage() {
  useTitle('About')
  return (
    <div className="shop-wrap py-10">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-forest">The shop</p>
      <h1 className="mt-2 max-w-3xl font-serif text-5xl">Church Street, a cold room, and a rule about what we send out.</h1>
      <div className="mt-6 grid max-w-3xl gap-4 text-lg text-ink/80">
        {shop.about.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="font-serif text-3xl">Visit</h2>
          <p className="mt-3">
            {shop.addressLines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
          <ul className="mt-4">
            {shop.hours.map((row) => (
              <li key={row.days}>
                {row.days}: {row.hours}
              </li>
            ))}
          </ul>
          <p className="mt-4">{shop.phoneDisplay}</p>
          <p>{shop.email}</p>
        </section>
        <section>
          <h2 className="font-serif text-3xl">Questions</h2>
          <Accordion className="mt-4" alwaysOpen={false}>
            {shop.faq.map((item, index) => (
              <Accordion.Item eventKey={String(index)} key={item.question}>
                <Accordion.Header>{item.question}</Accordion.Header>
                <Accordion.Body>{item.answer}</Accordion.Body>
              </Accordion.Item>
            ))}
          </Accordion>
        </section>
      </div>
    </div>
  )
}
