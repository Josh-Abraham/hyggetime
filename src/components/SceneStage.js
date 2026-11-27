import React, { useEffect, useState } from 'react';
import ReactPlayer from 'react-player';
import EffectLayer from '../effects/EffectLayer';
import GradeLayer from '../effects/GradeLayer';
import LightningLayer from '../effects/LightningLayer';
import DecorLayer from '../decor/DecorLayer';
import { gradeFilter } from '../effects/resolveEffect';
import useVideoRect from '../effects/useVideoRect';

// Our own controls drive playback, so keep YouTube's keyboard shortcuts and suggestions out of the way
const PLAYER_CONFIG = {
  youtube: { playerVars: { disablekb: 1, rel: 0, modestbranding: 1, iv_load_policy: 3, playsinline: 1 } },
};

// The scene video with its weather and decor layers. `onRect` reports where the video frame lands.
export default function SceneStage({
  playerRef, url, muted, volume, playing, ready, effect, effectVisible, decor, decorVisible, aspect,
  onReady, onStart, onEnded, onError, onRect,
}) {
  const [element, setElement] = useState(null);
  const rect = useVideoRect(element, aspect);
  const wholeFrameGrade = effect?.grade && effect.gradeScope !== 'regions' && effectVisible;

  useEffect(() => {
    if (onRect) onRect(rect);
  }, [rect, onRect]);

  return (
    <div className="video-container" ref={setElement}>
      <div
        className={`scene-player ${ready ? 'ready' : ''}`}
        style={wholeFrameGrade ? { filter: gradeFilter(effect.grade) } : undefined}
      >
        <ReactPlayer
          ref={playerRef}
          url={url}
          width="100%"
          height="100%"
          loop
          controls={false}
          muted={muted}
          volume={volume}
          playing={playing}
          config={PLAYER_CONFIG}
          onEnded={onEnded}
          onReady={onReady}
          onStart={onStart}
          onError={onError}
        />
      </div>
      <GradeLayer effect={effect} rect={rect} visible={effectVisible} />
      <EffectLayer effect={effect} rect={rect} visible={effectVisible} playing={playing} />
      <DecorLayer key={url} decor={decor} rect={rect} visible={decorVisible} playing={playing} />
      <LightningLayer effect={effect} rect={rect} playing={playing} visible={effectVisible} />
    </div>
  );
}
