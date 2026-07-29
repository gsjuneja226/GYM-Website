import React from "react";
import "./Hero.css";

const Hero = () => {
  return (
    <section id="hero" className="hero-section">
      <div className="hero-overlay"></div>
      <div className="container hero-container">
        <div className="hero-content">
          <h1 className="hero-title">
            <span className="hero-title-line">ELEVATE</span>
            <span className="hero-title-line">YOUR <span className="highlight">LIMITS</span></span>
          </h1>
          <p className="hero-subtitle">
            Join the most elite fitness community. State-of-the-art equipment, expert trainers, and a relentless pursuit of excellence.
          </p>
          <div className="hero-buttons">
            <a href="#pricing" className="btn btn-primary">Start Your Journey</a>
            <a href="#workout-sessions" className="btn btn-outline">Discover Workouts</a>
          </div>
        </div>
        <div className="hero-stats glass-card">
          <div className="stat-item">
            <h3>50+</h3>
            <p>Expert Trainers</p>
          </div>
          <div className="stat-item">
            <h3>24/7</h3>
            <p>Access</p>
          </div>
          <div className="stat-item">
            <h3>10k+</h3>
            <p>Members</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
