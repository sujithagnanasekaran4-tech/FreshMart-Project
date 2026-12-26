const slides = [
  {
    tag: 'YOUR DAILY GROCERY STORE',
    title: 'Fresh Fruits & Vegetables',
    description: 'Bring home farm-fresh fruits and vegetables every day. Freshness delivered with care.',
    button: 'Shop Fresh Picks',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1000'
  },
  {
    tag: 'QUALITY GROCERY ESSENTIALS',
    title: 'Everything Your Kitchen Needs',
    description: 'Shop rice, grains, pulses and daily essentials at great prices.',
    button: 'Explore Essentials',
    image: 'https://images.unsplash.com/photo-1604719312566-8912e9c8a213?w=1000'
  },
  {
    tag: 'FRESHNESS EVERY DAY',
    title: 'Milk, Cheese & Dairy Products',
    description: 'Enjoy fresh dairy products and quality groceries delivered to your home.',
    button: 'Shop Dairy',
    image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?w=1000'
  }
];

export default function HeroSlider() {
  return (
    <section className="hero-slider">
      <div className="hero-track">
        {slides.map((slide, index) => (
          <div
            className="hero-slide"
            key={index}
            style={{ backgroundImage: `url(${slide.image})` }}
          >
            <div className="hero-overlay">
              <span>{slide.tag}</span>
              <h1>{slide.title}</h1>
              <p>{slide.description}</p>
              <button
                onClick={() =>
                  document.getElementById('products')?.scrollIntoView({
                    behavior: 'smooth'
                  })
                }
              >
                {slide.button} →
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}