import React, { useState } from 'react';
import './WhatsNew.scss';

const STORAGE_KEY = 'hyggetime.whatsNewDismissed';
// Change the id with each announcement so people who closed the last one see the new one
const ANNOUNCEMENT = {
  id: 'holiday-decor',
  message: 'New: you can now decorate your favourite holiday scenes. Pick a winter scene and choose Add decor.',
};

const wasDismissed = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === ANNOUNCEMENT.id;
  } catch {
    return false;
  }
};

// A one-off "what's new" banner that stays closed once dismissed in this browser
const WhatsNew = () => {
  const [open, setOpen] = useState(() => !wasDismissed());
  if (!open) return null;

  const dismiss = () => {
    setOpen(false);
    try {
      localStorage.setItem(STORAGE_KEY, ANNOUNCEMENT.id);
    } catch {
      // Storage unavailable: it stays closed for this visit only
    }
  };

  return (
    <div className="whats-new" role="status">
      <span>{ANNOUNCEMENT.message}</span>
      <button onClick={dismiss} aria-label="Dismiss">×</button>
    </div>
  );
};

export default WhatsNew;
