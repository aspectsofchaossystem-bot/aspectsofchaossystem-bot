export function Gallery() {
  // Replace with actual images from Instagram
  const images = [
    { id: 1, alt: 'Plant 1' },
    { id: 2, alt: 'Plant 2' },
    { id: 3, alt: 'Plant 3' },
    { id: 4, alt: 'Plant 4' },
    { id: 5, alt: 'Plant 5' },
    { id: 6, alt: 'Plant 6' },
  ];

  return (
    <section id="gallery" className="gallery">
      <h2>Our Plants</h2>
      <div className="gallery-grid">
        {images.map(img => (
          <div key={img.id} className="gallery-item">
            <div className="gallery-placeholder">🌱</div>
          </div>
        ))}
      </div>
      <a 
        href="https://www.instagram.com/vancitytropicalplants" 
        target="_blank" 
        rel="noopener noreferrer"
        className="instagram-link"
      >
        See more on Instagram →
      </a>
    </section>
  );
}
