import { sceneUrls } from './scenes';
import { BASE_SOUND } from './sounds';

const sound = (name, volume = 1) => ({ sound: name, volume });

// Ready-made vibes: a scene plus ambient sounds at balanced volumes
const mixDefinitions = [
  {
    id: 'starter-rainy-night',
    name: 'Rainy Night In',
    scene: 'Rainy Night, Castle View',
    sounds: [sound(BASE_SOUND, 0.4), sound('Light Rain', 0.8), sound('Fireplace', 0.6)],
  },
  {
    id: 'starter-snowed-in',
    name: 'Snowed In',
    scene: 'Snowstorm Cabin Fire',
    sounds: [sound(BASE_SOUND, 0.5), sound('Blizzard', 0.35), sound('Fireplace', 0.7)],
  },
  {
    id: 'starter-fall-evening',
    name: 'Fall Porch Evening',
    scene: 'Autumn Porch at Night',
    effect: 'leaves',
    sounds: [sound(BASE_SOUND, 0.5), sound('Nighttime Forest', 0.6), sound('Fall Leaves', 0.4)],
  },
  {
    id: 'starter-stormy-library',
    name: 'Stormy Library',
    scene: 'Hogwarts Library Soundscape',
    effect: 'lightning',
    sounds: [sound(BASE_SOUND, 0.5), sound('Thunder', 0.3), sound('Light Rain', 0.5), sound('Fireplace', 0.4)],
  },
  {
    id: 'starter-tropical-escape',
    name: 'Tropical Escape',
    scene: 'Thai Island Beach',
    effect: 'goldenHour',
    sounds: [sound(BASE_SOUND, 0.5), sound('Waves', 0.5), sound('Tropical House', 0.3)],
  },
  {
    id: 'starter-forest-walk',
    name: 'Forest Walk',
    scene: 'English Bluebell Woods',
    sounds: [sound(BASE_SOUND, 0.6), sound('Stream', 0.4), sound('Forest Sounds', 0.3)],
  },
  {
    id: 'starter-magic-evening',
    name: 'Magic Kingdom Evening',
    scene: 'Magic Kingdom Sunset',
    sounds: [sound(BASE_SOUND, 0.5), sound('Magic Kingdom Area Music', 0.5), sound('Summer Night', 0.3)],
  },
  // Mixes can also set a weather effect (a preset id from effects/presets.js); the scene must offer it
  {
    id: 'starter-rainy-nook',
    name: 'Rainy Reading Nook',
    scene: 'Gothic Reading Nook',
    effect: 'lightRain',
    sounds: [sound(BASE_SOUND, 0.4), sound('Light Rain', 0.6), sound('Fireplace', 0.5)],
  },
  {
    id: 'starter-autumn-rain',
    name: 'Autumn Rain',
    scene: 'Autumn River Forest',
    effect: 'lightRain',
    sounds: [sound(BASE_SOUND, 0.5), sound('Light Rain', 0.6), sound('Stream', 0.3)],
  },
  // And a decor type (an id from decor/sceneDecor.js); the scene must offer it
  {
    id: 'starter-velaris-starlight',
    name: 'Velaris Starlight',
    scene: 'Velaris in Frost and Starlight',
    decor: 'christmasMagic2',
    sounds: [sound(BASE_SOUND, 0.5), sound('Snow & Wind', 0.3), sound('Christmas Piano', 0.4)],
  },
  {
    id: 'starter-alpine-christmas',
    name: 'Alpine Christmas',
    scene: 'Fireside Alpine Chalet',
    decor: 'christmasMagic2',
    sounds: [sound(BASE_SOUND, 0.4), sound('Fireplace', 0.6), sound('Christmas Piano', 0.35)],
  },
  {
    id: 'starter-victorian-christmas',
    name: 'Victorian Christmas Library',
    scene: 'Victorian Library in Snowy Old Town',
    decor: 'christmasMagic2',
    sounds: [sound(BASE_SOUND, 0.4), sound('Turning Pages', 0.3), sound('Christmas Music', 0.35)],
  },
];

// Starter mixes reference scenes by name; saved mixes carry their own URL (custom videos too)
export const starterMixes = mixDefinitions.map((mix) => ({ ...mix, url: sceneUrls[mix.scene], starter: true }));
