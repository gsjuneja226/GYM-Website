import React from 'react';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-top">
          <div className="footer-brand">
            <a href="#" className="nav-brand">
              ELITE<span className="highlight">EDGE</span>
            </a>
            <p>Forging champions since 2010. Your journey to peak physical performance starts right here.</p>
            <div className="social-links">
              <a href="#" aria-label="Facebook"><i className="fab fa-facebook-f"></i></a>
              <a href="#" aria-label="Instagram"><i className="fab fa-instagram"></i></a>
              <a href="#" aria-label="Twitter"><i className="fab fa-twitter"></i></a>
              <a href="#" aria-label="YouTube"><i className="fab fa-youtube"></i></a>
            </div>
          </div>
          
          <div className="footer-links">
            <h4>Quick Links</h4>
            <ul>
              <li><a href="#hero">Home</a></li>
              <li><a href="#workout-sessions">Workouts</a></li>
              <li><a href="#pricing">Pricing</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>
          
          <div className="footer-links">
            <h4>Programs</h4>
            <ul>
              <li><a href="#">Bodybuilding</a></li>
              <li><a href="#">Powerlifting</a></li>
              <li><a href="#">CrossFit</a></li>
              <li><a href="#">Weight Loss</a></li>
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
