import React from "react";
import "./WorkoutSessions.css";

const WorkoutSessions = () => {
  return (
    <section id="workout-sessions" className="section workout-sessions">
      <div className="container">
        <h2 className="section-title">Top <span className="highlight">Workout</span> Sessions</h2>
        <p className="section-subtitle">
          Experience world-class training programs designed to push your limits and maximize your potential.
        </p>

        <div className="workout-grid">
          <div className="workout-image-wrapper">
            <img src="/img5.jpg" alt="Intense Workout Session" className="workout-image" />
            <div className="workout-overlay">
              <h3>High Intensity</h3>
              <p>Burn fat and build muscle simultaneously</p>
            </div>
          </div>
          
          <div className="bootcamp-features">
            <div className="bootcamp-card glass-card">
              <h4>Strength & Conditioning</h4>
              <p>Build a solid foundation with our elite strength programs focused on progressive overload and functional movements.</p>
            </div>
            <div className="bootcamp-card glass-card">
              <h4>HIIT Bootcamps</h4>
              <p>Short, intense bursts of exercise followed by brief recovery periods to maximize cardiovascular fitness.</p>
            </div>
            <div className="bootcamp-card glass-card">
              <h4>Mobility & Recovery</h4>
              <p>Essential flexibility training to improve range of motion, prevent injuries, and enhance overall performance.</p>
            </div>
            <div className="bootcamp-card glass-card">
              <h4>Endurance Training</h4>
              <p>Push your stamina to the next level with specialized cardio protocols and athletic conditioning.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default WorkoutSessions;
