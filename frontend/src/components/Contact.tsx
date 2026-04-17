export function Contact() {
  return (
    <section id="contact" className="contact">
      <h2>Contact Us</h2>
      <div className="contact-grid">
        <div className="contact-info">
          <div className="contact-item">
            <span className="icon">📍</span>
            <div>
              <h3>Location</h3>
              <p>Vancouver, BC</p>
            </div>
          </div>
          <div className="contact-item">
            <span className="icon">📱</span>
            <div>
              <h3>Instagram</h3>
              <a href="https://www.instagram.com/vancitytropicalplants" target="_blank" rel="noopener noreferrer">
                @vancitytropicalplants
              </a>
            </div>
          </div>
          <div className="contact-item">
            <span className="icon">✉️</span>
            <div>
              <h3>Email</h3>
              <p>your@email.com</p>
            </div>
          </div>
        </div>
        <form className="contact-form" onSubmit={(e) => e.preventDefault()}>
          <input type="text" placeholder="Name" required />
          <input type="email" placeholder="Email" required />
          <textarea placeholder="Message" rows={5} required></textarea>
          <button type="submit">Send Message</button>
        </form>
      </div>
    </section>
  );
}
