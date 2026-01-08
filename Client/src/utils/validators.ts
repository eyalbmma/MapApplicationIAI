/**
 * Validates polygon name (non-empty)
 */
export function validatePolygonName(name: string): string | null {
  if (!name || name.trim().length === 0) {
    return 'Name is required';
  }
  return null;
}

/**
 * Validates polygon points (at least 3 points)
 */
export function validatePolygonPoints(pointsCount: number): string | null {
  if (pointsCount < 3) {
    return 'Polygon must have at least 3 points';
  }
  return null;
}

/**
 * Validates object name (non-empty)
 */
export function validateObjectName(name: string): string | null {
  if (!name || name.trim().length === 0) {
    return 'Name is required';
  }
  return null;
}
