export function getLevel(totalPoints: number): number {
  return Math.floor(Math.max(totalPoints, 0) / 100) + 1;
}

export function getPointsInCurrentLevel(totalPoints: number): number {
  return Math.max(totalPoints, 0) % 100;
}

export function getPointsToNextLevel(totalPoints: number): number {
  return 100 - getPointsInCurrentLevel(totalPoints);
}

export function getLevelProgressPercent(totalPoints: number): number {
  return getPointsInCurrentLevel(totalPoints);
}
