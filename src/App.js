import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import BottomControls from './components/BottomControls';
import SceneGallery, { MIXES_TAB } from './components/SceneGallery';
import SceneStage from './components/SceneStage';
import SoundPlayer from './components/SoundPlayer';
import TopBar from './components/TopBar';
import Notice from './components/Notice';
import PlaybackFlash from './components/PlaybackFlash';
import SoundMixer from './components/SoundMixer';
import EffectPicker from './components/EffectPicker';
import AuthorView from './effects/AuthorView';
import { decorLabel, resolveDecor, validateSceneDecor } from './decor/resolveDecor';
import { getSceneDecor, sceneDecor } from './decor/sceneDecor';
import { effectLabel } from './effects/presets';
import { resolveEffect, validateSceneEffects } from './effects/resolveEffect';
import { getSceneEffects, sceneEffects } from './effects/sceneEffects';
import useFadedEffect from './effects/useFadedEffect';
import { starterMixes } from './data/mixes';
import { sceneGroups, sceneUrls } from './data/scenes';
import { BASE_SOUND } from './data/sounds';
import useAutoHideControls from './hooks/useAutoHideControls';
import useFadedVolume from './hooks/useFadedVolume';
import usePictureInPicture from './hooks/usePictureInPicture';
import useSavedMixes from './hooks/useSavedMixes';
import useUnavailable from './hooks/useUnavailable';
import { decodeSharedMix, encodeSharedMix } from './utils/share';
import { fetchVideoTitle, restartPlayer } from './utils/youtube';
import './App.scss';

// YouTube error codes for a video that was removed, is private, or can't be embedded
const UNAVAILABLE_CODES = [100, 101, 150];

// A shared link restores its scene and sounds. Browsers won't autoplay with sound until the
// visitor interacts, so that visit starts paused and asks them to press play.
const sharedMix = decodeSharedMix(window.location.hash);

// Dev only: ?author opens the authoring view for weather configs (see effects/AuthorView.js).
// &t=<seconds> starts the video there; &guides=0 starts with the grid and outlines hidden.
const authorParams = new URLSearchParams(window.location.search);
const AUTHOR = import.meta.env.DEV && authorParams.has('author');
const AUTHOR_START = Number(authorParams.get('t')) || 0;
if (import.meta.env.DEV) {
  validateSceneEffects(sceneEffects, sceneUrls);
  validateSceneDecor(sceneDecor, sceneUrls);
}

// How long to wait for a scene to begin playing before assuming the browser blocked autoplay
const AUTOPLAY_TIMEOUT_MS = 10000;

// How often the picture-in-picture copy is checked against the main player, and how far apart they may drift
const PIP_SYNC_INTERVAL_MS = 5000;
const PIP_MAX_DRIFT_SECONDS = 1;

const App = () => {
  const [scene, setScene] = useState(sharedMix ? { name: sharedMix.name, url: sharedMix.url } : { name: '', url: '' });
  // URL of the scene whose player has reported ready; the video fades in once it matches the current scene
  const [readyUrl, setReadyUrl] = useState('');
  // URL of the scene that has actually begun playing
  const [startedUrl, setStartedUrl] = useState('');
  // URL of the scene whose picture-in-picture copy has begun playing
  const [pipStartedUrl, setPipStartedUrl] = useState('');
  // Authoring plays straight away: it is muted, so the browser allows it
  const [playing, setPlaying] = useState(!sharedMix || AUTHOR);
  // The base sound is the scene video's own audio; every other entry is an ambient sound
  const [sounds, setSounds] = useState(sharedMix ? sharedMix.sounds : [{ sound: BASE_SOUND, volume: 1 }]);
  const [showGallery, setShowGallery] = useState(!sharedMix && !AUTHOR);
  // Kept here because the gallery unmounts when closed, and reopening should return to the same tab
  const [galleryTab, setGalleryTab] = useState(MIXES_TAB);
  const [showSounds, setShowSounds] = useState(false);
  const [showEffects, setShowEffects] = useState(false);
  const [showDecor, setShowDecor] = useState(false);
  // Weather preset id (see effects/presets.js), or '' for none
  const [effect, setEffect] = useState(sharedMix ? sharedMix.effect : '');
  // Decor id (see decor/sceneDecor.js), or '' for none; layers over any weather
  const [decor, setDecor] = useState(sharedMix ? sharedMix.decor : '');
  const [showGuides, setShowGuides] = useState(authorParams.get('guides') !== '0');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [flashKey, setFlashKey] = useState(0);
  const [notice, setNotice] = useState(sharedMix ? 'Shared mix loaded. Press play to start.' : '');
  const player = useRef(null);
  const pipPlayer = useRef(null);
  // Where to seek once the player is ready (authoring)
  const pendingSeek = useRef(AUTHOR ? AUTHOR_START : 0);
  const [videoRect, setVideoRect] = useState(null);
  const { mixes: savedMixes, saveMix, deleteMix } = useSavedMixes();
  const controlsVisible = useAutoHideControls(isFullscreen);
  const { isAvailable, markUnavailable } = useUnavailable();

  const showPictureInPictureError = useCallback(() => setNotice("Couldn't open the picture-in-picture window."), []);
  const pip = usePictureInPicture({ onError: showPictureInPictureError });
  const pictureInPictureAvailable = pip.supported && !AUTHOR;

  // Hide anything whose video failed to load
  const visibleGroups = useMemo(() => sceneGroups
    .map((group) => ({
      ...group,
      children: group.children.filter((name) => isAvailable(`scene:${name}`)),
      ...(group.sections && {
        sections: group.sections
          .map((section) => ({ ...section, children: section.children.filter((name) => isAvailable(`scene:${name}`)) }))
          .filter((section) => section.children.length),
      }),
    }))
    .filter((group) => group.children.length), [isAvailable]);
  const visibleMixes = useMemo(
    () => [...savedMixes, ...starterMixes].filter((mix) => isAvailable(`scene:${mix.scene}`)),
    [savedMixes, isAvailable],
  );

  useEffect(() => {
    const sync = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  useEffect(() => {
    // Authoring keeps the hash so a reload comes back to the same scene
    if (sharedMix && !AUTHOR) window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }, []);

  // Some browsers (Safari, iPhones, strict Firefox) refuse to autoplay. Rather than showing a pause
  // button over a silent screen, fall back to the play button and say what happened.
  useEffect(() => {
    if (!scene.url || !playing || startedUrl === scene.url) return undefined;
    const timer = setTimeout(() => {
      if (document.visibilityState !== 'visible') return;
      setPlaying(false);
      setNotice('Your browser blocked autoplay. Press play to start.');
    }, AUTOPLAY_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [scene.url, playing, startedUrl]);

  // A fresh window or scene has to start playing in picture-in-picture before it hides the main stage
  useEffect(() => {
    setPipStartedUrl('');
  }, [pip.stageDocument, scene.url]);

  const syncPictureInPicture = useCallback(() => {
    if (readyUrl !== scene.url) return;
    // Either player can be mid-load, and then has no time to read or seek
    try {
      const time = player.current.getCurrentTime();
      if (Math.abs(pipPlayer.current.getCurrentTime() - time) > PIP_MAX_DRIFT_SECONDS) {
        pipPlayer.current.seekTo(time, 'seconds');
      }
    } catch {
      // Try again at the next sync
    }
  }, [readyUrl, scene.url]);

  useEffect(() => {
    if (!pip.stageDocument) return undefined;
    const timer = setInterval(syncPictureInPicture, PIP_SYNC_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [pip.stageDocument, syncPictureInPicture]);

  const base = sounds.find((s) => s.sound === BASE_SOUND);
  const sceneAudio = useFadedVolume(base ? base.volume : 1, playing);
  const ambientSounds = sounds.filter((s) => s.sound !== BASE_SOUND);

  // Weather is per scene: only scenes with an entry in sceneEffects.js offer it, and custom
  // videos never do
  const catalogScene = !!scene.url && sceneUrls[scene.name] === scene.url;
  const sceneConfig = catalogScene ? getSceneEffects(scene.name) : null;
  const resolvedEffect = useMemo(() => resolveEffect(sceneConfig, effect), [sceneConfig, effect]);
  // Hold the weather back until the video is showing, so it doesn't fall over a black screen
  const liveEffect = resolvedEffect && readyUrl === scene.url ? resolvedEffect : null;
  const { current: shownEffect, visible: effectVisible } = useFadedEffect(liveEffect);
  const decorConfig = catalogScene ? getSceneDecor(scene.name) : null;
  const resolvedDecor = useMemo(() => resolveDecor(decorConfig, decor), [decorConfig, decor]);  // Tagged with its scene because the fade hook holds the last decor for a moment after a scene
  // change, and that must not be drawn over the new video
  const liveDecor = useMemo(
    () => (resolvedDecor && readyUrl === scene.url ? { ...resolvedDecor, sceneUrl: scene.url } : null),
    [resolvedDecor, readyUrl, scene.url],
  );
  const { current: heldDecor, visible: decorVisible } = useFadedEffect(liveDecor);
  const shownDecor = heldDecor?.sceneUrl === scene.url ? heldDecor : null;
  const stageAspect = shownEffect?.aspect ?? shownDecor?.aspect;

  const chooseScene = useCallback((name) => {
    setScene({ name, url: sceneUrls[name] });
    setEffect('');
    setDecor('');
    setShowGallery(false);
    setPlaying(true);
  }, []);

  // Browsing pauses the scene; closing without picking anything resumes it only if it was playing
  const resumeAfterGallery = useRef(false);
  const openGallery = useCallback(() => {
    resumeAfterGallery.current = playing;
    setPlaying(false);
    setShowGallery(true);
  }, [playing]);
  const closeGallery = useCallback(() => {
    setShowGallery(false);
    if (resumeAfterGallery.current) setPlaying(true);
  }, []);

  useEffect(() => {
    if (!AUTHOR) return undefined;
    window.__author = {
      seek: (seconds) => player.current?.seekTo(seconds, 'seconds'),
      time: () => player.current?.getCurrentTime(),
      duration: () => player.current?.getDuration(),
      show: (name, effectId = '', seconds = 0, decorId = '') => {
        if (!sceneUrls[name]) return `Unknown scene "${name}"`;
        if (name === scene.name) {
          player.current?.seekTo(seconds, 'seconds');
        } else {
          pendingSeek.current = seconds;
          chooseScene(name);
        }
        setEffect(effectId);
        setDecor(decorId);
        return 'ok';
      },
      guides: (on = true) => setShowGuides(on),
      rect: () => videoRect,
    };
    return () => { delete window.__author; };
  }, [chooseScene, scene.name, videoRect]);

  const playCustomUrl = useCallback(async (url) => {
    const title = await fetchVideoTitle(url);
    setScene({ name: title || 'Custom video', url });
    setEffect('');
    setDecor('');
    setShowGallery(false);
    setPlaying(true);
  }, []);

  const applyMix = useCallback((mix) => {
    setScene({ name: mix.scene, url: mix.url });
    setEffect(mix.effect || '');
    setDecor(mix.decor || '');
    setSounds(mix.sounds.filter((s) => s.sound === BASE_SOUND || isAvailable(`sound:${s.sound}`)));
    setShowGallery(false);
    setPlaying(true);
  }, [isAvailable]);

  const saveCurrentMix = () => {
    if (!scene.url) {
      alert('Choose a scene first, then save it as a mix.');
      return;
    }
    const name = window.prompt('Name this mix', scene.name);
    if (name && name.trim()) {
      saveMix({
        name: name.trim(), scene: scene.name, url: scene.url, sounds, effect: resolvedEffect ? effect : '', decor: resolvedDecor ? decor : '',
      });
    }
  };

  const toggleSound = useCallback((name) => {
    setSounds((current) => (
      current.some((s) => s.sound === name)
        ? current.filter((s) => s.sound !== name)
        : [...current, { sound: name, volume: 1 }]
    ));
  }, []);

  const clearAmbientSounds = useCallback(() => {
    setSounds((current) => current.filter((s) => s.sound === BASE_SOUND));
  }, []);

  const changeVolume = useCallback((sound, volume) => {
    setSounds((current) => current.map((s) => (s.sound === sound ? { ...s, volume } : s)));
  }, []);

  const shareMix = async () => {
    if (!scene.url) {
      setNotice('Choose a scene first, then share it.');
      return;
    }
    const link = encodeSharedMix(scene, sounds, resolvedEffect ? effect : '', resolvedDecor ? decor : '');
    try {
      await navigator.clipboard.writeText(link);
      setNotice('Link copied. Anyone who opens it gets this scene and these sounds.');
    } catch {
      window.prompt('Copy this link to share your mix', link);
    }
  };

  const handleSceneError = useCallback((code) => {
    if (!UNAVAILABLE_CODES.includes(code)) return;
    const fromCatalog = sceneUrls[scene.name] === scene.url;
    if (fromCatalog) markUnavailable(`scene:${scene.name}`);
    setNotice(fromCatalog
      ? `“${scene.name}” isn't available anymore, so it was removed. Pick another scene.`
      : "That video can't be played here. Try another link.");
    setScene({ name: '', url: '' });
    setDecor('');
    setShowGallery(true);
  }, [scene, markUnavailable]);

  const handleSoundError = useCallback((sound, code) => {
    if (!UNAVAILABLE_CODES.includes(code)) return;
    markUnavailable(`sound:${sound}`);
    setSounds((current) => current.filter((s) => s.sound !== sound));
    setNotice(`The “${sound}” sound isn't available anymore, so it was removed.`);
  }, [markUnavailable]);

  // One entry point for every way of pausing: button, click on the video, space bar
  const togglePlay = useCallback(() => {
    setPlaying((p) => !p);
    setFlashKey((k) => k + 1);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.code !== 'Space' || e.repeat || showGallery || showSounds || showEffects || showDecor) return;
      // Let buttons, inputs and sliders keep their own space-bar behavior
      if (e.target?.closest?.('input, textarea, select, button, [role="slider"], [contenteditable="true"]')) return;
      e.preventDefault();
      togglePlay();
    };
    const documents = [document, pip.stageDocument].filter(Boolean);
    documents.forEach((target) => target.addEventListener('keydown', onKey));
    return () => documents.forEach((target) => target.removeEventListener('keydown', onKey));
  }, [togglePlay, showGallery, showSounds, showEffects, showDecor, pip.stageDocument]);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen();
  };

  const togglePictureInPicture = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    pip.toggle();
  };

  const closePictureInPictureOnError = () => {
    pip.close();
    setNotice("Couldn't play in picture-in-picture.");
  };

  return (
    <div className={AUTHOR ? 'app authoring' : 'app'}>
      <SceneStage
        playerRef={player}
        url={scene.url}
        muted={!base || AUTHOR}
        volume={sceneAudio.volume}
        playing={sceneAudio.playing}
        ready={!!scene.url && readyUrl === scene.url}
        effect={shownEffect}
        effectVisible={effectVisible}
        decor={shownDecor}
        decorVisible={decorVisible}
        aspect={stageAspect}
        onReady={() => {
          setReadyUrl(scene.url);
          if (pendingSeek.current) {
            player.current?.seekTo(pendingSeek.current, 'seconds');
            pendingSeek.current = 0;
          }
        }}
        onStart={() => setStartedUrl(scene.url)}
        onEnded={() => restartPlayer(player.current, scene.url)}
        onError={handleSceneError}
        onRect={setVideoRect}
      />
      <div className="video-click-layer" onClick={togglePlay} />
      {pip.stageDocument && pipStartedUrl === scene.url && (
        <div className="pip-placeholder">
          <p>Playing in picture-in-picture</p>
          <button onClick={pip.toggle}>Bring it back</button>
        </div>
      )}
      {pip.stageDocument && createPortal(
        <div className="pip-stage">
          <SceneStage
            playerRef={pipPlayer}
            url={scene.url}
            muted
            volume={sceneAudio.volume}
            playing={sceneAudio.playing}
            ready={pipStartedUrl === scene.url}
            effect={shownEffect}
            effectVisible={effectVisible}
            decor={shownDecor}
            decorVisible={decorVisible}
            aspect={stageAspect}
            onReady={syncPictureInPicture}
            onStart={() => setPipStartedUrl(scene.url)}
            onEnded={() => restartPlayer(pipPlayer.current, scene.url)}
            onError={closePictureInPictureOnError}
          />
          <div className="video-click-layer" onClick={togglePlay} />
        </div>,
        pip.stageDocument.body,
      )}
      {ambientSounds.map(({ sound, volume }) => (
        <SoundPlayer
          key={sound}
          sound={sound}
          volume={volume}
          playing={playing}
          onError={handleSoundError}
        />
      ))}
      {AUTHOR && scene.url && (
        <AuthorView rect={videoRect} config={sceneConfig} decorItems={resolvedDecor?.items} showGuides={showGuides} />
      )}
      <PlaybackFlash trigger={flashKey} playing={playing} />

      {showGallery && (
        <SceneGallery
          groups={visibleGroups}
          urls={sceneUrls}
          mixes={visibleMixes}
          current={scene.name}
          tab={galleryTab}
          onTabChange={setGalleryTab}
          onSelect={chooseScene}
          onSelectMix={applyMix}
          onDeleteMix={deleteMix}
          onClose={closeGallery}
        />
      )}

      <TopBar
        visible={controlsVisible}
        pictureInPictureAvailable={pictureInPictureAvailable}
        pictureInPictureOpen={!!pip.stageDocument}
        onSubmitUrl={playCustomUrl}
        onOpenGallery={openGallery}
        onShare={shareMix}
        onToggleFullscreen={toggleFullscreen}
        onTogglePictureInPicture={togglePictureInPicture}
      />
      <BottomControls
        visible={controlsVisible}
        player={player}
        sceneName={scene.name}
        sceneUrl={scene.url}
        ambientSounds={ambientSounds.map((s) => s.sound)}
        playing={playing}
        weatherAvailable={!!sceneConfig}
        decorAvailable={!!decorConfig}
        effectLabel={resolvedEffect ? effectLabel(effect) : ''}
        decorLabel={resolvedDecor?.label}
        onOpenGallery={openGallery}
        onOpenSounds={() => setShowSounds(true)}
        onOpenEffects={() => setShowEffects(true)}
        onOpenDecor={() => setShowDecor(true)}
        onSaveMix={saveCurrentMix}
        onTogglePlay={togglePlay}
      />
      {showSounds && (
        <SoundMixer
          sounds={sounds}
          isAvailable={isAvailable}
          onToggle={toggleSound}
          onVolumeChange={changeVolume}
          onClear={clearAmbientSounds}
          onClose={() => setShowSounds(false)}
        />
      )}

      {showEffects && sceneConfig && (
        <EffectPicker
          offer={sceneConfig.offer}
          current={resolvedEffect ? effect : ''}
          onSelect={setEffect}
          onClose={() => setShowEffects(false)}
        />
      )}

      {showDecor && decorConfig && (
        <EffectPicker
          decorOffer={decorConfig.offer}
          decorLabelOf={(id) => decorLabel(decorConfig, id)}
          decor={resolvedDecor ? decor : ''}
          onSelectDecor={setDecor}
          onClose={() => setShowDecor(false)}
        />
      )}

      {notice && <Notice message={notice} onDismiss={() => setNotice('')} />}

      <div className="gradient-overlay top" />
      <div className="gradient-overlay bottom" />
    </div>
  );
};

export default App;
