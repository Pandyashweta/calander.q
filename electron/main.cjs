const { app, BrowserWindow, Tray, Menu, nativeImage, shell, session, dialog } = require('electron');
const fs = require('fs');
const http = require('http');
const path = require('path');

let mainWindow = null;
let tray = null;
let staticServer = null;
let serverUrl = process.env.CALENDAR_Q_URL || '';
let geolocationPermissionDecision = null;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(body);
}

function mapWmoWeather(code) {
  if (code === 0) return { text: 'Clear sky', type: 'CLEAR', icon: null };
  if (code === 1) return { text: 'Mostly clear', type: 'MOSTLY_CLEAR', icon: null };
  if (code === 2) return { text: 'Partly cloudy', type: 'PARTLY_CLOUDY', icon: null };
  if (code === 3) return { text: 'Overcast', type: 'CLOUDY', icon: null };
  if (code === 45 || code === 48) return { text: 'Foggy', type: 'FOG', icon: null };
  if (code >= 51 && code <= 57) return { text: 'Drizzle', type: 'LIGHT_RAIN', icon: null };
  if (code >= 61 && code <= 65) return { text: 'Rain', type: 'RAIN', icon: null };
  if (code >= 66 && code <= 67) return { text: 'Freezing rain', type: 'FREEZING_RAIN', icon: null };
  if (code >= 71 && code <= 77) return { text: 'Snow', type: 'SNOW', icon: null };
  if (code >= 80 && code <= 82) return { text: 'Rain showers', type: 'RAIN_SHOWERS', icon: null };
  if (code >= 85 && code <= 86) return { text: 'Snow showers', type: 'SNOW_SHOWERS', icon: null };
  if (code >= 95) return { text: 'Thunderstorm', type: 'THUNDERSTORM', icon: null };
  return { text: 'Partly cloudy', type: 'PARTLY_CLOUDY', icon: null };
}

function degreesToCardinal(deg) {
  if (typeof deg !== 'number' || !Number.isFinite(deg)) return null;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

function formatIsoClock(iso) {
  if (!iso || typeof iso !== 'string') return null;
  const parts = iso.split('T');
  if (parts.length < 2) return iso;
  const [hStr, mStr] = parts[1].split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return iso;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

function parseCoords(rawLat, rawLng) {
  const lat = Number(rawLat);
  const lng = Number(rawLng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { lat, lng };
}

async function handleApiRequest(reqUrl, res) {
  const pathname = reqUrl.pathname;

  if (pathname === '/api/weather') {
    const coords = parseCoords(reqUrl.searchParams.get('lat'), reqUrl.searchParams.get('lng'));
    if (!coords) {
      sendJson(res, 400, { error: { message: 'Invalid latitude or longitude.' } });
      return true;
    }
    const units = reqUrl.searchParams.get('units') === 'IMPERIAL' ? 'IMPERIAL' : 'METRIC';
    const rawDays = Number(reqUrl.searchParams.get('days') || 5);
    const days = Number.isFinite(rawDays) ? Math.max(1, Math.min(10, Math.round(rawDays))) : 5;
    const isImp = units === 'IMPERIAL';
    const tempParam = isImp ? '&temperature_unit=fahrenheit&wind_speed_unit=mph' : '';
    const omUrl = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(String(coords.lat))}&longitude=${encodeURIComponent(String(coords.lng))}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,uv_index_max&timezone=auto&forecast_days=${Math.max(5, days)}${tempParam}`;

    try {
      const omRes = await fetch(omUrl, { signal: AbortSignal.timeout(7000) });
      if (!omRes.ok) {
        sendJson(res, 503, { error: { message: 'Weather forecast temporarily unavailable.' } });
        return true;
      }
      const omData = await omRes.json();
      const cond = mapWmoWeather(omData.current?.weather_code ?? 0);
      const forecastDays = (omData.daily?.time || []).slice(0, days).map((timeStr, idx) => {
        const [y, m, d] = timeStr.split('-').map(Number);
        const dayCond = mapWmoWeather(omData.daily?.weather_code?.[idx] ?? 0);
        return {
          displayDate: { year: y, month: m, day: d },
          daytimeForecast: {
            weatherCondition: {
              description: { text: dayCond.text },
              type: dayCond.type,
              iconBaseUri: dayCond.icon,
            },
            relativeHumidity: omData.current?.relative_humidity_2m ?? 50,
            uvIndex: Math.round(omData.daily?.uv_index_max?.[idx] ?? 5),
            precipitation: {
              probability: { percent: omData.daily?.precipitation_probability_max?.[idx] ?? 0 },
            },
          },
          maxTemperature: {
            degrees: Math.round(omData.daily?.temperature_2m_max?.[idx] ?? (isImp ? 80 : 27)),
          },
          minTemperature: {
            degrees: Math.round(omData.daily?.temperature_2m_min?.[idx] ?? (isImp ? 62 : 17)),
          },
          sunEvents: {
            sunriseTime: formatIsoClock(omData.daily?.sunrise?.[idx]) || '6:30 AM',
            sunsetTime: formatIsoClock(omData.daily?.sunset?.[idx]) || '6:30 PM',
          },
        };
      });

      const todayHigh = omData.daily?.temperature_2m_max?.[0];
      const todayLow = omData.daily?.temperature_2m_min?.[0];
      const todayUv = omData.daily?.uv_index_max?.[0];
      const todayPrecip = omData.daily?.precipitation_probability_max?.[0];

      sendJson(res, 200, {
        current: {
          temperature: {
            degrees: Math.round(omData.current?.temperature_2m ?? (isImp ? 72 : 22)),
            unit: isImp ? 'FAHRENHEIT' : 'CELSIUS',
          },
          feelsLikeTemperature: {
            degrees: Math.round(
              omData.current?.apparent_temperature ?? omData.current?.temperature_2m ?? (isImp ? 72 : 22)
            ),
          },
          weatherCondition: {
            description: { text: cond.text },
            type: cond.type,
            iconBaseUri: cond.icon,
          },
          isDaytime: omData.current?.is_day !== 0,
          relativeHumidity: omData.current?.relative_humidity_2m ?? 48,
          uvIndex: typeof todayUv === 'number' ? Math.round(todayUv) : null,
          cloudCover: omData.current?.cloud_cover ?? null,
          precipitation: {
            probability: {
              percent:
                typeof todayPrecip === 'number'
                  ? todayPrecip
                  : (omData.current?.precipitation ?? 0) > 0
                  ? 60
                  : 0,
            },
          },
          wind: {
            speed: {
              value: Math.round(omData.current?.wind_speed_10m ?? 10),
              unit: isImp ? 'MILES_PER_HOUR' : 'KILOMETERS_PER_HOUR',
            },
            direction: { cardinal: degreesToCardinal(omData.current?.wind_direction_10m) },
          },
          currentConditionsHistory: {
            maxTemperature: { degrees: typeof todayHigh === 'number' ? Math.round(todayHigh) : null },
            minTemperature: { degrees: typeof todayLow === 'number' ? Math.round(todayLow) : null },
          },
          timeZone: { id: omData.timezone || null },
        },
        forecast: { forecastDays },
        alerts: [],
        fetchedAt: Date.now(),
      });
      return true;
    } catch {
      sendJson(res, 503, { error: { message: 'Unable to reach weather service. Check internet connection.' } });
      return true;
    }
  }

  if (pathname === '/api/geocode/suggest') {
    const q = (reqUrl.searchParams.get('q') || '').trim();
    if (!q) {
      sendJson(res, 200, { results: [] });
      return true;
    }
    try {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=7&language=en&format=json`,
        { signal: AbortSignal.timeout(5000) }
      );
      if (geoRes.ok) {
        const data = await geoRes.json();
        const results = (Array.isArray(data.results) ? data.results : []).map((r) => {
          const parts = [r.name, r.admin1, r.country].filter(
            (v, idx, arr) => typeof v === 'string' && v.trim() && arr.findIndex((x) => x === v) === idx
          );
          return {
            name: r.name,
            admin1: r.admin1 || '',
            country: r.country || '',
            formattedAddress: parts.join(', '),
            lat: r.latitude,
            lng: r.longitude,
          };
        });
        sendJson(res, 200, { results });
        return true;
      }
    } catch {
      // fall through
    }
    sendJson(res, 200, { results: [] });
    return true;
  }

  if (pathname === '/api/geocode') {
    const address = (reqUrl.searchParams.get('address') || '').trim();
    const coords = parseCoords(reqUrl.searchParams.get('lat'), reqUrl.searchParams.get('lng'));

    if (address) {
      try {
        const geoRes = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(address)}&count=3&language=en&format=json`,
          { signal: AbortSignal.timeout(5500) }
        );
        if (geoRes.ok) {
          const data = await geoRes.json();
          const first = Array.isArray(data.results) ? data.results[0] : null;
          if (first) {
            const parts = [first.name, first.admin1, first.country].filter(
              (v, idx, arr) => typeof v === 'string' && v.trim() && arr.findIndex((x) => x === v) === idx
            );
            sendJson(res, 200, {
              name: first.name,
              formattedAddress: parts.join(', '),
              lat: first.latitude,
              lng: first.longitude,
            });
            return true;
          }
        }
      } catch {
        // try Nominatim fallback
      }
      try {
        const nomRes = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(address)}&limit=1&accept-language=en`,
          {
            headers: { 'User-Agent': 'Calander.Q/1.0 (desktop-weather)' },
            signal: AbortSignal.timeout(5500),
          }
        );
        if (nomRes.ok) {
          const arr = await nomRes.json();
          const first = Array.isArray(arr) ? arr[0] : null;
          if (first && first.lat && first.lon) {
            const label = String(first.display_name || address).split(',').slice(0, 3).join(', ').trim();
            sendJson(res, 200, {
              name: String(first.name || label.split(',')[0] || address).trim(),
              formattedAddress: label || address,
              lat: Number(first.lat),
              lng: Number(first.lon),
            });
            return true;
          }
        }
      } catch {
        // fall through
      }
      sendJson(res, 404, { error: { message: `Could not locate "${address}".` } });
      return true;
    }

    if (coords) {
      try {
        const revRes = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(String(coords.lat))}&longitude=${encodeURIComponent(String(coords.lng))}&localityLanguage=en`,
          { signal: AbortSignal.timeout(5000) }
        );
        if (revRes.ok) {
          const revData = await revRes.json();
          const city = revData.city || revData.locality || revData.principalSubdivision;
          if (city) {
            const parts = [city, revData.principalSubdivision, revData.countryName]
              .filter((v) => typeof v === 'string' && v.trim())
              .filter((v, idx, arr) => arr.findIndex((x) => x.toLowerCase() === v.toLowerCase()) === idx);
            sendJson(res, 200, {
              name: city,
              formattedAddress: parts.join(', '),
              lat: coords.lat,
              lng: coords.lng,
            });
            return true;
          }
        }
      } catch {
        // try Nominatim
      }
      try {
        const nomRes = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(String(coords.lat))}&lon=${encodeURIComponent(String(coords.lng))}&accept-language=en`,
          {
            headers: { 'User-Agent': 'Calander.Q/1.0 (desktop-weather)' },
            signal: AbortSignal.timeout(5000),
          }
        );
        if (nomRes.ok) {
          const nomData = await nomRes.json();
          const addr = nomData?.address || {};
          const city = addr.city || addr.town || addr.village || addr.suburb || addr.county || addr.state;
          if (city) {
            const parts = [city, addr.state, addr.country]
              .filter((v) => typeof v === 'string' && v.trim())
              .filter((v, idx, arr) => arr.findIndex((x) => x.toLowerCase() === v.toLowerCase()) === idx);
            sendJson(res, 200, {
              name: city,
              formattedAddress: parts.join(', '),
              lat: coords.lat,
              lng: coords.lng,
            });
            return true;
          }
        }
      } catch {
        // fall through
      }
      sendJson(res, 200, {
        name: 'Current Location',
        formattedAddress: `${coords.lat.toFixed(2)}°, ${coords.lng.toFixed(2)}°`,
        lat: coords.lat,
        lng: coords.lng,
      });
      return true;
    }

    sendJson(res, 400, { error: { message: 'Address or coordinates required.' } });
    return true;
  }

  if (pathname === '/api/locate') {
    try {
      const r1 = await fetch('https://ipwho.is/', { signal: AbortSignal.timeout(5000) });
      if (r1.ok) {
        const d = await r1.json();
        if (d.success !== false && typeof d.latitude === 'number' && typeof d.longitude === 'number') {
          const city = d.city || d.region || d.country || 'Current Location';
          const parts = [city, d.region, d.country]
            .filter((v) => typeof v === 'string' && v.trim())
            .filter((v, idx, arr) => arr.findIndex((x) => x.toLowerCase() === v.toLowerCase()) === idx);
          sendJson(res, 200, {
            name: city,
            formattedAddress: parts.join(', '),
            lat: d.latitude,
            lng: d.longitude,
          });
          return true;
        }
      }
    } catch {
      // try fallback provider
    }
    try {
      const r2 = await fetch('https://get.geojs.io/v1/ip/geo.json', { signal: AbortSignal.timeout(5000) });
      if (r2.ok) {
        const d = await r2.json();
        const lat = Number(d.latitude);
        const lng = Number(d.longitude);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          const city = d.city || d.region || d.country || 'Current Location';
          const parts = [city, d.region, d.country]
            .filter((v) => typeof v === 'string' && v.trim())
            .filter((v, idx, arr) => arr.findIndex((x) => x.toLowerCase() === v.toLowerCase()) === idx);
          sendJson(res, 200, {
            name: city,
            formattedAddress: parts.join(', '),
            lat,
            lng,
          });
          return true;
        }
      }
    } catch {
      // ignore
    }
    sendJson(res, 404, { error: { message: 'Unable to detect approximate location automatically.' } });
    return true;
  }

  return false;
}

function startEmbeddedDistServer() {
  if (serverUrl) return Promise.resolve(serverUrl);
  const distDir = path.resolve(__dirname, '..', 'dist');

  return new Promise((resolve) => {
    staticServer = http.createServer(async (req, res) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Method Not Allowed');
        return;
      }

      let reqUrl;
      let decodedPath = '/index.html';
      try {
        reqUrl = new URL(req.url || '/', 'http://localhost');
        decodedPath = decodeURIComponent(reqUrl.pathname === '/' ? '/index.html' : reqUrl.pathname);
      } catch {
        res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Bad Request');
        return;
      }

      // Handle local desktop API routes (weather, geocode, autocomplete, IP location)
      if (reqUrl.pathname.startsWith('/api/')) {
        const handled = await handleApiRequest(reqUrl, res);
        if (handled) return;
        sendJson(res, 404, { error: { message: 'Endpoint not available in local mode.' } });
        return;
      }

      const relPath = decodedPath.replace(/^\/+/, '');
      let filePath = path.resolve(distDir, relPath);

      // Strict trailing-separator confinement prevents prefix-bypass traversal
      if (
        !filePath.startsWith(distDir + path.sep) ||
        !fs.existsSync(filePath) ||
        fs.lstatSync(filePath).isSymbolicLink() ||
        fs.statSync(filePath).isDirectory()
      ) {
        filePath = path.join(distDir, 'index.html');
      }

      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
      });
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      fs.createReadStream(filePath).pipe(res);
    });

    staticServer.listen(0, '127.0.0.1', () => {
      const addr = staticServer.address();
      // Use localhost (not 127.0.0.1) so Firebase Google Auth recognizes the authorized domain
      serverUrl = `http://localhost:${addr.port}`;
      resolve(serverUrl);
    });
  });
}

function getAppIconPath() {
  const packagedIcon = path.join(__dirname, '..', 'dist', 'android-chrome-512x512.png');
  if (fs.existsSync(packagedIcon)) return packagedIcon;
  return path.join(__dirname, '..', 'public', 'android-chrome-512x512.png');
}

function isSafeExternalUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isOAuthPopupUrl(rawUrl) {
  if (!rawUrl || rawUrl === 'about:blank') return true;
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1') return true;
    if (
      host === 'accounts.google.com' ||
      host === 'apis.google.com' ||
      host === 'www.googleapis.com' ||
      host.endsWith('.firebaseapp.com') ||
      host.endsWith('.web.app') ||
      host.endsWith('.google.com')
    ) {
      return parsed.protocol === 'https:';
    }
    return false;
  } catch {
    return false;
  }
}

function configurePermissions() {
  const ses = session.defaultSession;

  ses.setPermissionCheckHandler((_webContents, permission) => {
    if (permission === 'notifications') return true;
    if (permission === 'geolocation') {
      return geolocationPermissionDecision !== false;
    }
    return false;
  });

  ses.setPermissionRequestHandler(async (_webContents, permission, callback) => {
    if (permission === 'notifications') {
      callback(true);
      return;
    }
    if (permission === 'geolocation') {
      if (geolocationPermissionDecision !== null) {
        callback(geolocationPermissionDecision);
        return;
      }
      try {
        const result = await dialog.showMessageBox(mainWindow || undefined, {
          type: 'question',
          buttons: ['Allow', 'Not now'],
          defaultId: 0,
          cancelId: 1,
          title: 'Location permission',
          message: 'Allow Calander.Q to access your location for local weather?',
          detail: 'Used only to display your local weather forecast.',
        });
        geolocationPermissionDecision = result.response === 0;
        callback(geolocationPermissionDecision);
      } catch {
        callback(true);
      }
      return;
    }
    callback(false);
  });
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    title: 'Calander.Q',
    icon: getAppIconPath(),
    backgroundColor: '#0A0908',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
    },
  });

  // Allow Firebase / Google OAuth sign-in popups inside Electron; open unrelated links in system browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isOAuthPopupUrl(url)) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 520,
          height: 680,
          autoHideMenuBar: true,
          parent: mainWindow || undefined,
          webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            webSecurity: true,
          },
        },
      };
    }
    if (isSafeExternalUrl(url)) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, targetUrl) => {
    try {
      const allowedOrigin = new URL(serverUrl).origin;
      const targetOrigin = new URL(targetUrl).origin;
      if (targetOrigin !== allowedOrigin) {
        event.preventDefault();
        if (isSafeExternalUrl(targetUrl)) {
          shell.openExternal(targetUrl);
        }
      }
    } catch {
      event.preventDefault();
    }
  });

  mainWindow.loadURL(`${serverUrl}/?open=calendar`);
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  configurePermissions();
  await startEmbeddedDistServer();
  createMainWindow();

  try {
    const icon = nativeImage.createFromPath(getAppIconPath()).resize({ width: 16, height: 16 });
    tray = new Tray(icon);
    tray.setToolTip('Calander.Q');
    tray.setContextMenu(
      Menu.buildFromTemplate([
        { label: 'Open Calander.Q', click: () => (mainWindow ? mainWindow.show() : createMainWindow()) },
        { type: 'separator' },
        { label: 'Quit', click: () => app.quit() },
      ])
    );
  } catch {
    // Tray optional if icon unavailable
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on('window-all-closed', () => {
  if (staticServer) {
    try {
      staticServer.close();
    } catch {
      // ignore
    }
  }
  if (process.platform !== 'darwin') app.quit();
});
