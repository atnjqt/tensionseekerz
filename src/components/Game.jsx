import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useIsMobile } from '../hooks/useIsMobile'
import logoImg from '../assets/tensionseekerz.png'
import opponentImg from '../assets/hotsauce-flevorful.png'

// Desktop constants (horizontal: ball goes left-right)
const DESKTOP = {
  WIDTH: 800,
  HEIGHT: 600,
  PLAYER_W: 60,
  PLAYER_H: 60,
  OPPONENT_W: 50,
  OPPONENT_H: 58,
}

const BALL_SIZE = 20
const PLAYER_SPEED = 8
const INITIAL_BALL_SPEED = 5
const MOBILE_BALL_SPEED = 8
const SPEED_INCREMENT = 0.3

function Game({ onGameOver }) {
  const isMobile = useIsMobile()
  const containerRef = useRef(null)
  const dimsRef = useRef(DESKTOP)

  // Measure actual container size
  const getDims = useCallback(() => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect()
      return {
        WIDTH: rect.width,
        HEIGHT: rect.height,
        PLAYER_W: 60,
        PLAYER_H: 60,
        OPPONENT_W: 50,
        OPPONENT_H: 50,
      }
    }
    return DESKTOP
  }, [])

  // Player position: on desktop = Y (vertical), on mobile = X (horizontal)
  const [playerPos, setPlayerPos] = useState(() => {
    if (isMobile) return 150 // will be centered on mount
    return DESKTOP.HEIGHT / 2 - 30
  })
  const [ball, setBall] = useState(() => ({
    x: (isMobile ? 180 : DESKTOP.WIDTH / 2) - BALL_SIZE / 2,
    y: (isMobile ? 300 : DESKTOP.HEIGHT / 2) - BALL_SIZE / 2,
    vx: isMobile ? 3 : INITIAL_BALL_SPEED,
    vy: isMobile ? -MOBILE_BALL_SPEED : 3,
  }))
  const [opponentPos, setOpponentPos] = useState(() => {
    if (isMobile) return 150
    return DESKTOP.HEIGHT / 2 - 25
  })
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [ready, setReady] = useState(false)

  const keysPressed = useRef({})
  const touchTarget = useRef(null) // target position player should move toward
  const isTouching = useRef(false) // whether finger/mouse is currently down
  const gameLoopRef = useRef(null)
  const ballRef = useRef(ball)
  const playerPosRef = useRef(playerPos)
  const opponentPosRef = useRef(opponentPos)
  const scoreRef = useRef(score)
  const livesRef = useRef(lives)
  const speedMultiplier = useRef(1)
  const isMobileRef = useRef(isMobile)

  // Keep refs in sync
  useEffect(() => { ballRef.current = ball }, [ball])
  useEffect(() => { playerPosRef.current = playerPos }, [playerPos])
  useEffect(() => { opponentPosRef.current = opponentPos }, [opponentPos])
  useEffect(() => { scoreRef.current = score }, [score])
  useEffect(() => { livesRef.current = lives }, [lives])
  useEffect(() => { isMobileRef.current = isMobile }, [isMobile])

  // On mount: measure container and initialize positions
  useEffect(() => {
    if (!containerRef.current) return
    const d = getDims()
    dimsRef.current = d

    if (isMobile) {
      setPlayerPos(d.WIDTH / 2 - d.PLAYER_W / 2)
      setOpponentPos(d.WIDTH / 2 - d.OPPONENT_W / 2)
      setBall({
        x: d.WIDTH / 2 - BALL_SIZE / 2,
        y: d.HEIGHT / 2 - BALL_SIZE / 2,
        vx: 3,
        vy: -MOBILE_BALL_SPEED,
      })
    } else {
      setPlayerPos(d.HEIGHT / 2 - d.PLAYER_H / 2)
      setOpponentPos(d.HEIGHT / 2 - d.OPPONENT_H / 2)
      setBall({
        x: d.WIDTH / 2 - BALL_SIZE / 2,
        y: d.HEIGHT / 2 - BALL_SIZE / 2,
        vx: INITIAL_BALL_SPEED,
        vy: 3,
      })
    }
    setReady(true)
  }, [isMobile, getDims])

  // Keyboard handlers (desktop)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 's', 'a', 'd'].includes(e.key)) {
        e.preventDefault()
        keysPressed.current[e.key] = true
      }
    }
    const handleKeyUp = (e) => {
      keysPressed.current[e.key] = false
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  // Touch/click handlers (works on both mobile and desktop)
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // Get the relevant coordinate based on orientation
    // Mobile (vertical): we want X position
    // Desktop (horizontal): we want Y position
    const getTarget = (e) => {
      const rect = container.getBoundingClientRect()
      const point = e.touches ? e.touches[0] : e
      if (isMobileRef.current) {
        return point.clientX - rect.left
      } else {
        return point.clientY - rect.top
      }
    }

    const handleTouchStart = (e) => {
      e.preventDefault()
      isTouching.current = true
      touchTarget.current = getTarget(e)
    }
    const handleTouchMove = (e) => {
      e.preventDefault()
      if (isTouching.current) {
        touchTarget.current = getTarget(e)
      }
    }
    const handleTouchEnd = (e) => {
      e.preventDefault()
      isTouching.current = false
      // Keep touchTarget set so player finishes moving to last position
    }
    const handleMouseDown = (e) => {
      isTouching.current = true
      touchTarget.current = getTarget(e)
    }
    const handleMouseMove = (e) => {
      if (isTouching.current && e.buttons > 0) {
        touchTarget.current = getTarget(e)
      }
    }
    const handleMouseUp = () => {
      isTouching.current = false
      // Keep touchTarget set so player finishes moving to last position
    }

    container.addEventListener('touchstart', handleTouchStart, { passive: false })
    container.addEventListener('touchmove', handleTouchMove, { passive: false })
    container.addEventListener('touchend', handleTouchEnd, { passive: false })
    container.addEventListener('mousedown', handleMouseDown)
    container.addEventListener('mousemove', handleMouseMove)
    container.addEventListener('mouseup', handleMouseUp)

    return () => {
      container.removeEventListener('touchstart', handleTouchStart)
      container.removeEventListener('touchmove', handleTouchMove)
      container.removeEventListener('touchend', handleTouchEnd)
      container.removeEventListener('mousedown', handleMouseDown)
      container.removeEventListener('mousemove', handleMouseMove)
      container.removeEventListener('mouseup', handleMouseUp)
    }
  }, [])  // No dependency on isMobile - works for both

  const resetBall = useCallback((direction = 1) => {
    const angle = (Math.random() - 0.5) * 2
    const baseSpeed = isMobileRef.current ? MOBILE_BALL_SPEED : INITIAL_BALL_SPEED
    const speed = baseSpeed * speedMultiplier.current
    const d = dimsRef.current
    if (isMobileRef.current) {
      return {
        x: d.WIDTH / 2 - BALL_SIZE / 2,
        y: d.HEIGHT / 2 - BALL_SIZE / 2,
        vx: speed * angle * 0.6,
        vy: speed * direction,
      }
    }
    return {
      x: d.WIDTH / 2 - BALL_SIZE / 2,
      y: d.HEIGHT / 2 - BALL_SIZE / 2,
      vx: speed * direction,
      vy: speed * angle * 0.6,
    }
  }, [])

  // Game loop
  useEffect(() => {
    if (!ready) return

    const gameLoop = () => {
      const mobile = isMobileRef.current
      const d = dimsRef.current

      // Move player
      setPlayerPos((prev) => {
        const target = touchTarget.current
        const mobile = isMobileRef.current
        const maxPos = mobile ? d.WIDTH - d.PLAYER_W : d.HEIGHT - d.PLAYER_H
        const playerSize = mobile ? d.PLAYER_W : d.PLAYER_H

        // Touch/click — snap directly to finger/cursor position
        if (target !== null) {
          const desired = Math.max(0, Math.min(maxPos, target - playerSize / 2))
          // If finger is up and we've arrived, clear target
          if (!isTouching.current) touchTarget.current = null
          return desired
        }

        // Keyboard fallback (gradual movement)
        let newPos = prev
        if (mobile) {
          if (keysPressed.current['ArrowLeft'] || keysPressed.current['a']) {
            newPos = Math.max(0, prev - PLAYER_SPEED)
          }
          if (keysPressed.current['ArrowRight'] || keysPressed.current['d']) {
            newPos = Math.min(maxPos, prev + PLAYER_SPEED)
          }
        } else {
          if (keysPressed.current['ArrowUp'] || keysPressed.current['w']) {
            newPos = Math.max(0, prev - PLAYER_SPEED)
          }
          if (keysPressed.current['ArrowDown'] || keysPressed.current['s']) {
            newPos = Math.min(maxPos, prev + PLAYER_SPEED)
          }
        }
        return newPos
      })

      // Move ball
      setBall((prev) => {
        let { x, y, vx, vy } = prev
        let newX = x + vx
        let newY = y + vy

        if (mobile) {
          // --- MOBILE / VERTICAL MODE ---
          // Left/right wall collision
          if (newX <= 0) { newX = 0; vx = -vx }
          if (newX >= d.WIDTH - BALL_SIZE) { newX = d.WIDTH - BALL_SIZE; vx = -vx }

          // Player paddle collision (bottom)
          const playerTop = d.HEIGHT - 30 - d.PLAYER_H
          const pX = playerPosRef.current
          if (
            vy > 0 &&
            newY + BALL_SIZE >= playerTop &&
            newY <= playerTop + d.PLAYER_H &&
            newX + BALL_SIZE >= pX &&
            newX <= pX + d.PLAYER_W
          ) {
            const hitPos = (newX + BALL_SIZE / 2 - pX) / d.PLAYER_W
            const angle = (hitPos - 0.5) * Math.PI * 0.6
            const speed = Math.sqrt(vx * vx + vy * vy) + SPEED_INCREMENT
            vx = speed * Math.sin(angle)
            vy = -(Math.abs(speed * Math.cos(angle)))
            newY = playerTop - BALL_SIZE - 1
            setScore((s) => {
              const newScore = s + 1
              if (newScore % 5 === 0) speedMultiplier.current += 0.1
              return newScore
            })
          }

          // Opponent paddle collision (top)
          const opponentBottom = 30 + d.OPPONENT_H
          const oX = opponentPosRef.current
          if (
            vy < 0 &&
            newY <= opponentBottom &&
            newY + BALL_SIZE >= 30 &&
            newX + BALL_SIZE >= oX &&
            newX <= oX + d.OPPONENT_W
          ) {
            const hitPos = (newX + BALL_SIZE / 2 - oX) / d.OPPONENT_W
            const angle = (hitPos - 0.5) * Math.PI * 0.6
            const speed = Math.sqrt(vx * vx + vy * vy) + SPEED_INCREMENT
            vx = speed * Math.sin(angle)
            vy = Math.abs(speed * Math.cos(angle))
            newY = opponentBottom + 1
          }

          // Ball past player (bottom) - lose life
          if (newY > d.HEIGHT) {
            setLives((l) => {
              const newLives = l - 1
              if (newLives <= 0) onGameOver(scoreRef.current)
              return newLives
            })
            return resetBall(-1)
          }

          // Ball past opponent (top) - bonus
          if (newY + BALL_SIZE < 0) {
            setScore((s) => s + 2)
            return resetBall(1)
          }
        } else {
          // --- DESKTOP / HORIZONTAL MODE ---
          // Top/bottom wall collision
          if (newY <= 0) { newY = 0; vy = -vy }
          if (newY >= d.HEIGHT - BALL_SIZE) { newY = d.HEIGHT - BALL_SIZE; vy = -vy }

          // Player paddle collision (left side)
          const playerLeft = 30
          const pY = playerPosRef.current
          if (
            vx < 0 &&
            newX <= playerLeft + d.PLAYER_W &&
            newX + BALL_SIZE >= playerLeft &&
            newY + BALL_SIZE >= pY &&
            newY <= pY + d.PLAYER_H
          ) {
            const hitPos = (newY + BALL_SIZE / 2 - pY) / d.PLAYER_H
            const angle = (hitPos - 0.5) * Math.PI * 0.6
            const speed = Math.sqrt(vx * vx + vy * vy) + SPEED_INCREMENT
            vx = Math.abs(speed * Math.cos(angle))
            vy = speed * Math.sin(angle)
            newX = playerLeft + d.PLAYER_W + 1
            setScore((s) => {
              const newScore = s + 1
              if (newScore % 5 === 0) speedMultiplier.current += 0.1
              return newScore
            })
          }

          // Opponent paddle collision (right side)
          const opponentLeft = d.WIDTH - 30 - d.OPPONENT_W
          const oY = opponentPosRef.current
          if (
            vx > 0 &&
            newX + BALL_SIZE >= opponentLeft &&
            newX <= opponentLeft + d.OPPONENT_W &&
            newY + BALL_SIZE >= oY &&
            newY <= oY + d.OPPONENT_H
          ) {
            const hitPos = (newY + BALL_SIZE / 2 - oY) / d.OPPONENT_H
            const angle = (hitPos - 0.5) * Math.PI * 0.6
            const speed = Math.sqrt(vx * vx + vy * vy) + SPEED_INCREMENT
            vx = -(Math.abs(speed * Math.cos(angle)))
            vy = speed * Math.sin(angle)
            newX = opponentLeft - BALL_SIZE - 1
          }

          // Ball goes past player (left)
          if (newX + BALL_SIZE < 0) {
            setLives((l) => {
              const newLives = l - 1
              if (newLives <= 0) onGameOver(scoreRef.current)
              return newLives
            })
            return resetBall(1)
          }

          // Ball goes past opponent (right)
          if (newX > d.WIDTH) {
            setScore((s) => s + 2)
            return resetBall(-1)
          }
        }

        return { x: newX, y: newY, vx, vy }
      })

      // Move opponent AI
      setOpponentPos((prev) => {
        const b = ballRef.current
        const d = dimsRef.current
        const aiSpeed = 4 + speedMultiplier.current

        if (isMobileRef.current) {
          const targetX = b.x + BALL_SIZE / 2 - d.OPPONENT_W / 2
          const diff = targetX - prev
          if (Math.abs(diff) < aiSpeed) return Math.max(0, Math.min(d.WIDTH - d.OPPONENT_W, targetX))
          return Math.max(0, Math.min(d.WIDTH - d.OPPONENT_W, prev + (diff > 0 ? aiSpeed : -aiSpeed) * 0.85))
        } else {
          const targetY = b.y + BALL_SIZE / 2 - d.OPPONENT_H / 2
          const diff = targetY - prev
          if (Math.abs(diff) < aiSpeed) return targetY
          return prev + (diff > 0 ? aiSpeed : -aiSpeed) * 0.85
        }
      })

      gameLoopRef.current = requestAnimationFrame(gameLoop)
    }

    gameLoopRef.current = requestAnimationFrame(gameLoop)

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current)
      }
    }
  }, [ready, onGameOver, resetBall])

  // Render - Mobile (vertical)
  if (isMobile) {
    return (
      <div
        className="game-container game-container--mobile"
        ref={containerRef}
        tabIndex={0}
      >
        <div className="score-display">{score}</div>
        <div className="lives-display">{'\ud83c\udfbe'.repeat(lives)}</div>

        <div className="court-net court-net--horizontal"></div>

        {/* Opponent (top) */}
        <div
          className="opponent"
          style={{ left: opponentPos, top: 30 }}
        >
          <img src={opponentImg} alt="Fl\u00eavorful" />
        </div>

        {/* Ball */}
        <div
          className="ball"
          style={{ left: ball.x, top: ball.y }}
        ></div>

        {/* Player (bottom) */}
        <div
          className="player"
          style={{ left: playerPos, bottom: 30 }}
        >
          <img src={logoImg} alt="Player" />
        </div>

        <div className="touch-hint">Tap &amp; hold to move</div>
      </div>
    )
  }

  // Render - Desktop (horizontal)
  return (
    <div className="game-container" ref={containerRef} tabIndex={0}>
      <div className="score-display">{score}</div>
      <div className="lives-display">{'\ud83c\udfbe'.repeat(lives)}</div>

      <div className="court-net"></div>

      {/* Player (left side) */}
      <div
        className="player"
        style={{ left: 30, top: playerPos }}
      >
        <img src={logoImg} alt="Player" />
      </div>

      {/* Ball */}
      <div
        className="ball"
        style={{ left: ball.x, top: ball.y }}
      ></div>

      {/* Opponent (right side) */}
      <div
        className="opponent"
        style={{ right: 30, top: opponentPos }}
      >
        <img src={opponentImg} alt="Fl\u00eavorful" />
      </div>
    </div>
  )
}

export default Game
