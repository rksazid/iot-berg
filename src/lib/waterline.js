// The dashboard draws contract value as an iceberg: what clients have paid is
// above the water, what they still owe is below.

export const BERG = [
  [0, 40], [13, 24], [21, 30], [39, 0], [53, 17], [63, 11], [83, 31], [100, 42],
  [93, 60], [77, 79], [59, 91], [47, 100], [30, 85], [11, 63],
]

function area(points) {
  let sum = 0
  points.forEach(([x, y], i) => {
    const [nextX, nextY] = points[(i + 1) % points.length]
    sum += x * nextY - nextX * y
  })
  return Math.abs(sum) / 2
}

/** The part of a shape above a horizontal line (smaller y is higher). */
export function above(points, line) {
  const kept = []
  points.forEach(([x, y], i) => {
    const [nextX, nextY] = points[(i + 1) % points.length]
    if (y <= line) kept.push([x, y])
    if (y <= line !== nextY <= line) kept.push([x + ((line - y) * (nextX - x)) / (nextY - y), line])
  })
  return kept
}

/** The height, 0 to 100, that leaves `share` of the iceberg's area above the water. */
export function waterlineFor(share) {
  const target = Math.min(1, Math.max(0, share)) * area(BERG)
  let low = 0
  let high = 100
  for (let step = 0; step < 30; step += 1) {
    const middle = (low + high) / 2
    if (area(above(BERG, middle)) < target) low = middle
    else high = middle
  }
  return (low + high) / 2
}
