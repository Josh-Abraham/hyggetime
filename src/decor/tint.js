export const isTintHex = (value) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);

export const tintFilterId = (hex) => `decor-tint-${hex.slice(1).toLowerCase()}`;

export const tintMatrix = (hex) => {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  return `${r} 0 0 0 0  0 ${g} 0 0 0  0 0 ${b} 0 0  0 0 0 1 0`;
};
