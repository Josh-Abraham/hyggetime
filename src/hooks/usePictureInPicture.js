import { useCallback, useEffect, useRef, useState } from 'react';

const WINDOW_SIZE = { width: 480, height: 270 };

const copyStyles = (from, to) => {
  [...from.styleSheets].forEach((sheet) => {
    if (sheet.href) {
      const link = to.createElement('link');
      link.rel = 'stylesheet';
      link.href = sheet.href;
      to.head.append(link);
    } else if (sheet.ownerNode?.textContent) {
      const style = to.createElement('style');
      style.textContent = sheet.ownerNode.textContent;
      to.head.append(style);
    }
  });
};

// A same-origin page with a real URL: YouTube refuses to play in the PiP window's own about:blank document
const loadStage = (pipWindow) => new Promise((resolve) => {
  const stage = pipWindow.document.createElement('iframe');
  stage.src = new URL(`${import.meta.env.BASE_URL}pip-stage.html`, window.location.href).href;
  stage.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0';
  stage.addEventListener('load', () => resolve(stage.contentDocument), { once: true });
  pipWindow.document.body.append(stage);
});

// Opens a floating Document Picture-in-Picture window. `stageDocument` is the document to portal
// a muted copy of the scene into while it is open. `onError` runs when the window can't be opened.
export default function usePictureInPicture({ onError }) {
  const supported = 'documentPictureInPicture' in window;
  const [stageDocument, setStageDocument] = useState(null);
  const windowRef = useRef(null);
  const callbacks = useRef({ onError });

  useEffect(() => {
    callbacks.current = { onError };
  }, [onError]);

  const release = useCallback((pipWindow) => {
    if (windowRef.current !== pipWindow) return;
    windowRef.current = null;
    setStageDocument(null);
  }, []);

  const open = useCallback(async () => {
    let pipWindow;
    try {
      documentPictureInPicture.window?.close();
      pipWindow = await documentPictureInPicture.requestWindow(WINDOW_SIZE);
    } catch (error) {
      callbacks.current.onError(error);
      return;
    }
    windowRef.current = pipWindow;
    pipWindow.addEventListener('pagehide', () => release(pipWindow), { once: true });

    const stage = await loadStage(pipWindow);
    if (windowRef.current !== pipWindow) return;
    copyStyles(document, stage);
    setStageDocument(stage);
  }, [release]);

  const close = useCallback(() => {
    const pipWindow = windowRef.current;
    if (!pipWindow) return;
    release(pipWindow);
    pipWindow.close();
  }, [release]);

  const toggle = useCallback(() => {
    if (windowRef.current) close();
    else open();
  }, [open, close]);

  useEffect(() => () => windowRef.current?.close(), []);

  return { supported, stageDocument, toggle, close };
}
