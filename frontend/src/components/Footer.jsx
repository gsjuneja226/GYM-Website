import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Youtube } from 'lucide-react';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="nav-brand">
              ELITE<span className="highlight">EDGE</span>
            </Link>
            <p>Forging champions since 2010. Your journey to peak physical performance starts right here.</p>
            <div className="social-links">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                <Facebook size={18} />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <Instagram size={18} />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
                <Twitter size={18} />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
                <Youtube size={18} />
              </a>
            </div>
          </div>
          
          <div className="footer-links">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/workouts">Workouts</Link></li>
              <li><Link to="/gallery">Gallery</Link></li>
              <li><Link to="/pricing">Pricing</Link></li>
              <li><Link to="/bmi">BMI Calculator</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/owner">Owner Dashboard</Link></li>
            </ul>
          </div>
          
          <div className="footer-links">
            <h4>Programs</h4>
            <ul>
              <li><Link to="/workouts">Bodybuilding</Link></li>
              <li><Link to="/workouts">Powerlifting</Link></li>
              <li><Link to="/workouts">CrossFit</Link></li>
              <li><Link to="/workouts">Weight Loss</Link></li>
            </ul>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; {currentYear} Elite Edge Fitness. All Rights Reserved.</p>
          
        </div>
      </div>
    </footer>
  );
}

export default Footer;
