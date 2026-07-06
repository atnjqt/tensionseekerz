import { useState } from 'react'
import StartScreen from './components/StartScreen'
import Game from './components/Game'
import logoImg from './assets/tensionseekerz.png'
import opponentImg from './assets/hotsauce-flevorful.png'
import './App.css'

function App() {
  const [gameState, setGameState] = useState('start') // 'start', 'playing', 'gameover'
  const [score, setScore] = useState(0)

  const handleStart = () => {
    setScore(0)
    setGameState('playing')
  }

  const handleGameOver = (finalScore) => {
    setScore(finalScore)
    setGameState('gameover')
  }

  return (
    <div className="app">
      <header className="app-header">
        <a className="brand-name" href="https://tensionseekerz.net/" target="_blank" rel="noopener noreferrer">
          tension seekerz
        </a>
        <button className="home-btn" onClick={() => setGameState('start')} title="Home">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
        </button>
      </header>

      <div className="app-content">
        {gameState === 'start' && <StartScreen onStart={handleStart} />}
        {gameState === 'playing' && <Game onGameOver={handleGameOver} />}
        {gameState === 'gameover' && (
          <div className="gameover-screen">
            <div className="gameover-logos">
              <img src={logoImg} alt="Tension Seekerz" className="gameover-logo" />
              <img src={opponentImg} alt="Flêvorful" className="gameover-logo gameover-logo--hot" />
            </div>
            <h1>Too Much Heat!</h1>
            <p className="final-score">Final Score: {score}</p>
            <p className="gameover-flavor">Flêvorful wins this round...</p>
            <button className="play-btn" onClick={handleStart}>
              Rematch!
            </button>
            <a href="https://tensionseekerz.net/" target="_blank" rel="noopener noreferrer" className="visit-link">
              Visit Tension Seekerz
            </a>
          </div>
      )}
      </div>

      <footer className="app-footer">
        <a href="https://tensionseekerz.net/" target="_blank" rel="noopener noreferrer">
          TensionSeekerz.net
        </a>{' '}
        &copy; 2026
      </footer>
    </div>
  )
}

export default App
