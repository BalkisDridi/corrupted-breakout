import { useEffect, useRef, useState } from 'react'
import {
  BRICK_COUNT,
  GRID_COLUMNS,
  GRID_ROWS,
  PIXEL_ART,
  PIXEL_COLORS,
  SECTORS,
  breakBrick,
  createWall,
  getBrickCollisionSide,
} from './gameData'
import './App.css'

const WIDTH = 960
const HEIGHT = 500
const PADDLE_Y = 455
const PADDLE_WIDTH = 112
const BRICK_WIDTH = 52
const BRICK_HEIGHT = 21
const BRICK_GAP_X = 6
const BRICK_GAP_Y = 6
const BRICK_LEFT = 19
const BRICK_TOP = 76
const ROW_COLORS = ['#fc718d', '#fb936f', '#ffb46f', '#e7ca78', '#a8d994', '#71d5c1', '#79b9ef', '#ad91f0']

function drawGame(ctx, world, sector) {
  ctx.clearRect(0, 0, WIDTH, HEIGHT)
  ctx.fillStyle = '#09131b'
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  const glow = ctx.createRadialGradient(WIDTH / 2, 220, 10, WIDTH / 2, 220, 520)
  glow.addColorStop(0, '#142431')
  glow.addColorStop(1, '#09131b')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  for (let column = 0; column < GRID_COLUMNS; column += 1) {
    for (let row = 0; row < GRID_ROWS; row += 1) {
      const artColor = PIXEL_COLORS[Number(PIXEL_ART[row][column])]
      if (artColor) {
        ctx.fillStyle = artColor
        ctx.globalAlpha = 0.9
        ctx.fillRect(
          BRICK_LEFT + column * (BRICK_WIDTH + BRICK_GAP_X),
          BRICK_TOP + row * (BRICK_HEIGHT + BRICK_GAP_Y),
          BRICK_WIDTH,
          BRICK_HEIGHT,
        )
        ctx.globalAlpha = 1
      }
    }
  }

  ctx.font = '11px "IBM Plex Mono", monospace'
  ctx.fillStyle = '#6f8b9b'
  ctx.fillText(`SECTOR ${String(sector.year).slice(-2)} // ${sector.event.toUpperCase()}`, 20, 35)
  ctx.fillStyle = '#29404e'
  ctx.fillText('16 × 8 CORRUPTED DATA WALL', WIDTH - 245, 35)
  ctx.strokeStyle = '#1c303c'
  ctx.beginPath()
  ctx.moveTo(20, 48)
  ctx.lineTo(WIDTH - 20, 48)
  ctx.stroke()

  world.bricks.forEach((brick) => {
    if (!brick.alive) return
    const x = BRICK_LEFT + brick.column * (BRICK_WIDTH + BRICK_GAP_X)
    const y = BRICK_TOP + brick.row * (BRICK_HEIGHT + BRICK_GAP_Y)
    ctx.fillStyle = ROW_COLORS[brick.row]
    ctx.globalAlpha = 0.88
    ctx.fillRect(x, y, BRICK_WIDTH, BRICK_HEIGHT)
    ctx.fillStyle = '#ffffff'
    ctx.globalAlpha = 0.17
    ctx.fillRect(x + 2, y + 2, BRICK_WIDTH - 4, 2)
    ctx.globalAlpha = 1
  })

  ctx.fillStyle = '#172d38'
  ctx.fillRect(0, 426, WIDTH, 1)
  ctx.fillStyle = '#8de8d1'
  ctx.shadowColor = '#8de8d1'
  ctx.shadowBlur = 16
  ctx.fillRect(world.paddleX - PADDLE_WIDTH / 2, PADDLE_Y, PADDLE_WIDTH, 8)
  ctx.shadowBlur = 0

  ctx.beginPath()
  ctx.arc(world.ball.x, world.ball.y, 7, 0, Math.PI * 2)
  ctx.fillStyle = '#f2fbff'
  ctx.shadowColor = '#80dfff'
  ctx.shadowBlur = 18
  ctx.fill()
  ctx.shadowBlur = 0

  ctx.fillStyle = '#405b68'
  ctx.font = '10px "IBM Plex Mono", monospace'
  ctx.fillText('MOVE WITH ← → OR TRACKPAD', 20, 480)
  ctx.textAlign = 'right'
  ctx.fillText('SIGNAL FRAGMENT // 0x' + sector.year.toString(16).toUpperCase(), WIDTH - 20, 480)
  ctx.textAlign = 'left'
}

function App() {
  const canvasRef = useRef(null)
  const [initialWorld] = useState(() => ({
    bricks: createWall(),
    ball: { x: WIDTH / 2, y: 409, vx: 3.2, vy: -4.4 },
    paddleX: WIDTH / 2,
    lives: 3,
    left: BRICK_COUNT,
    score: 0,
    keys: { left: false, right: false },
    completionHandled: false,
  }))
  const worldRef = useRef(initialWorld)
  const statusRef = useRef('ready')
  const [sectorIndex, setSectorIndex] = useState(0)
  const [gameState, setGameState] = useState('ready')
  const [bricksLeft, setBricksLeft] = useState(BRICK_COUNT)
  const [lives, setLives] = useState(3)
  const [score, setScore] = useState(0)
  const [recovered, setRecovered] = useState([])
  const sector = SECTORS[sectorIndex]

  function setStatus(nextStatus) {
    statusRef.current = nextStatus
    setGameState(nextStatus)
  }

  function startSector(index = sectorIndex) {
    const world = worldRef.current
    world.bricks = createWall()
    world.ball = { x: WIDTH / 2, y: 409, vx: 3.2, vy: -4.4 }
    world.paddleX = WIDTH / 2
    world.lives = 3
    world.left = BRICK_COUNT
    world.completionHandled = false
    setSectorIndex(index)
    setBricksLeft(BRICK_COUNT)
    setLives(3)
    setStatus('playing')
  }

  function handleCanvasPointer(event) {
    const bounds = event.currentTarget.getBoundingClientRect()
    const world = worldRef.current
    world.paddleX = Math.max(
      PADDLE_WIDTH / 2,
      Math.min(WIDTH - PADDLE_WIDTH / 2, ((event.clientX - bounds.left) / bounds.width) * WIDTH),
    )
  }

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (['ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault()
      if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') worldRef.current.keys.left = true
      if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') worldRef.current.keys.right = true
    }
    const handleKeyUp = (event) => {
      if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') worldRef.current.keys.left = false
      if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') worldRef.current.keys.right = false
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let frameId
    let previousTime = 0
    const world = worldRef.current

    const animate = (time) => {
      const delta = Math.min((time - previousTime) / 16.67 || 1, 2)
      previousTime = time

      if (statusRef.current === 'playing') {
        if (world.keys.left) world.paddleX -= 7 * delta
        if (world.keys.right) world.paddleX += 7 * delta
        world.paddleX = Math.max(PADDLE_WIDTH / 2, Math.min(WIDTH - PADDLE_WIDTH / 2, world.paddleX))

        const ball = world.ball
        ball.x += ball.vx * delta
        ball.y += ball.vy * delta
        if (ball.x < 12 || ball.x > WIDTH - 12) ball.vx *= -1
        if (ball.y < 58) ball.vy = Math.abs(ball.vy)

        for (const brick of world.bricks) {
          if (!brick.alive) continue
          const x = BRICK_LEFT + brick.column * (BRICK_WIDTH + BRICK_GAP_X)
          const y = BRICK_TOP + brick.row * (BRICK_HEIGHT + BRICK_GAP_Y)
          const collisionSide = getBrickCollisionSide(ball, {
            x,
            y,
            width: BRICK_WIDTH,
            height: BRICK_HEIGHT,
          })
          if (collisionSide) {
            world.left = breakBrick(world.bricks, brick.id)
            if (collisionSide === 'left') {
              ball.x = x - 7
              ball.vx = -Math.abs(ball.vx)
            } else if (collisionSide === 'right') {
              ball.x = x + BRICK_WIDTH + 7
              ball.vx = Math.abs(ball.vx)
            } else if (collisionSide === 'top') {
              ball.y = y - 7
              ball.vy = -Math.abs(ball.vy)
            } else {
              ball.y = y + BRICK_HEIGHT + 7
              ball.vy = Math.abs(ball.vy)
            }
            world.score += 100
            setBricksLeft(world.left)
            setScore(world.score)
            break
          }
        }

        if (
          ball.vy > 0 &&
          ball.y + 7 >= PADDLE_Y &&
          ball.y < PADDLE_Y + 14 &&
          ball.x >= world.paddleX - PADDLE_WIDTH / 2 &&
          ball.x <= world.paddleX + PADDLE_WIDTH / 2
        ) {
          const offset = (ball.x - world.paddleX) / (PADDLE_WIDTH / 2)
          ball.vy = -Math.abs(ball.vy)
          ball.vx = offset * 4.5
          ball.y = PADDLE_Y - 8
        }

        if (ball.y > HEIGHT + 8) {
          world.lives -= 1
          setLives(world.lives)
          if (world.lives === 0) {
            setStatus('lost')
          } else {
            world.ball = { x: world.paddleX, y: 409, vx: 3.2, vy: -4.4 }
          }
        }

        if (world.left === 0 && !world.completionHandled) {
          world.completionHandled = true
          setRecovered((previous) => previous.includes(sectorIndex) ? previous : [...previous, sectorIndex])
          setStatus('cleared')
        }
      }

      drawGame(ctx, world, SECTORS[sectorIndex])
      frameId = window.requestAnimationFrame(animate)
    }

    frameId = window.requestAnimationFrame(animate)
    return () => window.cancelAnimationFrame(frameId)
  }, [sectorIndex])

  const nextIndex = sectorIndex + 1

  return (
    <main className="archive-shell">
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="Humanity Archive home">
          <span className="mark-icon" aria-hidden="true">H</span>
          <span>HUMANITY<span className="wordmark-light">ARCHIVE</span></span>
        </a>
        <div className="network-status"><span className="status-dot" />ARCHIVE NETWORK ONLINE</div>
        <div className="topbar-date">CITY NODE 07 <span>·</span> 2046</div>
      </header>

      <section className="intro" id="top">
        <div className="eyebrow"><span className="eyebrow-line" /> A HISTORY WORTH SAVING <span className="eyebrow-line" /></div>
        <h1>BREAK THE WALLS.<br /><span>BRING US BACK.</span></h1>
        <p>It’s 2046. The archive is corrupted. Shatter the data walls, recover our past, and remind the future what it means to be human.</p>
        <div className="intro-coordinates">ARCHIVE CORE // 37°33'59.0"N 126°58'41.0"E</div>
      </section>

      <section className="timeline-section" aria-label="Historical timeline">
        <div className="timeline-heading"><span>RECOVERED TIMELINE</span><span>{recovered.length} / {SECTORS.length} RECORDS</span></div>
        <div className="timeline">
          {SECTORS.map((item, index) => {
            const isRecovered = recovered.includes(index)
            const isCurrent = index === sectorIndex
            return (
              <div className={`timeline-stop ${isRecovered ? 'is-recovered' : ''} ${isCurrent ? 'is-current' : ''}`} key={item.year}>
                <span className="timeline-dot" style={{ '--stop-color': item.accent }} />
                <span className="timeline-year">{item.year}</span>
                <span className="timeline-label">{isRecovered ? 'RECOVERED' : isCurrent ? 'BREACHING' : 'LOCKED'}</span>
              </div>
            )
          })}
        </div>
      </section>

      <section className="mission-layout" aria-label="Archive breach mission">
        <div className="game-panel">
          <div className="panel-heading">
            <div><span className="panel-kicker">ACTIVE BREACH</span><h2>{sector.title}</h2></div>
            <div className="sector-chip" style={{ '--sector-color': sector.accent }}>SECTOR {String(sector.year).slice(-2)}</div>
          </div>
          <div className="game-frame">
            <canvas
              ref={canvasRef}
              width={WIDTH}
              height={HEIGHT}
              onPointerMove={handleCanvasPointer}
              aria-label={`Brick breaker game: ${bricksLeft} corrupted data blocks remain`}
            />
            {gameState !== 'playing' && (
              <div className="game-overlay">
                <div className="overlay-icon">{gameState === 'cleared' ? '✦' : gameState === 'lost' ? '↻' : '▶'}</div>
                <h3>{gameState === 'cleared' ? 'RECORD RECOVERED' : gameState === 'lost' ? 'SIGNAL LOST' : 'READY TO BREACH?'}</h3>
                <p>{gameState === 'cleared' ? 'A fragment of humanity is safe again.' : gameState === 'lost' ? 'The archive is still waiting. Take another run.' : 'Break through the 128 corrupted blocks to reveal what’s underneath.'}</p>
                {gameState === 'cleared' ? (
                  nextIndex < SECTORS.length ? (
                    <button className="action-button" onClick={() => startSector(nextIndex)}>BREACH {SECTORS[nextIndex].year} <span>→</span></button>
                  ) : (
                    <div className="complete-tag">ALL RECORDS RESTORED</div>
                  )
                ) : (
                  <button className="action-button" onClick={() => startSector(sectorIndex)}>{gameState === 'lost' ? 'RETRY SECTOR' : 'START BREACH'} <span>→</span></button>
                )}
              </div>
            )}
          </div>
          <div className="game-stats">
            <div><span className="stat-label">DATA BLOCKS</span><span className="stat-value">{String(bricksLeft).padStart(3, '0')}<small> / 128</small></span></div>
            <div><span className="stat-label">ARCHIVE POINTS</span><span className="stat-value">{String(score).padStart(6, '0')}</span></div>
            <div><span className="stat-label">LIVES LEFT</span><span className="life-pips" aria-label={`${lives} lives left`}>{[0, 1, 2].map((life) => <span className={life < lives ? 'life-pip' : 'life-pip spent'} key={life} />)}</span></div>
          </div>
        </div>

        <aside className="record-panel">
          <div className="record-topline"><span>ARCHIVE RECORD</span><span className={recovered.includes(sectorIndex) ? 'record-status unlocked' : 'record-status'}>{recovered.includes(sectorIndex) ? 'DECRYPTED' : 'ENCRYPTED'}</span></div>
          <div className="record-year" style={{ '--sector-color': sector.accent }}>{sector.year}</div>
          <div className="record-event">{sector.event}</div>
          <div className={`record-copy ${!recovered.includes(sectorIndex) ? 'is-hidden' : ''}`}>
            {recovered.includes(sectorIndex) ? sector.detail : 'This record is buried beneath the corrupted data wall. Break through to recover the story.'}
          </div>
          <div className="record-source"><span>◈</span>{recovered.includes(sectorIndex) ? sector.source : 'SOURCE // ACCESS DENIED'}</div>
          <div className="record-divider" />
          <div className="mission-meta">
            <div><span>MISSION</span><strong>{String(sectorIndex + 1).padStart(2, '0')} <i>/ {String(SECTORS.length).padStart(2, '0')}</i></strong></div>
            <div><span>ARCHIVE INTEGRITY</span><strong className="integrity-value">{Math.round((recovered.length / SECTORS.length) * 100)}<i>%</i></strong></div>
          </div>
          <div className="archive-quote"><span>“</span>We are what we remember.</div>
          <div className="quote-attribution">— ARCHIVE KEEPER, 2046</div>
        </aside>
      </section>

      <footer className="footer">
        <span>HUMANITY ARCHIVE <span className="footer-separator">/</span> BREAK THE WALLS</span>
        <span>THE PAST IS NOT LOST. IT’S JUST BURIED.</span>
        <span>← → MOVE <i>·</i> TRACKPAD SUPPORTED</span>
      </footer>
    </main>
  )
}

export default App
