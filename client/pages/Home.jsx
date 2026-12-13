import { Link } from 'react-router-dom';
import { useSite } from '../state';
import { useTitle } from '../lib/hooks';
import { clock, money } from '../lib/format';
import { itemPhoto, SCENE } from '../lib/photos';
import { OpenBadge } from '../components/ui';

const FAVOURITES = ['filter-kaapi', 'masala-chai', 'butter-croissant', 'paneer-sandwich'];

const PROMISES = [
  ['☕', 'Coffee from Chikmagalur', 'Our house blend is roasted every Monday by a small roastery in Karnataka.'],
  ['🥐', 'Baked fresh every morning', 'Croissants, buns and cakes come out of our oven from 6 am. When they are gone, they are gone.'],
  ['💚', 'Something for everyone', 'Vegan and gluten-free choices on every part of the menu. Plant milks at no extra cost.']
];

const STEPS = [
  ['Pick from the menu', 'Tap + on anything you like. Your basket stays saved on your phone.'],
  ['Choose a pickup time', 'Pick a slot that suits you, from 15 minutes from now.'],
  ['Collect and pay', 'Your order waits with your name on it. Pay by cash, card or UPI.']
];

export default function Home() {
  useTitle('');
  const { info, menu } = useSite();
  const featured = FAVOURITES.map(slug => (menu || []).find(item => item.slug === slug)).filter(Boolean);
  const cafe = info?.cafe;
  const tel = cafe ? `tel:${cafe.phone.replace(/\s/g, '')}` : undefined;
  const directions = cafe ? `https://www.google.com/maps/dir/?api=1&destination=${cafe.latitude},${cafe.longitude}` : '/visit';

  return (
    <>
      <section className="hero">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6 reveal">
              {info && <OpenBadge hours={info.hours} className="mb-4" />}
              <h1 className="hero-title">Good coffee, <em>warm bakes</em> &amp; a quiet corner.</h1>
              <p className="hero-lead my-4">Your neighbourhood café on Lavelle Road. Sit with us a while, or order ahead and pick up on your way — no queue, no waiting.</p>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/menu" className="btn btn-primary btn-lg">Order for pickup</Link>
                <Link to="/visit" className="btn btn-outline-primary btn-lg">Find us</Link>
              </div>
              <div className="hero-stats">
                <div><strong>15 min</strong><span>Ready for pickup</span></div>
                <div><strong>From ₹90</strong><span>Coffee, tea &amp; bakes</span></div>
                <div><strong>6 days</strong><span>Open every week</span></div>
              </div>
            </div>
            <div className="col-lg-6 reveal reveal-2">
              <div className="hero-photo ms-lg-4">
                <img src={SCENE.hero} alt="Two cups of latte with leaf art on a café table" width="700" height="875" fetchpriority="high" />
                <div className="hero-card">
                  <img src={SCENE.bakery} alt="" width="52" height="52" />
                  <div className="small lh-sm">
                    <strong className="d-block">Fresh from the oven</strong>
                    <span className="text-muted">Croissants out at 6 am daily</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container pb-5" aria-label="Quick actions">
        <div className="quick-actions">
          <Link to="/menu" className="quick-action">
            <span className="qa-icon" aria-hidden="true">🛍</span>
            <span><strong>Order ahead</strong><small>Skip the queue, pay at pickup</small></span>
          </Link>
          <a href={tel} className="quick-action">
            <span className="qa-icon" aria-hidden="true">📞</span>
            <span><strong>Call the café</strong><small>{cafe?.phone || 'Large orders & questions'}</small></span>
          </a>
          <a href={directions} target="_blank" rel="noopener noreferrer" className="quick-action">
            <span className="qa-icon" aria-hidden="true">📍</span>
            <span><strong>Get directions</strong><small>2 minutes from Cubbon Park</small></span>
          </a>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="section pt-4">
          <div className="container">
            <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
              <div>
                <span className="eyebrow">Most loved</span>
                <h2 className="section-title mb-0">What the regulars order</h2>
              </div>
              <Link to="/menu" className="btn btn-outline-primary">Full menu →</Link>
            </div>
            <div className="row g-3 g-lg-4">
              {featured.map(item => (
                <div className="col-6 col-lg-3" key={item.id}>
                  <Link to={`/menu#${item.slug}`} className="favourite">
                    <div className="ph"><img src={itemPhoto(item, 520)} alt={item.name} loading="lazy" width="520" height="390" /></div>
                    <div className="body">
                      <span>
                        <span className="text-muted small d-block">{item.category}</span>
                        <span className="name">{item.name}</span>
                      </span>
                      <span className="price">{money(item.priceCents)}</span>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section section-sand">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6">
              <div className="story-photos">
                <img src={SCENE.counter} alt="Our coffee counter with hanging lights" loading="lazy" />
                <img src={SCENE.beans} alt="Freshly roasted coffee beans" loading="lazy" />
                <img src={SCENE.bakery} alt="Bread and pastries in our bakery case" loading="lazy" />
              </div>
            </div>
            <div className="col-lg-6">
              <span className="eyebrow">Our café</span>
              <h2 className="section-title">Made by hand, served with care.</h2>
              <p className="text-muted mb-4">We are a small team of neighbours who love good coffee and honest food. Everything is made fresh in our kitchen, every day.</p>
              {PROMISES.map(([icon, title, text]) => (
                <div className="feature" key={title}>
                  <div className="feature-icon" aria-hidden="true">{icon}</div>
                  <div><h3>{title}</h3><p className="text-muted mb-0">{text}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="text-center mb-5">
            <span className="eyebrow">Order ahead</span>
            <h2 className="section-title">Three easy steps</h2>
          </div>
          <ol className="steps mb-5">
            {STEPS.map(([title, text]) => (
              <li key={title}><h3>{title}</h3><p className="text-muted mb-0">{text}</p></li>
            ))}
          </ol>
          <div className="text-center">
            <Link to="/menu" className="btn btn-primary btn-lg">Start your order</Link>
          </div>
        </div>
      </section>

      <section className="visit-teaser section">
        <img className="bg" src={SCENE.room} alt="" loading="lazy" />
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6">
              <span className="eyebrow" style={{ color: 'var(--gold)' }}>Visit us</span>
              <h2 className="section-title">Come in and stay a while.</h2>
              <address className="lead mb-2">{cafe?.address}</address>
              <p className="mb-4 opacity-75">Two minutes’ walk from Cubbon Park. Street parking on Lavelle Road, bike racks by the door, step-free entrance.</p>
              <div className="d-flex flex-wrap gap-2">
                <a href={directions} target="_blank" rel="noopener noreferrer" className="btn btn-light btn-lg">Get directions</a>
                <Link to="/visit" className="btn btn-outline-light btn-lg">See the map</Link>
              </div>
            </div>
            <div className="col-lg-5 offset-lg-1">
              <div className="hours-card">
                <h3 className="h6 text-uppercase mb-3" style={{ letterSpacing: '.12em', color: 'var(--gold)' }}>Opening hours</h3>
                <ul className="list-unstyled hours-mini mb-0">
                  {info?.hours.week.map(day => (
                    <li key={day.day} className={day.day === info.hours.todayIndex ? 'today' : ''}>
                      <span>{day.name}{day.day === info.hours.todayIndex ? ' · today' : ''}</span>
                      <span>{day.opens ? `${clock(day.opens)} – ${clock(day.closes)}` : 'Closed'}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
