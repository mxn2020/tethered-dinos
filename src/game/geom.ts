export function gapEdges(x: number, gap: number): { left: number; right: number } {
  const half = gap * 0.5;
  return { left: x - half, right: x + half };
}

export function circleHitsRect(
  cx: number,
  cy: number,
  cr: number,
  x: number,
  y: number,
  w: number,
  h: number,
): boolean {
  if (w <= 0 || h <= 0) {
    return false;
  }
  let nx = cx;
  if (nx < x) {
    nx = x;
  }
  const farX = x + w;
  if (nx > farX) {
    nx = farX;
  }
  let ny = cy;
  if (ny < y) {
    ny = y;
  }
  const farY = y + h;
  if (ny > farY) {
    ny = farY;
  }
  const dx = cx - nx;
  const dy = cy - ny;
  return dx * dx + dy * dy < cr * cr;
}
