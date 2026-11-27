import { getDecorAsset } from './decorAssets';
import { decorTypes, isDecorType } from './sceneDecor';

import { isTintHex } from './tint';

const GRADE_KEYS = ['saturate', 'brightness', 'contrast', 'sepia', 'tint'];

const mergeGrades = (sceneGrade, itemGrade) => {
  const merged = { ...sceneGrade, ...itemGrade };
  return Object.keys(merged).length ? merged : null;
};

// The scene's own name for a decor set, since each scene's sets hold different props
export const decorLabel = (sceneConfig, decorId) => sceneConfig.labels?.[decorId] ?? decorTypes[decorId].label;

// Turns (scene config, chosen decor id) into what DecorLayer draws, or null when that scene
// doesn't offer it
export const resolveDecor = (sceneConfig, decorId) => {
  if (!isDecorType(decorId) || !sceneConfig?.offer.includes(decorId)) return null;
  const items = (sceneConfig.items[decorId] || [])
    .map((item) => ({
      id: item.id,
      asset: getDecorAsset(item.asset),
      at: item.at,
      width: item.width,
      rotate: item.rotate ?? 0,
      skew: item.skew ?? 0,
      flip: !!item.flip,
      squash: item.squash ?? 1,
      grade: mergeGrades(sceneConfig.grade, item.grade),
      glow: item.glow ?? 1,
      glowSize: item.glowSize,
      clip: item.clip || null,
    }))
    .filter((item) => item.asset);
  if (!items.length) return null;
  return {
    id: decorId,
    label: decorLabel(sceneConfig, decorId),
    items,
    pixieDust: sceneConfig.pixieDust?.[decorId] ?? null,
    aspect: sceneConfig.aspect || 16 / 9,
  };
};

const inUnitRange = (n) => typeof n === 'number' && n >= 0 && n <= 1;

// Dev-only sanity checks so a typo in sceneDecor.js shows up in the console, not as a missing prop
export const validateSceneDecor = (configs, sceneUrls) => {
  Object.entries(configs).forEach(([name, config]) => {
    const warn = (message) => console.warn(`[decor] "${name}": ${message}`);
    if (!sceneUrls[name]) warn('is not a scene in scenes.js');
    if (!config.offer?.length) warn('offers no decor');
    const warnUnknownGradeKeys = (grade, where) => {
      Object.keys(grade || {}).filter((key) => !GRADE_KEYS.includes(key))
        .forEach((key) => warn(`${where} grade has unknown key "${key}" (allowed: ${GRADE_KEYS.join(', ')})`));
      if (grade?.tint !== undefined && !isTintHex(grade.tint)) warn(`${where} grade tint must be a '#rrggbb' hex string`);
    };
    warnUnknownGradeKeys(config.grade, 'scene');
    Object.entries(config.pixieDust || {}).forEach(([id, { band }]) => {
      if (!config.offer?.includes(id)) warn(`pixieDust is set for "${id}" which the scene does not offer`);
      const [top, bottom] = band || [];
      if (!(band?.length === 2 && inUnitRange(top) && inUnitRange(bottom) && top < bottom)) {
        warn(`pixieDust "${id}" needs band: [top, bottom] with 0 <= top < bottom <= 1`);
      }
    });
    (config.offer || []).forEach((id) => {
      if (!isDecorType(id)) warn(`offers unknown decor "${id}"`);
      const items = config.items?.[id] || [];
      if (!items.length) warn(`offers "${id}" but has no items for it`);
      if (!config.labels?.[id]) warn(`offers "${id}" but gives it no name in labels`);
      items.forEach((item) => {
        if (!getDecorAsset(item.asset)) warn(`item "${item.id}" uses unknown asset "${item.asset}"`);
        if (!(item.at?.length === 2 && item.at.every(inUnitRange))) warn(`item "${item.id}" needs at: [x, y] between 0 and 1`);
        if (!inUnitRange(item.width) || !item.width) warn(`item "${item.id}" needs a width between 0 and 1`);
        warnUnknownGradeKeys(item.grade, `item "${item.id}"`);
        if (item.glow !== undefined && !inUnitRange(item.glow)) warn(`item "${item.id}" needs a glow between 0 and 1`);
        if (item.squash !== undefined && !(Number.isFinite(item.squash) && item.squash > 0)) warn(`item "${item.id}" needs a squash above 0`);
        if (item.glowSize !== undefined && !(inUnitRange(item.glowSize) && item.glowSize)) warn(`item "${item.id}" needs a glowSize between 0 and 1`);
        const validClip = item.clip === undefined
          || (Array.isArray(item.clip) && item.clip.length >= 3
            && item.clip.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)));
        if (!validClip) warn(`item "${item.id}" needs clip: at least 3 [x, y] number points`);
      });
    });
  });
};
