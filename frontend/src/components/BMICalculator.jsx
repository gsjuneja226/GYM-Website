import React, { useState } from "react";
import { toast } from "react-toastify";
import "./BMICalculator.css";

const BMICalculator = () => {
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [gender, setGender] = useState("");
  const [bmi, setBmi] = useState(null);

  const calculateBMI = (e) => {
    e.preventDefault();

    if (!height || !weight || !gender) {
      toast.error("Please enter valid height, weight and gender.");
      return;
    }

    const heightInMeters = height / 100;
    const bmiValue = (weight / (heightInMeters * heightInMeters)).toFixed(2);
    setBmi(bmiValue);

    if (bmiValue < 18.5) {
      toast.warning("You are underweight. Consider seeking advice from a healthcare provider.");
    } else if (bmiValue >= 18.5 && bmiValue < 24.9) {
      toast.success("You have normal weight. Keep maintaining a healthy lifestyle.");
    } else if (bmiValue >= 25 && bmiValue < 29.9) {
      toast.warning("You are overweight. Consider seeking advice from a healthcare provider.");
    } else {
      toast.error("You are in the obese range. It is recommended to seek advice from a specialist.");
    }
  };

  return (
    <section id="bmi" className="section bmi-section">
      <div className="container bmi-container">
        <div className="bmi-form-wrapper glass-card">
          <h2>BMI <span className="highlight">Calculator</span></h2>
          <p className="bmi-subtitle">Calculate your Body Mass Index to determine your fitness baseline.</p>
          
          <form onSubmit={calculateBMI} className="bmi-form">
            <div className="input-group">
              <label>Height (cm)</label>
              <input
                type="number"
                className="input-field"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="Enter height in cm"
                required
              />
            </div>
            
            <div className="input-group">
              <label>Weight (kg)</label>
              <input
                type="number"
                className="input-field"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="Enter weight in kg"
                required
              />
            </div>
            
            <div className="input-group">
              <label>Gender</label>
              <select
                className="input-field"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                required
              >
                <option value="" disabled>Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            
            <button type="submit" className="btn btn-primary w-100">Calculate BMI</button>
            
            {bmi && (
              <div className="bmi-result">
                <h3>Your BMI: <span>{bmi}</span></h3>
              </div>
            )}
          </form>
        </div>
        
        <div className="bmi-image-wrapper">
          <img src="/bmi.jpg" alt="Fitness Measurement" className="bmi-image" loading="lazy" />
        </div>
      </div>
    </section>
  );
};

export default BMICalculator;
