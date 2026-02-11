import React, { useState, useEffect } from 'react';

const Cards = ({ poseDetected }) => {
  // State to track card positions
  const [count, setCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [previousPose, setPreviousPose] = useState(null);
  const [expectingJ, setExpectingJ] = useState(false);
  
  useEffect(() => {
    if (poseDetected && poseDetected !== previousPose) {
      if (poseDetected === 'V') {
        setExpectingJ(true);
      } else if (poseDetected === 'J' && expectingJ) {
        setCount(count + 1);
        setExpectingJ(false);
      } else {
        setExpectingJ(false);
      }
      
      setPreviousPose(poseDetected);
    }
  }, [poseDetected, previousPose, expectingJ, count]);
  
  // Timer countdown
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [timeLeft]);
  // Calculate position classes based on current stat

  
  
  return (
    <div className="counter-container">
      <h1>Count: {count}</h1>
      <h2>Time Left: {timeLeft}s</h2>
      <p>{expectingJ ? 'Waiting for J pose...' : 'Do V pose to start'}</p>
    </div>
  );
};

export default Cards;