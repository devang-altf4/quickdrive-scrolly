import { useEffect, useRef, useState, type FormEvent } from 'react';
import { gsap } from './animation';
import Journey from './Journey';
import {
  branches, cars, categories, dial, emirates, faqs, hours, periods, phoneLines,
  planDetails, plans, reasons, reservations, reviews, whatsappBase, whatsappQuote,
} from './content';

type Plan = typeof plans[number];
type Category = typeof categories[number];
type Booking = { car: string; plan: Plan };
const arrow = <span aria-hidden="true">↗</span>;
const rateFormat = new Intl.NumberFormat('en-AE');
const unit = ['day', 'week', 'month'];

function SectionTitle({ id, children }: { id: string; children: string }) {
  return <h2 className="section-title" id={id}>{children}</h2>;
}

function Fleet({ onBook }: { onBook: (booking: Booking) => void }) {
  const [period, setPeriod] = useState(0);
  const [category, setCategory] = useState<Category>('All cars');
  const visible = cars.filter(car => category === 'All cars' || car.category === category);
  return <section className="section wrap" id="fleet" aria-labelledby="fleet-title">
    <div className="section-head">
      <SectionTitle id="fleet-title">Find your drive.</SectionTitle>
      <div className="period-toggle" aria-label="Rental period" role="group">
        {periods.map((name, index) => <button key={name} type="button" aria-pressed={period === index} onClick={() => setPeriod(index)}>{name}</button>)}
      </div>
    </div>
    <div className="filters" aria-label="Filter fleet by category" role="group">
      {categories.map(name => <button type="button" key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>)}
    </div>
    <div className="fleet-grid">
      {visible.map(car => <article className="car" key={car.name}>
        <img className="car-image" src={`/fleet/${car.image}-800.webp`}
          srcSet={`/fleet/${car.image}-800.webp 800w, /fleet/${car.image}-1600.webp 1600w`}
          sizes="(max-width: 620px) 92vw, (max-width: 900px) 46vw, (max-width: 1260px) 30vw, 360px"
          alt={car.name} loading="lazy" decoding="async" />
        <div className="car-body">
          <p className="eyebrow">{car.category} · {car.category === 'Van' ? '7 seats' : '5 seats'} · Auto</p>
          <h3>{car.name}</h3>
          <div className="car-bottom">
            <p className="rate" key={period}><span>AED</span> <strong>{rateFormat.format(car.rates[period])}</strong><small> / {unit[period]}</small></p>
            <a className="round-link" href="#contact" onClick={() => onBook({ car: car.name, plan: periods[period] })}
              aria-label={`Enquire about ${car.name}`}>{arrow}</a>
          </div>
        </div>
      </article>)}
    </div>
    <p className="fine-print">Seasonal rates may vary. Refundable deposit from AED 500.</p>
  </section>;
}

function Plans({ onBook }: { onBook: (booking: Booking) => void }) {
  return <section className="section wrap editorial" aria-labelledby="plans-title">
    <SectionTitle id="plans-title">Rental plans.</SectionTitle>
    <div className="plan-grid">
      {plans.map((plan, index) => <article key={plan} className={`plan ${plan === 'Monthly' ? 'plan-featured' : ''}`}>
        <div className="plan-heading"><h3>{plan}</h3>{plan === 'Monthly' && <span className="eyebrow">Best value</span>}</div>
        <strong>{planDetails[index][0]}</strong><p>{planDetails[index][1]}</p>
        <a href="#contact" onClick={() => onBook({ car: '', plan })}>Enquire {arrow}</a>
      </article>)}
    </div>
  </section>;
}

function Why() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      if (!root.current) return;
      const rows = root.current.querySelectorAll('li');
      rows.forEach(row => gsap.from(row, {
        y: 15, opacity: 0, duration: 0.45, ease: 'power2.out',
        scrollTrigger: { trigger: row, start: 'top 94%', once: true },
      }));
    }, root);
    return () => media.revert();
  }, []);

  return <section className="section wrap editorial" ref={root} aria-labelledby="why-title">
    <SectionTitle id="why-title">Why Quick Drive?</SectionTitle>
    <div className="why-grid">
      <ol className="reasons">{reasons.map(([name, copy], index) => <li key={name}>
        <span className="reason-number" aria-hidden="true">0{index + 1}</span><div><h3>{name}</h3><p>{copy}</p></div>
      </li>)}</ol>
      <figure className="team">
        <img src="/img/team.jpg" loading="lazy" decoding="async" alt="Quick Drive team in orange polos outside the branch" />
        <figcaption><em>Real people answer.</em><a href={dial(reservations)}>Call our team {arrow}</a></figcaption>
      </figure>
    </div>
  </section>;
}

function Branches() {
  return <section className="section wrap editorial" aria-labelledby="branches-title">
    <div className="section-head">
      <SectionTitle id="branches-title">Our branches.</SectionTitle>
      <p className="section-note">{hours}</p>
    </div>
    <div className="branch-list">
      {branches.map(([emirate, name, address]) => <article key={name} className="branch">
        <p className="eyebrow">{emirate}</p><h3>{name}</h3><p>{address}</p>
        <a href={dial(reservations)} aria-label={`Call reservations for ${name}`}>{reservations}</a>
      </article>)}
    </div>
    <p className="fine-print">Branch enquiries use the central reservations number.</p>
  </section>;
}

function Reviews() {
  return <section className="section wrap editorial" aria-labelledby="reviews-title">
    <div className="section-head">
      <SectionTitle id="reviews-title">Google reviews.</SectionTitle>
      <p className="section-note"><strong className="orange">4.6★</strong> · 1,400+ Google reviews</p>
    </div>
    <div className="review-grid">
      {reviews.map(([name, quote]) => <figure className="review" key={name}>
        <span className="stars" aria-label="5 out of 5 stars">★★★★★</span>
        <blockquote>“{quote}”</blockquote><figcaption>{name}</figcaption>
      </figure>)}
    </div>
  </section>;
}

function FAQ() {
  return <section className="section wrap editorial faq" aria-labelledby="faq-title">
    <SectionTitle id="faq-title">Rental FAQs.</SectionTitle>
    <div>{faqs.map(([question, answer]) => <details name="quick-drive-faq" key={question}>
      <summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p>
    </details>)}</div>
  </section>;
}

function todayDate() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

function Contact({ booking }: { booking: Booking }) {
  const [pickup, setPickup] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [car, setCar] = useState(booking.car);
  const [plan, setPlan] = useState<Plan>(booking.plan);
  useEffect(() => { setCar(booking.car); setPlan(booking.plan); }, [booking]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const fields = [
      ['Name', 'name'], ['Phone', 'phone'], ['Pickup emirate', 'emirate'], ['Pickup date', 'pickup'],
      ['Return date', 'return'], ['Car', 'car'], ['Plan', 'plan'],
    ];
    const message = ['Hi, I need a quote.', ...fields.map(([label, key]) => label + ': ' + String(data.get(key)).trim())].join('\n');
    window.open(whatsappBase + '?text=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer');
  };

  return <section className="contact" id="contact" aria-labelledby="contact-title">
    <div className="wrap contact-grid">
      <div className="contact-copy">
        <h2 id="contact-title">A better drive starts with <em>hello.</em></h2>
        <a className="contact-email" href="mailto:info@quickdrive.ae">info@quickdrive.ae {arrow}</a>
        <dl>{phoneLines.map(([label, phone]) => <div key={label}><dt>{label}</dt><dd><a href={dial(phone)}>{phone}</a></dd></div>)}</dl>
      </div>
      <form className="booking" onSubmit={submit} aria-label="Booking enquiry">
        <h3>Booking enquiry</h3>
        <div className="fields">
          <label>Name<input name="name" autoComplete="name" required /></label>
          <label>Phone<input type="tel" name="phone" autoComplete="tel" required /></label>
          <div className="field wide"><label htmlFor="booking-emirate">Pickup emirate</label><select id="booking-emirate" name="emirate" defaultValue="" required>
            <option value="" disabled>Select emirate</option>{emirates.map(value => <option key={value}>{value}</option>)}
          </select></div>
          <label>Pickup date<input type="date" name="pickup" min={todayDate()} value={pickup} required onChange={event => {
            const date = event.target.value;
            setPickup(date);
            if (returnDate && date > returnDate) setReturnDate('');
          }} /></label>
          <label>Return date<input type="date" name="return" min={pickup || todayDate()} value={returnDate} required onChange={event => setReturnDate(event.target.value)} /></label>
          <div className="field"><label htmlFor="booking-car">Car</label><select id="booking-car" name="car" value={car} onChange={event => setCar(event.target.value)} required>
            <option value="" disabled>Select car</option><option>Help me choose</option>{cars.map(value => <option key={value.name}>{value.name}</option>)}
          </select></div>
          <div className="field"><label htmlFor="booking-plan">Plan</label><select id="booking-plan" name="plan" value={plan} onChange={event => setPlan(event.target.value as Plan)}>
            {plans.map(value => <option key={value}>{value}</option>)}
          </select></div>
        </div>
        <button type="submit" className="button button-primary">Send enquiry on WhatsApp {arrow}</button>
      </form>
    </div>
    <footer className="wrap footer">
      <img src="/img/qd-logo-white.svg" alt="Quick Drive" />
      <p>Quick Drive Car Rentals LLC · Dubai</p>
      <a href="#top" onClick={event => {
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
        document.getElementById('home-link')?.focus({ preventScroll: true });
      }}>Back to the beginning <span aria-hidden="true">↑</span></a>
    </footer>
  </section>;
}

export default function App() {
  const [booking, setBooking] = useState<Booking>({ car: '', plan: 'Daily' });
  return <>
    <a className="skip" href="#fleet">Skip film and browse fleet</a>
    <header className="site-header">
      <a id="home-link" href="#top" aria-label="Quick Drive home"><img src="/img/qd-logo-white.svg" alt="Quick Drive" /></a>
      <a className="book-pill" href="#contact">Book {arrow}</a>
    </header>
    <main id="top">
      <Journey />
      <Fleet onBook={setBooking} />
      <Plans onBook={setBooking} />
      <Why />
      <Branches />
      <Reviews />
      <FAQ />
      <Contact booking={booking} />
    </main>
    <a href={whatsappQuote} className="talk"><img src="/img/favicon.png" alt="" /> Let’s talk</a>
    <nav className="mobile-actions" aria-label="Reservations">
      <a href={dial(reservations)}>Call</a><a href={whatsappQuote}>WhatsApp {arrow}</a>
    </nav>
  </>;
}
