import { showCar } from './rb19/viewer.js?v=driver-1';

const cars = {
  rb19: {
    name: 'Red Bull RB19', cockpit: { eye: [0, .29, .05], yaw: Math.PI },
    model: './rb19/rb19.glb', poster: './rb19/rb19.webp',
    description: 'The 2023 Formula 1 car, from the earlier homepage display.',
    author: 'Redgrund', license: 'CC BY 4.0',
    source: 'https://sketchfab.com/3d-models/oracle-red-bull-f1-car-rb19-2023-e4afe46f3aab4b23a418da06fc163821',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  },
  ferrari: {
    name: 'Ferrari 296 GT3 · Verstappen.com Racing', cockpit: { eye: [.33, .15, -.12], yaw: Math.PI },
    model: './cars/ferrari.glb', poster: './cars/ferrari.webp',
    description: 'A Ferrari 296 GT3 in Verstappen.com Racing livery.',
    author: 'VTX', license: 'CC BY-NC-SA 4.0',
    source: 'https://sketchfab.com/3d-models/ferrari-296-gt3-verstappencom-racing-185d2643d08d4a49b07591febefc80fc',
    licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  },
  mercedes: {
    name: 'Mercedes-AMG GT3 · Red Bull Racing', cockpit: { eye: [-.58, .31, -.42], yaw: Math.PI / 2 },
    model: './cars/mercedes.glb', poster: './cars/mercedes.webp', angle: 1.02 + Math.PI,
    description: 'A Mercedes-AMG GT3 in Red Bull Racing livery.',
    author: 'VTX', license: 'CC BY-NC-SA 4.0',
    source: 'https://sketchfab.com/3d-models/mercedes-amg-gt3-red-bull-racing-035f061cb6624effbc483d5f9b5ecaba',
    licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  },
};
const stage = document.querySelector('#garage-stage');
const controls = document.querySelector('#garage-orbit');
const status = document.querySelector('#car-status');
const buttons = [...document.querySelectorAll('[data-car]')];
let dispose;
let busy = false;

async function selectCar(key) {
  if (busy) return;
  busy = true;
  buttons.forEach(button => {
    button.disabled = true;
    button.setAttribute('aria-pressed', String(button.dataset.car === key));
  });
  dispose?.();
  dispose = null;
  const car = cars[key];
  stage.dataset.mode = 'poster';
  stage.dataset.car = key;
  controls.hidden = true;
  const poster = stage.querySelector('img');
  poster.src = new URL(car.poster, import.meta.url);
  poster.alt = car.name + ' model preview';
  document.querySelector('#car-name').textContent = car.name;
  document.querySelector('#car-description').textContent = car.description;
  const credit = document.querySelector('#car-credit');
  const creator = document.createElement('a');
  creator.href = car.source;
  creator.textContent = car.author + ' on Sketchfab';
  const license = document.createElement('a');
  license.href = car.licenseUrl;
  license.textContent = car.license;
  credit.replaceChildren('3D model by ', creator, ' · ', license);
  status.textContent = 'Loading ' + car.name + '…';
  function fallback() {
    stage.dataset.mode = 'poster';
    controls.hidden = true;
    status.textContent = 'Still preview. Explore the original model through the creator link below.';
  }
  try {
    dispose = await showCar(stage, controls, fallback, new URL(car.model, import.meta.url).href, car.angle, car.cockpit);
    stage.dataset.mode = 'interactive';
    controls.hidden = false;
    status.textContent = 'Drag to rotate. Driver’s seat uses WASD / arrows or drag to look. Escape returns outside.';
  } catch (error) {
    console.warn('Car viewer:', error);
    fallback();
  } finally {
    busy = false;
    buttons.forEach(button => { button.disabled = false; });
  }
}
buttons.forEach(button => button.addEventListener('click', () => selectCar(button.dataset.car)));
selectCar('rb19');
