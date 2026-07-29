import React from "react";
import "./Gallery.css";

const Gallery = () => {
  const gallery = [
    "/img1.webp",
    "/img2.jpg",
    "/img3.jpg",
    "/img4.jpg",
    "/img7.jpg",
    "/img8.jpg",
    "/img5.jpg",
    "/img6.jpg",
  ];

  return (
    <section id="gallery" className="section gallery-section">
      <div className="container">
        <h2 className="section-title">Better Beats <span className="highlight">Best</span></h2>
        <p className="section-subtitle">Take a look at our state-of-the-art facility and our members crushing their goals.</p>
        
        <div className="gallery-grid">
          {gallery.map((imgSrc, index) => (
            <div key={index} className="gallery-item">
              <img src={imgSrc} alt={`Gym Gallery ${index + 1}`} loading="lazy" />
              <div className="gallery-overlay">
                <i className="fas fa-search-plus"></i>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Gallery;
