import './style.css';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const show = (id: string, text: string) => { $(id).textContent = text; };
const onClick = (id: string, action: () => void) => $(id).addEventListener('click', action);
const num = (v: number | null | undefined, d = 1) => (v == null ? 'indisponible' : v.toFixed(d));

const installed = matchMedia('(display-mode: standalone)').matches;
show('mode', installed ? 'Ouverte depuis l’écran d’accueil.' : 'Ouverte dans le navigateur.');

onClick('gps', () => {
  show('gps-out', 'Recherche…');
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => show('gps-out',
      `Latitude ${coords.latitude.toFixed(5)}°\nLongitude ${coords.longitude.toFixed(5)}°\nPrécision ${num(coords.accuracy, 0)} m`),
    (e) => show('gps-out', `Position refusée ou indisponible : ${e.message}`),
    { enableHighAccuracy: true, timeout: 20000 },
  );
});

type IOSOrientation = DeviceOrientationEvent & { webkitCompassHeading?: number; webkitCompassAccuracy?: number };

onClick('compass', async () => {
  const api = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
  try {
    if (api?.requestPermission && (await api.requestPermission()) !== 'granted') {
      show('compass-out', 'Accès à l’orientation refusé.');
      return;
    }
    show('compass-out', 'Bougez l’appareil. Si rien ne s’affiche, aucun capteur n’est disponible.');
    window.addEventListener('deviceorientation', (event) => {
      const e = event as IOSOrientation;
      show('compass-out',
        `Cap magnétique ${num(e.webkitCompassHeading)}°\nPrécision annoncée ${num(e.webkitCompassAccuracy)}°\n` +
        `alpha ${num(e.alpha)}°, bêta ${num(e.beta)}°, gamma ${num(e.gamma)}°`);
    });
  } catch (error) {
    show('compass-out', `Erreur : ${(error as Error).message}`);
  }
});

onClick('camera', async () => {
  const video = $<HTMLVideoElement>('video');
  try {
    (video.srcObject as MediaStream | null)?.getTracks().forEach((t) => t.stop());
    video.srcObject = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    video.hidden = false;
    await video.play();
    show('camera-out', `Image ${video.videoWidth} × ${video.videoHeight}`);
  } catch (error) {
    show('camera-out', `Caméra refusée ou indisponible : ${(error as Error).message}`);
  }
});

onClick('clock', async () => {
  try {
    const before = Date.now();
    const response = await fetch(`${location.pathname}?t=${before}`, { method: 'HEAD', cache: 'no-store' });
    const after = Date.now();
    const header = response.headers.get('date');
    if (!header) throw new Error('le serveur n’envoie pas d’heure');
    // L'en-tête est tronqué à la seconde : on vise le milieu de cette seconde.
    const offset = (Date.parse(header) + 500 - (before + after) / 2) / 1000;
    const uncertainty = 0.5 + (after - before) / 2000;
    show('clock-out',
      `Serveur moins appareil : ${offset.toFixed(1)} s (± ${uncertainty.toFixed(1)} s)\n` +
      `Âge du cache : ${response.headers.get('age') ?? 'non indiqué'}`);
  } catch (error) {
    show('clock-out', `Comparaison impossible : ${(error as Error).message}`);
  }
});
