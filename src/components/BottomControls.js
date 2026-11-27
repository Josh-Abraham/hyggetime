import React from 'react';
import PropTypes from 'prop-types';
import IconButton from './IconButton';
import SeekBar from './SeekBar';
import { BaubleIcon, BookmarkIcon, DropIcon, PauseIcon, PlayIcon, WaveIcon } from './icons';
import { getThumbnailUrl } from '../utils/youtube';
import './BottomControls.scss';

const summarize = (names) => {
  if (!names.length) return 'Add sounds';
  return `${names.length} ${names.length === 1 ? 'sound' : 'sounds'}`;
};

const BottomControls = ({
  visible, player, sceneName, sceneUrl, ambientSounds, playing,
  weatherAvailable, decorAvailable, effectLabel, decorLabel, onOpenGallery, onOpenSounds, onOpenEffects, onOpenDecor,
  onSaveMix, onTogglePlay,
}) => {
  const thumbnail = getThumbnailUrl(sceneUrl);

  return (
    <div className={`bottom-controls ${visible ? 'visible' : 'hidden'}`}>
      <div className="dock">
        <SeekBar player={player} />

        <div className="dock-row">
          <button className="dock-card" onClick={onOpenGallery} title="Change scene">
            <span className="dock-thumb">{thumbnail && <img src={thumbnail} alt="" />}</span>
            <span className="dock-text">
              <small>Scene</small>
              <strong>{sceneName || 'Choose a scene'}</strong>
            </span>
          </button>

          <button className="dock-card" onClick={onOpenSounds} title="Ambient sounds">
            <span className={`dock-thumb dock-icon ${ambientSounds.length ? 'active' : ''}`}>
              <WaveIcon width={20} height={20} />
            </span>
            <span className="dock-text">
              <small>Ambient sounds</small>
              <strong>{summarize(ambientSounds)}</strong>
            </span>
          </button>

          {weatherAvailable && (
            <button className="dock-card" onClick={onOpenEffects} title="Weather">
              <span className={`dock-thumb dock-icon ${effectLabel ? 'active' : ''}`}>
                <DropIcon width={20} height={20} />
              </span>
              <span className="dock-text">
                <small>Weather</small>
                <strong>{effectLabel || 'Add weather'}</strong>
              </span>
            </button>
          )}

          {decorAvailable && (
            <button className="dock-card" onClick={onOpenDecor} title="Decor">
              <span className={`dock-thumb dock-icon ${decorLabel ? 'active' : ''}`}>
                <BaubleIcon width={20} height={20} />
              </span>
              <span className="dock-text">
                <small>Decor</small>
                <strong>{decorLabel || 'Add decor'}</strong>
              </span>
            </button>
          )}

          <IconButton title="Save this mix" onClick={onSaveMix}><BookmarkIcon /></IconButton>

          <button
            className="play-button"
            onClick={onTogglePlay}
            aria-label={playing ? 'Pause' : 'Play'}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>
        </div>
      </div>
    </div>
  );
};

BottomControls.propTypes = {
  visible: PropTypes.bool.isRequired,
  player: PropTypes.shape({ current: PropTypes.object }).isRequired,
  sceneName: PropTypes.string,
  sceneUrl: PropTypes.string,
  ambientSounds: PropTypes.arrayOf(PropTypes.string).isRequired,
  playing: PropTypes.bool.isRequired,
  weatherAvailable: PropTypes.bool,
  decorAvailable: PropTypes.bool,
  effectLabel: PropTypes.string,
  decorLabel: PropTypes.string,
  onOpenGallery: PropTypes.func.isRequired,
  onOpenSounds: PropTypes.func.isRequired,
  onOpenEffects: PropTypes.func,
  onOpenDecor: PropTypes.func,
  onSaveMix: PropTypes.func.isRequired,
  onTogglePlay: PropTypes.func.isRequired,
};

export default BottomControls;
