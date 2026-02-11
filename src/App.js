import React, { useRef, useState, useEffect } from "react";

import * as tf from '@tensorflow/tfjs';
import * as handpose from "@tensorflow-models/handpose";
import * as fp from "fingerpose";
import Webcam from "react-webcam";
import "./App.css";
import { drawHand } from "./utilities";
import Game from "./Game.js"; // Import the new Cards component

import { VGesture, JGesture} from './Gestures.js'


import '@tensorflow/tfjs-backend-webgl';
tf.setBackend('webgl').then(() => {
  console.log('WebGL backend initialized successfully');
}).catch(error => {
  console.error('Failed to initialize WebGL backend:', error);
  // Fallback to CPU if WebGL fails
  tf.setBackend('cpu').then(() => {
    console.log('Fallback to CPU backend successful');
  });
});

function App() {
  
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);

  ///////// NEW STUFF ADDED STATE HOOK
  const [pose, setPose] = useState(null); //setPose updates the emoji variable
  const [modelLoaded, setModelLoaded] = useState(null);
  const [contentVisible, setContentVisible] = useState(false);
  const [gameState, setGameState] = useState('start'); // 'start', 'ready', 'countdown', 'playing', 'ended'
  const [playerName, setPlayerName] = useState('');
  const [countdown, setCountdown] = useState(3);
  const [score, setScore] = useState(0);
  const [leaderboard, setLeaderboard] = useState([]);
  ///////// NEW STUFF ADDED STATE HOOK

  const runHandpose = async () => {
    const net = await handpose.load();
    console.log("Handpose model loaded.");
    setModelLoaded(true);
    
    setTimeout(() => {
      setContentVisible(true);
    }, 500);
    
    setInterval(() => {
      detect(net);
    }, 10);
  };

  const detect = async (net) => {
    //Check if camera is ready
    if (
      typeof webcamRef.current !== "undefined" &&
      webcamRef.current !== null &&
      webcamRef.current.video.readyState === 4
    ) {
      const knownGestures = [VGesture, JGesture]

      //Setup webcam and canvas for thing
      const video = webcamRef.current.video;
      const videoWidth = webcamRef.current.video.videoWidth;
      const videoHeight = webcamRef.current.video.videoHeight;

      webcamRef.current.video.width = videoWidth;
      webcamRef.current.video.height = videoHeight;

      canvasRef.current.width = videoWidth;
      canvasRef.current.height = videoHeight;

      const hand = await net.estimateHands(video);

      //if valid hand, set var "pose" to what it detects as the max confidence
      if (hand.length > 0) {
        const GE = new fp.GestureEstimator(knownGestures);
        const gesture = await GE.estimate(hand[0].landmarks, 4);
        if (gesture.gestures !== undefined && gesture.gestures.length > 0) {

          const confidence = gesture.gestures.map(
            (prediction) => prediction.confidence
          );
          const maxConfidence = confidence.indexOf(
            Math.max.apply(null, confidence)
          );
          console.log(gesture.gestures[maxConfidence].name);
          var detectedpose = gesture.gestures[maxConfidence].name
          setPose(detectedpose);
        }
      }

      // Draw mesh
      const ctx = canvasRef.current.getContext("2d");
      drawHand(hand, ctx);
    }
  };
  // Load leaderboard from localStorage
useEffect(() => {
  const savedLeaderboard = localStorage.getItem('vj-leaderboard');
  if (savedLeaderboard) {
    setLeaderboard(JSON.parse(savedLeaderboard));
  }
}, []);

// Save score to leaderboard
const saveScore = (name, finalScore) => {
  const newEntry = {
    name: name,
    score: finalScore,
    date: new Date().toISOString()
  };
  
  const updatedLeaderboard = [...leaderboard, newEntry]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10); // Keep top 10
  
  setLeaderboard(updatedLeaderboard);
  localStorage.setItem('vj-leaderboard', JSON.stringify(updatedLeaderboard));
};

  // Handle countdown timer
  useEffect(() => {
    if (gameState === 'countdown' && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (gameState === 'countdown' && countdown === 0) {
      setGameState('playing');
    }
  }, [gameState, countdown]);

  // Handle game score updates
  const handleScoreUpdate = (newScore) => {
    setScore(newScore);
  };

  // Handle game end
  const handleGameEnd = () => {
    saveScore(playerName, score);
    setGameState('ended');
  };

  useEffect(()=>{runHandpose()},[runHandpose]);
  useEffect(()=>{
    if (pose) {
      console.log(`Pose detected: ${pose}`)
    }
  }, [pose]);
  useEffect(() => {
    if (gameState === 'ready') {
      runHandpose();
    }
  }, [gameState]);

  const handleReset = () => {
    console.log("Reset triggered");
  };

  return (
    <div className="App">
      {/* Start Screen */}
      {gameState === 'start' && (
        <div className="screen start-screen">
          <h1>V-J Counter Game</h1>
          <div className="start-form">
            <input
              type="text"
              placeholder="Enter your name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              maxLength={20}
            />
            <button 
              onClick={() => playerName.trim() && setGameState('ready')}
              disabled={!playerName.trim()}
            >
              Start
            </button>
          </div>
        </div>
      )}
  
      {/* Ready Screen - Model Loading */}
      {gameState === 'ready' && (
        <div className="screen ready-screen">
          {!modelLoaded ? (
            <div className="loading-screen">
              <div className="loading-content">
                <div className="loading-spinner"></div>
                <p>Model is warming up... (est. 30s)</p>
              </div>
            </div>
          ) : (
            <div className="ready-popup">
              <h2>Ready, {playerName}?</h2>
              <p>Do V then J gestures as many times as you can in 15 seconds!</p>
              <button onClick={() => {
                setCountdown(3);
                setGameState('countdown');
              }}>
                Begin!
              </button>
            </div>
          )}
        </div>
      )}
  
      {/* Countdown Screen */}
      {gameState === 'countdown' && (
        <div className="screen countdown-screen">
          <div className="countdown-number">
            {countdown > 0 ? countdown : 'GO!'}
          </div>
        </div>
      )}
  
      {/* Game Screen */}
      {gameState === 'playing' && (
        <div className={`app-content ${contentVisible ? 'visible' : ''}`}>
          <Game 
            poseDetected={pose} 
            onScoreUpdate={handleScoreUpdate}
            onGameEnd={handleGameEnd}
          />
          
          <header className="App-header">
            <div className="points"></div>
            <div className="webcamAndCanvas">
              <Webcam 
                ref={webcamRef}
                className="webcam mirrored"
              />
              <canvas
                ref={canvasRef}
                className="canvas mirrored"
              />
            </div>
            <div className="pose-text">
              {pose ? (
                <p>{pose}!</p>
              ) : (
                <p>No pose detected!</p>
              )}
            </div>
          </header>
        </div>
      )}
  
      {/* End Screen */}
      {gameState === 'ended' && (
        <div className="screen end-screen">
          <div className="end-popup">
            <h2>Time's Up!</h2>
            <p className="final-score">Your Score: {score}</p>
            
            <div className="leaderboard">
              <h3>Leaderboard</h3>
              <ol>
                {leaderboard.map((entry, index) => (
                  <li key={index} className={entry.name === playerName && entry.score === score ? 'current-player' : ''}>
                    <span className="rank">#{index + 1}</span>
                    <span className="name">{entry.name}</span>
                    <span className="score">{entry.score}</span>
                  </li>
                ))}
              </ol>
            </div>
            
            <button onClick={() => {
              setGameState('start');
              setPlayerName('');
              setScore(0);
              setCountdown(3);
            }}>
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
