import React from 'react'
import { useIsMobile } from '../hooks/useIsMobile'
import logoImg from '../assets/tensionseekerz.png'
import opponentImg from '../assets/hotsauce-flevorful.png'

function StartScreen({ onStart }) {
  const isMobile = useIsMobile()

  return (
    <div className="start-screen">
      <div className="matchup">
        <div className="matchup-player">
          <img src={logoImg} alt="Tension Seekerz" className="matchup-logo" />
          <span className="matchup-name">Tension Seekerz</span>
        </div>
        <div className="matchup-vs">VS</div>
        <div className="matchup-opponent">
          <img src={opponentImg} alt="Flevorful" className="matchup-logo" />
          <span className="matchup-name matchup-name--hot">Flêvorful</span>
        </div>
      </div>
      <h1>Court on Fire</h1>
      <p>
        The Tension Seekerz must defend the court against the extreme heat of
        Flêvorful hot sauce! {isMobile
          ? 'Tap where you want the seeker to go and deflect the fireballs.'
          : 'Use arrow keys or click to move the seeker and deflect the fireballs.'
        } Can you handle the heat?
      </p>
      <button className="play-btn" onClick={onStart}>
        Bring the Heat!
      </button>
      <div className="controls-hint">
        {isMobile ? (
          <p>Tap or drag to move your player</p>
        ) : (
          <p><kbd>↑</kbd> <kbd>↓</kbd> Arrow keys or click to move</p>
        )}
      </div>
    </div>
  )
}

export default StartScreen
