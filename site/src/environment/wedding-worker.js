import { weddingMusic, rate } from './wedding-music.js';

const samples = weddingMusic();
self.postMessage({ samples, rate }, { transfer: [samples.buffer] });
