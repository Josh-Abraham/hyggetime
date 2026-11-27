import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  canCombine, effectPresets, isLightPreset, joinEffect, splitEffect,
} from '../effects/presets';
import { CloseIcon } from './icons';
import './SoundMixer.scss';
import './EffectPicker.scss';

// Choose the weather, light and decor for the current scene. Which options appear (and where they
// render) is decided per scene: weather and light in effects/sceneEffects.js (the numbers behind each
// option live in presets.js), decor in decor/sceneDecor.js. Reuses the sound mixer's panel styling
// so the two feel like siblings.
//
// Each kind of option is a row with one pick. Weather and light layer, so golden hour can sit under
// falling leaves; a light that can't layer with the chosen weather (golden hour with rain) replaces
// it instead. Decor layers freely with both. A lone row closes the panel on pick.
const joinNames = (names, conjunction) => (names.length > 1
  ? `${names.slice(0, -1).join(', ')} ${conjunction} ${names.at(-1)}`
  : names[0]);
const sentenceCase = (text) => text[0].toUpperCase() + text.slice(1);

const EffectPicker = ({
  offer = [], decorOffer = [], decorLabelOf, current, decor = '', onSelect, onSelectDecor, onClose,
}) => {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const parts = splitEffect(current);
  const weather = parts.find((id) => !isLightPreset(id)) || '';
  const light = parts.find(isLightPreset) || '';

  const chooseWeather = (id) => {
    onSelect(light && (!id || canCombine(light, id)) ? joinEffect(id, light) : id);
  };
  const chooseLight = (id) => {
    onSelect(weather && (!id || canCombine(id, weather)) ? joinEffect(weather, id) : id);
  };

  const presetLabel = (id) => effectPresets[id].label;
  const rows = [
    { title: 'Weather', ids: offer.filter((id) => !isLightPreset(id)), selected: weather, choose: chooseWeather, labelOf: presetLabel },
    { title: 'Light', ids: offer.filter(isLightPreset), selected: light, choose: chooseLight, labelOf: presetLabel },
    { title: 'Decor', ids: decorOffer, selected: decor, choose: onSelectDecor, labelOf: decorLabelOf },
  ].filter((row) => row.ids.length);
  const lone = rows.length === 1;

  const tiles = ({ ids, selected, choose, labelOf }) => {
    const pick = (id) => {
      choose(id);
      if (lone) onClose();
    };
    return (
      <div className="sound-grid">
        <div className={`sound-tile ${selected ? '' : 'active'}`}>
          <button className="sound-toggle" onClick={() => pick('')} aria-pressed={!selected}>
            <span className="sound-name">None</span>
          </button>
        </div>
        {ids.map((id) => (
          <div key={id} className={`sound-tile ${selected === id ? 'active' : ''}`}>
            <button className="sound-toggle" onClick={() => pick(id)} aria-pressed={selected === id}>
              <span className="sound-name">{labelOf(id)}</span>
            </button>
          </div>
        ))}
      </div>
    );
  };

  const names = rows.map((row) => row.title.toLowerCase());
  const title = sentenceCase(joinNames(names, '&'));
  const subtitle = `Add ${joinNames(names, 'and')} to this scene`;

  return (
    <>
      <div className="sound-mixer-backdrop" onClick={onClose} />
      <div className="sound-mixer effect-picker" role="dialog" aria-label={sentenceCase(joinNames(names, 'and'))}>
        <div className="sound-mixer-header">
          <div>
            <h3>{title}</h3>
            <p>{subtitle}</p>
          </div>
          <button className="sound-mixer-close" onClick={onClose} aria-label="Close"><CloseIcon /></button>
        </div>
        <div className="sound-mixer-body">
          {rows.map((row) => (
            <React.Fragment key={row.title}>
              {!lone && <h4 className="effect-group-title">{row.title}</h4>}
              {tiles(row)}
            </React.Fragment>
          ))}
        </div>
      </div>
    </>
  );
};

EffectPicker.propTypes = {
  offer: PropTypes.arrayOf(PropTypes.string),
  decorOffer: PropTypes.arrayOf(PropTypes.string),
  decorLabelOf: PropTypes.func,
  current: PropTypes.string,
  decor: PropTypes.string,
  onSelect: PropTypes.func,
  onSelectDecor: PropTypes.func,
  onClose: PropTypes.func.isRequired,
};

export default EffectPicker;
