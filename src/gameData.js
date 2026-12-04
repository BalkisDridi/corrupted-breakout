export const GRID_COLUMNS = 16
export const GRID_ROWS = 8
export const BRICK_COUNT = GRID_COLUMNS * GRID_ROWS

export const SECTORS = [
  {
    year: 1969,
    title: 'One small step',
    event: 'Apollo 11 lands on the Moon',
    detail:
      'On July 20, humanity watched a bootprint appear in lunar dust. The first step beyond our home became a promise to keep exploring.',
    source: 'NASA · Apollo 11 mission transcript',
    accent: '#ffc86b',
  },
  {
    year: 1989,
    title: 'A wall comes down',
    event: 'The Berlin Wall opens',
    detail:
      'On November 9, people crossed freely through Berlin for the first time in decades. A border built to divide became a gathering place.',
    source: 'Berlin Wall Foundation · contemporary accounts',
    accent: '#ff7a91',
  },
  {
    year: 2003,
    title: 'The book of life',
    event: 'The Human Genome Project is completed',
    detail:
      'Researchers published a working sequence of the human genome, opening a new chapter in the study of our shared biological heritage.',
    source: 'National Human Genome Research Institute',
    accent: '#78e6c3',
  },
  {
    year: 2024,
    title: 'A world in common',
    event: 'The AI Seoul Summit adopts the Seoul Declaration',
    detail:
      'Researchers and public leaders agreed to work together on safe, innovative, and inclusive artificial intelligence.',
    source: 'UK Government · Seoul Declaration',
    accent: '#75baff',
  },
  {
    year: 2046,
    title: 'The last archive',
    event: 'Humanity Archive goes dark',
    detail:
      'A fictional future transmission from the last surviving archive. Its keepers left one instruction: recover every story, and remember who we were.',
    source: 'Humanity Archive · recovered transmission',
    accent: '#d99bff',
  },
]

export function createWall() {
  return Array.from({ length: BRICK_COUNT }, (_, id) => ({
    id,
    row: Math.floor(id / GRID_COLUMNS),
    column: id % GRID_COLUMNS,
    alive: true,
  }))
}

export function breakBrick(wall, brickId) {
  const brick = wall.find((candidate) => candidate.id === brickId)
  if (!brick || !brick.alive) return wall.filter((candidate) => candidate.alive).length
  brick.alive = false
  return wall.filter((candidate) => candidate.alive).length
}

export function getBrickCollisionSide(ball, bounds, radius = 7) {
  const { x, y, width, height } = bounds
  if (
    ball.x + radius <= x ||
    ball.x - radius >= x + width ||
    ball.y + radius <= y ||
    ball.y - radius >= y + height
  ) {
    return null
  }

  const overlapLeft = ball.x + radius - x
  const overlapRight = x + width - (ball.x - radius)
  const overlapTop = ball.y + radius - y
  const overlapBottom = y + height - (ball.y - radius)

  if (Math.min(overlapLeft, overlapRight) < Math.min(overlapTop, overlapBottom)) {
    return overlapLeft < overlapRight ? 'left' : 'right'
  }
  return overlapTop < overlapBottom ? 'top' : 'bottom'
}

export const PIXEL_ART = [
  '.......11.......',
  '......1221......',
  '.....122221.....',
  '....12222221....',
  '....12222221....',
  '.....122221.....',
  '......1221......',
  '...3333333333...',
]

export const PIXEL_COLORS = {
  1: '#ffe9a3',
  2: '#ffad64',
  3: '#a66b68',
}
