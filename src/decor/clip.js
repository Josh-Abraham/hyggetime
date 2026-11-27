// Even-odd test of whether a frame point lies inside a polygon of [x, y] points
export const pointInPolygon = ({ x, y }, polygon) => polygon.reduce((inside, [x1, y1], i) => {
  const [x2, y2] = polygon[(i + polygon.length - 1) % polygon.length];
  const crosses = (y1 > y) !== (y2 > y) && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1;
  return crosses ? !inside : inside;
}, false);

// CSS clip-path for the prop's <img>, from a polygon in frame coordinates. Undoes the prop's CSS
// transform (centre translate, rotate, skew, flip, squash) so the points land in the image's own box, in percent.
export const clipPath = (item, polygon, frameAspect) => {
  const radians = (item.rotate * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const flipped = item.flip ? -1 : 1;
  const skew = Math.tan((item.skew * Math.PI) / 180);
  const points = polygon.map(([px, py]) => {
    const dx = px - item.at[0];
    const dy = (py - item.at[1]) / frameAspect;
    const skewedX = dx * cos + dy * sin;
    const localX = skewedX * flipped;
    const localY = -dx * sin + dy * cos - skewedX * skew;
    const x = (localX / item.width + 0.5) * 100;
    const y = ((localY * item.asset.aspect) / (item.width * item.squash) + 0.5) * 100;
    return `${x.toFixed(3)}% ${y.toFixed(3)}%`;
  });
  return `polygon(${points.join(', ')})`;
};
