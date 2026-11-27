import React, { useState } from 'react';
import PropTypes from 'prop-types';
import usePrefersReducedMotion from '../effects/usePrefersReducedMotion';
import { gradeFilter } from '../effects/resolveEffect';
import { bulbPosition } from './bulbPosition';
import { clipPath, pointInPolygon } from './clip';
import PixieDust from './PixieDust';
import { isTintHex, tintFilterId, tintMatrix } from './tint';
import './decor.scss';

const GLOW_SIZE = 0.07;
const STEAM_WIDTH = 2;
const STEAM_WISPS = 3;

// Varied by index so the lights twinkle out of step without any randomness between renders
const TWINKLE_SHAPES = ['decor-twinkle-a', 'decor-twinkle-b', 'decor-twinkle-c'];
// Integer hash to 0-1, so neighbouring bulbs get unrelated timings instead of steps of one pattern
const unitHash = (a, b, salt) => {
  let h = Math.imul(a + 1, 0x9e3779b1) ^ Math.imul(b + 1, 0x85ebca6b) ^ Math.imul(salt, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h ^= h >>> 13;
  return (h >>> 0) / 0x100000000;
};
const twinkleTiming = (bulbIndex, itemIndex) => {
  const duration = 1.6 + unitHash(bulbIndex, itemIndex, 1) * 3;
  return {
    duration,
    delay: -unitHash(bulbIndex, itemIndex, 2) * duration,
    shape: TWINKLE_SHAPES[Math.floor(unitHash(bulbIndex, itemIndex, 3) * TWINKLE_SHAPES.length)],
  };
};

const validTint = (item) => (isTintHex(item.grade?.tint) ? item.grade.tint.toLowerCase() : null);

const propFilter = (item) => {
  if (!item.grade) return undefined;
  const { tint, ...grade } = item.grade;
  const base = gradeFilter(grade);
  const hex = validTint(item);
  return hex ? `${base} url(#${tintFilterId(hex)})` : base;
};

// One prop and the glows over its bulbs. Glows are siblings of the image, not children, so the
// image's rotation and flip never touch them. Nothing shows until the image has loaded.
const DecorItem = ({ item, itemIndex, frameAspect, visible, twinkle }) => {
  // Glow-only assets (no src) are lights laid straight onto the video, e.g. wrapped round a real tree
  const [loaded, setLoaded] = useState(!item.asset.src);
  const shown = visible && loaded;
  const opacity = shown ? 1 : 0;
  const transform = `translate(-50%, -50%) rotate(${item.rotate}deg) skewY(${item.skew}deg) scale(${item.flip ? -1 : 1}, ${item.squash})`;

  return (
    <>
      {item.asset.src && <img
        className="decor-image"
        src={item.asset.src}
        alt=""
        draggable={false}
        onLoad={() => setLoaded(true)}
        style={{
          left: `${item.at[0] * 100}%`,
          top: `${item.at[1] * 100}%`,
          width: `${item.width * 100}%`,
          aspectRatio: item.asset.aspect,
          transform,
          opacity,
          clipPath: item.clip ? clipPath(item, item.clip, frameAspect) : undefined,
          '--decor-grade': propFilter(item),
        }}
      />}
      {item.asset.bulbs.map((bulb, bulbIndex) => {
        const position = bulbPosition(item, bulb, frameAspect);
        if (item.clip && !pointInPolygon(position, item.clip)) return null;
        const { duration, delay, shape } = twinkleTiming(bulbIndex, itemIndex);
        return (
          <div
            key={bulbIndex}
            className={`decor-glow ${twinkle ? 'twinkling' : ''}`}
            style={{
              left: `${position.x * 100}%`,
              top: `${position.y * 100}%`,
              width: `${item.width * (item.glowSize ?? item.asset.glowSize ?? GLOW_SIZE) * 100}%`,
              opacity,
              transitionDelay: shown ? `${((bulbIndex * 41) % 20) * 60}ms` : '0ms',
              '--hue': bulb.hue,
              '--glow': item.glow,
              '--twinkle': shape,
              '--duration': `${duration}s`,
              '--delay': `${delay}s`,
            }}
          />
        );
      })}
      {(item.asset.steam ?? []).map((mouth, steamIndex) => {
        const position = bulbPosition(item, mouth, frameAspect);
        if (item.clip && !pointInPolygon(position, item.clip)) return null;
        return (
          <div
            key={`steam-${steamIndex}`}
            className={`decor-steam ${twinkle ? 'rising' : ''}`}
            style={{
              left: `${position.x * 100}%`,
              top: `${position.y * 100}%`,
              width: `${item.width * STEAM_WIDTH * 100}%`,
              opacity,
            }}
          >
            {Array.from({ length: STEAM_WISPS }, (_, wispIndex) => (
              <span key={wispIndex} className="decor-steam-wisp" />
            ))}
          </div>
        );
      })}
    </>
  );
};

DecorItem.propTypes = {
  item: PropTypes.object.isRequired,
  itemIndex: PropTypes.number.isRequired,
  frameAspect: PropTypes.number.isRequired,
  visible: PropTypes.bool.isRequired,
  twinkle: PropTypes.bool.isRequired,
};

// Props drawn over the video in 0-1 coordinates of the video frame (see sceneDecor.js). The frame
// div must stay free of opacity, transform and filter: they would isolate it and the glows'
// screen blend would no longer reach the video behind.
const DecorLayer = ({ decor, rect, visible, playing }) => {
  const reducedMotion = usePrefersReducedMotion();
  if (!decor || !rect) return null;

  const { frame } = rect;
  const tints = [...new Set(decor.items.map(validTint).filter(Boolean))];
  return (
    <div
      className={`decor-frame ${playing ? '' : 'paused'}`}
      style={{
        left: frame.x, top: frame.y, width: frame.w, height: frame.h,
      }}
    >
      {tints.length > 0 && (
        <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
          {tints.map((hex) => (
            <filter key={hex} id={tintFilterId(hex)} colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values={tintMatrix(hex)} />
            </filter>
          ))}
        </svg>
      )}
      {decor.items.map((item, itemIndex) => (
        <DecorItem
          key={item.id}
          item={item}
          itemIndex={itemIndex}
          frameAspect={frame.w / frame.h}
          visible={visible}
          twinkle={!reducedMotion}
        />
      ))}
      {decor.pixieDust && !reducedMotion && (
        <PixieDust
          w={frame.w}
          h={frame.h}
          band={decor.pixieDust.band}
          visible={visible}
          active={playing && visible}
        />
      )}
    </div>
  );
};

DecorLayer.propTypes = {
  decor: PropTypes.object,
  rect: PropTypes.object,
  visible: PropTypes.bool.isRequired,
  playing: PropTypes.bool.isRequired,
};

export default DecorLayer;
