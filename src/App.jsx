

import React, { useEffect, useState, useRef } from 'react';

const App = () => {
  const roadWidth = 300;
  const carWidth = 50;
  const winTime = 60;

  const [carLeft, setCarLeft] = useState(125);
  const [obstacleTop, setObstacleTop] = useState(0);
  const [obstacleLeft, setObstacleLeft] = useState(Math.floor(Math.random() * (roadWidth - carWidth)));
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => Number(localStorage.getItem("highScore") || 0));
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [speed, setSpeed] = useState(100);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [nightMode, setNightMode] = useState(false);

  const collisionSound = useRef(new Audio('https://www.fesliyanstudios.com/play-mp3/387'));
  const intervalRef = useRef(null);
  const timerRef = useRef(null);

  // Arrow keys + touch control
  useEffect(() => {
    const handleKey = (e) => {
      if (gameOver || won) return;
      if (e.key === 'ArrowLeft' && carLeft > 0) {
        setCarLeft(prev => prev - 25);
      } else if (e.key === 'ArrowRight' && carLeft < roadWidth - carWidth) {
        setCarLeft(prev => prev + 25);
      }
    };

    const handleTouch = (e) => {
      if (gameOver || won) return;
      const middle = window.innerWidth / 2;
      const touchX = e.touches[0].clientX;
      if (touchX < middle && carLeft > 0) {
        setCarLeft(prev => prev - 25);
      } else if (touchX >= middle && carLeft < roadWidth - carWidth) {
        setCarLeft(prev => prev + 25);
      }
    };

    window.addEventListener('keydown', handleKey);
    window.addEventListener('touchstart', handleTouch);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('touchstart', handleTouch);
    };
  }, [carLeft, gameOver, won]);

  // Obstacle movement
  useEffect(() => {
    if (gameOver || won) return;
    intervalRef.current = setInterval(() => {
      setObstacleTop(prev => {
        if (prev >= 400) {
          setScore(s => s + 1);
          setObstacleLeft(Math.floor(Math.random() * (roadWidth - carWidth)));
          return 0;
        }
        return prev + 10;
      });
    }, speed);
    return () => clearInterval(intervalRef.current);
  }, [obstacleTop, speed, gameOver, won]);

  // Timer & win logic
  useEffect(() => {
    if (gameOver || won) return;
    timerRef.current = setInterval(() => {
      setTimeElapsed(t => {
        const newTime = t + 1;
        if (newTime >= winTime) {
          setWon(true);
          clearInterval(timerRef.current);
          clearInterval(intervalRef.current);
        }
        if (speed > 30) setSpeed(s => s - 1);
        return newTime;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [gameOver, won]);

  // Collision
  useEffect(() => {
    if (
      obstacleTop + 30 >= 370 &&
      obstacleLeft < carLeft + carWidth &&
      obstacleLeft + 50 > carLeft
    ) {
      collisionSound.current.play();
      setGameOver(true);
      clearInterval(timerRef.current);
      clearInterval(intervalRef.current);
      if (score > highScore) {
        localStorage.setItem("highScore", score);
        setHighScore(score);
      }
    }
  }, [obstacleTop, obstacleLeft, carLeft]);

  // Restart game
  const restart = () => {
    setCarLeft(125);
    setObstacleTop(0);
    setObstacleLeft(Math.floor(Math.random() * (roadWidth - carWidth)));
    setScore(0);
    setTimeElapsed(0);
    setSpeed(100);
    setGameOver(false);
    setWon(false);
  };

  // Toggle night mode
  const toggleNight = () => setNightMode(!nightMode);

  return (
    <div style={{ ...styles.container, background: nightMode ? '#0b0b0b' : '#dff9fb', color: nightMode ? '#f5f6fa' : '#2c3e50' }}>
      <h1>🚗 Car Game</h1>
      <button style={styles.button} onClick={toggleNight}>{nightMode ? "☀ Day Mode" : "🌙 Night Mode"}</button>
      <div style={{ ...styles.gameBox, background: nightMode ? '#111' : '#333' }}>
        <div style={{ ...styles.car, left: carLeft, backgroundColor: nightMode ? '#718093' : '#e84118' }} />
        <div style={{ ...styles.obstacle, top: obstacleTop, left: obstacleLeft }} />
        {(gameOver || won) && (
          <div style={styles.overlay}>
            <h2>{won ? "🏁 You Win!" : "💥 Game Over"}</h2>
            <p>Score: {score}</p>
            <p>Time: {timeElapsed}s</p>
            <p>🏆 High Score: {highScore}</p>
            <button style={styles.button} onClick={restart}>Restart</button>
          </div>
        )}
      </div>
      <h3>Score: {score} | Time: {timeElapsed}s | 🏆 High Score: {highScore}</h3>
      <p>Use ⬅ ➡ keys or tap screen to move</p>
    </div>
  );
};

const styles = {
  container: {
    fontFamily: 'sans-serif',
    textAlign: 'center',
    padding: 20,
    minHeight: '100vh',
  },
  gameBox: {
    position: 'relative',
    width: 300,
    height: 400,
    margin: '20px auto',
    overflow: 'hidden',
    borderRadius: 10,
    border: '3px solid #444',
  },
  car: {
    position: 'absolute',
    bottom: 0,
    width: 50,
    height: 30,
    borderRadius: 8,
    boxShadow: '0 0 5px black inset',
  },
  obstacle: {
    position: 'absolute',
    width: 50,
    height: 30,
    backgroundColor: '#fbc531',
    borderRadius: 5,
    border: '1px solid #e1b12c',
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'rgba(0,0,0,0.85)',
    color: '#fff',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    padding: '10px 20px',
    margin: '10px',
    fontSize: 16,
    border: 'none',
    borderRadius: 5,
    backgroundColor: '#00a8ff',
    color: '#fff',
    cursor: 'pointer',
  },
};

export default App;
