/* Background music. The visitor's choice is kept for later visits; the place in the song is kept from page to page. */
const btn = document.querySelector<HTMLButtonElement>('[data-juke]')!;
const read = (s: () => Storage, k: string) => { try { return s().getItem(k); } catch { return null; } };
const save = (s: () => Storage, k: string, v: string) => { try { s().setItem(k, v); } catch { /* storage blocked: the music still works */ } };
const LEVEL = 0.6, wake = ['pointerup', 'click', 'keydown', 'touchend'];

const song = new Audio();
song.preload = 'none'; song.loop = true; song.src = '/audio/doo-wop.mp3';
const at = +(read(() => sessionStorage, 'music-at') ?? 0);
if (at > 0) song.addEventListener('loadedmetadata', () => { song.currentTime = at % song.duration; }, { once: true });

const lessData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
let want = read(() => localStorage, 'music') !== 'off' && !lessData;
let fade = 0;

const start = () => {
  if (!want || document.hidden || !song.paused) return;
  song.volume = 0;
  song.play().then(() => {
    if (!want) { song.pause(); return; }
    unlisten();
    clearInterval(fade);
    fade = window.setInterval(() => { song.volume = Math.min(LEVEL, song.volume + 0.03); if (song.volume >= LEVEL) clearInterval(fade); }, 60);
  }, () => { /* autoplay refused: the next tap or key tries again */ });
};
const onWake = (e: Event) => { if (!btn.contains(e.target as Node)) start(); };
const unlisten = () => wake.forEach((t) => removeEventListener(t, onWake, true));
wake.forEach((t) => addEventListener(t, onWake, true));

// The button always shows what is really playing, not what was asked for.
const show = () => btn.setAttribute('aria-pressed', String(!song.paused));
for (const t of ['play', 'playing', 'pause', 'error']) song.addEventListener(t, show);

btn.addEventListener('click', () => {
  want = song.paused;
  save(() => localStorage, 'music', want ? 'on' : 'off');
  if (want) start(); else song.pause();
});
const keep = () => { if (song.currentTime > 0) save(() => sessionStorage, 'music-at', song.currentTime.toFixed(2)); };
addEventListener('pagehide', () => { keep(); song.pause(); });
addEventListener('pageshow', (e) => { if (e.persisted) start(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { keep(); song.pause(); } else start(); });
start();
