// Where a bulb of a placed prop lands in the video frame, as fractions of the frame (0-1).
// Mirrors the prop's CSS transform: flip and squash first, then skew, then rotate clockwise about the prop's centre.
// frameAspect is frame width / height; the prop's own height follows from its asset's aspect.
export const bulbPosition = (item, bulb, frameAspect) => {
  const radians = (item.rotate * Math.PI) / 180;
  const flipped = item.flip ? -1 : 1;
  const dx = (bulb.x - 0.5) * item.width * flipped;
  const dy = ((bulb.y - 0.5) * item.width * item.squash) / item.asset.aspect + dx * Math.tan((item.skew * Math.PI) / 180);
  return {
    x: item.at[0] + dx * Math.cos(radians) - dy * Math.sin(radians),
    y: item.at[1] + (dx * Math.sin(radians) + dy * Math.cos(radians)) * frameAspect,
  };
};
