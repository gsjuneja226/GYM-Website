import axios from "axios";
import React, { useState } from "react";
import { ClipLoader } from "react-spinners";
import { toast } from "react-toastify";
import "./Contact.css";

const Contact = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [currentWeight, setCurrentWeight] = useState("");
  const [goalWeight, setGoalWeight] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMail = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:4000" : "")}/send/mail`,
        {
          name,
          email,
          currentWeight,
          goalWeight,
          message,
        },
        {
          withCredentials: true,
          headers: { "Content-Type": "application/json" },
        }
      );
      setName("");
      setEmail("");
      setCurrentWeight("");
      setGoalWeight("");
      setMessage("");
      toast.success(data.message);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      toast.error(error.response?.data?.message || "An error occurred");
    }
  };

  return (
    <section id="contact" className="section contact-section">
      <div className="container">
        <h2 className="section-title">Get In <span className="highlight">Touch</span></h2>
        <p className="section-subtitle">Ready to start your journey or have questions? Send us a message and we'll get back to you shortly.</p>
        
        <div className="contact-wrapper glass-card">
          <div className="contact-info">
            <h3>Contact Information</h3>
            <p>Fill up the form and our Team will get back to you within 24 hours.</p>
            
            <div className="info-item">
              <i className="fas fa-phone"></i>
              <span>+91 12345 67890</span>
            </div>
            <div className="info-item">
              <i className="fas fa-envelope"></i>
              <span>support@eliteedge.com</span>
            </div>
            <div className="info-item">
              <i className="fas fa-map-marker-alt"></i>
              <span>123 Fitness Street, Gym City, IN</span>
            </div>
          </div>
          
          <form onSubmit={sendMail} className="contact-form">
            <div className="input-group">
              <label>Full Name</label>
              <input
                type="text"
                className="input-field"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                required
              />
            </div>
            
            <div className="input-group">
              <label>Email Address</label>
              <input
                type="email"
                className="input-field"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                required
              />
            </div>
            
            <div style={{ display: 'flex', gap: '15px' }}>
              <div className="input-group" style={{ flex: 1 }}>
                <label>Current Weight (kg)</label>
                <input
                  type="number"
                  className="input-field"
                  value={currentWeight}
                  onChange={(e) => setCurrentWeight(e.target.value)}
                  placeholder="e.g. 80"
                />
              </div>
              <div className="input-group" style={{ flex: 1 }}>
                <label>Goal Weight (kg)</label>
                <input
                  type="number"
                  className="input-field"
                  value={goalWeight}
                  onChange={(e) => setGoalWeight(e.target.value)}
                  placeholder="e.g. 70"
                />
              </div>
            </div>
            
            <div className="input-group">
              <label>Message</label>
              <textarea
                className="input-field"
                rows="5"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can we help you?"
                required
              ></textarea>
            </div>
            
            <button
              type="submit"
              className="btn btn-primary w-100"
              disabled={loading}
              style={{ display: "flex", gap: "10px" }}
            >
              {loading && <ClipLoader size={20} color="white" />}
              {loading ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
