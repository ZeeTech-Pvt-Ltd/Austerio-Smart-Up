import { ArrowRight } from './icons.jsx'
import { REGISTER_URL } from '../data/content.js'

export default function CtaBanner({ eyebrow, title, text, cta }) {
  return (
    <section className="section">
      <div className="container">
        <div className="cta-banner reveal">
          <div>
            <span className="eyebrow">{eyebrow}</span>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
          <a className="btn btn-light" href={REGISTER_URL} target="_blank" rel="noopener noreferrer">
            {cta} <ArrowRight />
          </a>
        </div>
      </div>
    </section>
  )
}
