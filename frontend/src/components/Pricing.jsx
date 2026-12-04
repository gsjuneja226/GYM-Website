import { Check } from "lucide-react";
import React from "react";
import { Link } from "react-router-dom";
import "./Pricing.css";

const Pricing = () => {
  const pricing = [
    {
      title: "QUARTERLY",
      price: 18000,
      length: 3,
      recommended: false,
    },
    {
      title: "HALF YEARLY",
      price: 34000,
      length: 6,
      recommended: true,
    },
    {
      title: "YEARLY",
      price: 67000,
      length: 12,
      recommended: false,
    },
  ];

  return (
    <section id="pricing" className="section pricing-section">
      <div className="container">
        <h2 className="section-title">Elite Edge <span className="highlight">Plans</span></h2>
        <p className="section-subtitle">Choose the perfect plan to match your fitness journey. No hidden fees.</p>
        
        <div className="pricing-grid">
          {pricing.map((element) => {
            return (
              <div className={`pricing-card glass-card ${element.recommended ? 'recommended' : ''}`} key={element.title}>
                {element.recommended && <div className="recommended-badge">Most Popular</div>}
                
                <div className="pricing-header">
                  <h3>{element.title}</h3>
                  <div className="price-wrapper">
                    <span className="currency">₹</span>
                    <span className="price">{element.price.toLocaleString()}</span>
                  </div>
                  <p className="duration">For {element.length} Months</p>
                </div>
                
                <ul className="pricing-features">
                  <li><Check className="feature-icon" /> Premium Equipment Access</li>
                  <li><Check className="feature-icon" /> Free Fitness Consultation</li>
                  <li><Check className="feature-icon" /> Locker & Restroom Facilities</li>
                  <li><Check className="feature-icon" /> 24/7 Expert Support</li>
                  <li><Check className="feature-icon" /> 20 Days Freezing Option</li>
                </ul>
                
                <Link to="/contact" className={`btn ${element.recommended ? 'btn-primary' : 'btn-outline'} w-100`}>
                  Join Now
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
