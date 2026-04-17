export function Footer() {
  return (
    <footer className="footer">
      <p>© {new Date().getFullYear()} Vancity Tropical Plants. All rights reserved.</p>
      <div className="social-links">
        <a href="https://www.instagram.com/vancitytropicalplants" target="_blank" rel="noopener noreferrer">
          Instagram
        </a>
      </div>
    </footer>
  );
}
