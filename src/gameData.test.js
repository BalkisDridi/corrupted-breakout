import assert from 'node:assert/strict'
import test from 'node:test'
import {
  BRICK_COUNT,
  GRID_COLUMNS,
  GRID_ROWS,
  PIXEL_ART,
  SECTORS,
  breakBrick,
  createWall,
  getBrickCollisionSide,
} from './gameData.js'

test('creates a complete 16 by 8 wall with coordinates for every block', () => {
  const wall = createWall()

  assert.equal(BRICK_COUNT, 128)
  assert.equal(wall.length, GRID_COLUMNS * GRID_ROWS)
  assert.deepEqual(wall[0], { id: 0, row: 0, column: 0, alive: true })
  assert.deepEqual(wall.at(-1), { id: 127, row: 7, column: 15, alive: true })
})

test('breaking a block reveals one pixel and cannot remove it twice', () => {
  const wall = createWall()

  assert.equal(breakBrick(wall, 34), BRICK_COUNT - 1)
  assert.equal(wall[34].alive, false)
  assert.equal(breakBrick(wall, 34), BRICK_COUNT - 1)
  assert.equal(breakBrick(wall, -1), BRICK_COUNT - 1)
})

test('brick collisions reflect from the nearest edge and ignore misses', () => {
  const bounds = { x: 10, y: 10, width: 20, height: 10 }

  assert.equal(getBrickCollisionSide({ x: 5, y: 15 }, bounds), 'left')
  assert.equal(getBrickCollisionSide({ x: 35, y: 15 }, bounds), 'right')
  assert.equal(getBrickCollisionSide({ x: 20, y: 5 }, bounds), 'top')
  assert.equal(getBrickCollisionSide({ x: 20, y: 25 }, bounds), 'bottom')
  assert.equal(getBrickCollisionSide({ x: 0, y: 0 }, bounds), null)
})

test('pixel art covers the full sector wall', () => {
  assert.equal(PIXEL_ART.length, GRID_ROWS)
  assert.ok(PIXEL_ART.every((row) => row.length === GRID_COLUMNS))
})

test('archive records advance through the historical timeline to 2046', () => {
  assert.deepEqual(SECTORS.map(({ year }) => year), [1969, 1989, 2003, 2024, 2046])
  assert.ok(SECTORS.every(({ title, event, detail, source }) => title && event && detail && source))
})
