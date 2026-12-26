const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\asus\\.gemini\\antigravity-ide\\brain\\82ac5773-80fd-48da-a9d5-7696e93435c7';
const PUBLIC_SNAPS_DIR = path.resolve(__dirname, 'client', 'public', 'snaps');

if (!fs.existsSync(PUBLIC_SNAPS_DIR)) {
  fs.mkdirSync(PUBLIC_SNAPS_DIR, { recursive: true });
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function getAuthToken(email, password) {
  const res = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const json = await res.json();
  if (!json.success || !json.data?.accessToken) {
    throw new Error(`Failed to login as ${email}: ` + JSON.stringify(json));
  }
  return json.data.accessToken;
}

async function run() {
  console.log('[Snap] 1. Fetching learner and mentor auth tokens...');
  const learnerToken = await getAuthToken('learner@skillswap.com', 'password123');
  const mentorToken = await getAuthToken('mentor@skillswap.com', 'password123');
  console.log('[Snap] Tokens retrieved successfully.');

  const tempProfileDir = path.join(os.tmpdir(), 'chrome_snap_' + Date.now());
  fs.mkdirSync(tempProfileDir, { recursive: true });

  console.log('[Snap] 2. Launching headless Chrome with remote debugging...');
  const chrome = spawn(CHROME_PATH, [
    '--headless=new',
    '--remote-debugging-port=9333',
    `--user-data-dir=${tempProfileDir}`,
    '--window-size=1366,860',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-extensions',
    '--disable-dev-shm-usage',
    '--no-first-run',
    '--no-default-browser-check',
    'about:blank',
  ]);

  await sleep(2000);

  try {
    // Get target websocket
    const listRes = await fetch('http://127.0.0.1:9333/json/list');
    const list = await listRes.json();
    console.log('[Snap] Targets found:', list.length);
    const target = list.find((t) => t.type === 'page') || list[0];
    if (!target || !target.webSocketDebuggerUrl) {
      throw new Error('No Chrome page target found: ' + JSON.stringify(list));
    }

    console.log('[Snap] Connecting to Chrome DevTools WebSocket at', target.webSocketDebuggerUrl);
    const ws = new WebSocket(target.webSocketDebuggerUrl);

    let idSeq = 1;
    const pending = new Map();

    ws.onmessage = (event) => {
      try {
        const text = typeof event.data === 'string' ? event.data : event.data.toString();
        const data = JSON.parse(text);
        if (data.id && pending.has(data.id)) {
          const { resolve, reject, method } = pending.get(data.id);
          pending.delete(data.id);
          // console.log(`[CDP << ${data.id}] response received for ${method}`);
          if (data.error) {
            console.error(`[CDP ${method} Error]:`, data.error);
            reject(new Error(JSON.stringify(data.error)));
          } else {
            resolve(data.result);
          }
        }
      } catch (err) {
        console.error('[Snap onmessage Error]:', err);
      }
    };

    if (ws.readyState !== 1) {
      await new Promise((resolve, reject) => {
        ws.onopen = resolve;
        ws.onerror = reject;
      });
    }
    console.log('[Snap] WebSocket opened successfully.');

    function call(method, params = {}) {
      return new Promise((resolve, reject) => {
        const id = idSeq++;
        pending.set(id, { resolve, reject, method });
        // console.log(`[CDP >> ${id}]`, method);
        ws.send(JSON.stringify({ id, method, params }));
      });
    }

    await call('Page.enable');
    await call('Runtime.enable');
    await call('Emulation.setDeviceMetricsOverride', {
      width: 1366,
      height: 860,
      deviceScaleFactor: 1.5,
      mobile: false,
    });

    async function navigateAndSnap(url, token, filename, description, waitTime = 1800) {
      console.log(`[Snap] Capturing: ${filename} - ${description}...`);
      
      // Navigate to page
      await call('Page.navigate', { url });
      await sleep(1000);

      // If token provided, inject into localStorage and reload
      if (token) {
        await call('Runtime.evaluate', {
          expression: `localStorage.setItem('skillswap_token', '${token}');`,
        });
        await call('Page.navigate', { url });
        await sleep(waitTime);
      } else {
        await call('Runtime.evaluate', {
          expression: `localStorage.removeItem('skillswap_token');`,
        });
        await call('Page.navigate', { url });
        await sleep(waitTime);
      }

      // Capture screenshot
      const { data } = await call('Page.captureScreenshot', { format: 'png' });
      const buffer = Buffer.from(data, 'base64');

      const artifactPath = path.join(ARTIFACT_DIR, filename);
      const publicPath = path.join(PUBLIC_SNAPS_DIR, filename);

      fs.writeFileSync(artifactPath, buffer);
      fs.writeFileSync(publicPath, buffer);
      console.log(`  ✅ Saved ${filename} (${buffer.length} bytes) to artifact and client/public/snaps`);
    }

    // 4.1.1 Fig. 4.8 – Login and Registration Interface
    await navigateAndSnap('http://localhost:5173/login', null, 'Fig_4_8_Login_Interface.png', 'Fig. 4.8 – Login Interface', 1500);
    await navigateAndSnap('http://localhost:5173/register', null, 'Fig_4_8b_Register_Interface.png', 'Fig. 4.8b – Registration Interface', 1500);

    // 4.1.2 Fig. 4.9 – User Dashboard
    await navigateAndSnap('http://localhost:5173/dashboard', learnerToken, 'Fig_4_9_User_Dashboard.png', 'Fig. 4.9 – User Dashboard', 2000);

    // 4.1.3 Fig. 4.10 – Session Management Interface (Learner Perspective)
    await navigateAndSnap('http://localhost:5173/sessions', learnerToken, 'Fig_4_10_Session_Management_Interface.png', 'Fig. 4.10 – Session Management Interface', 2000);

    // 4.1.4 Fig. 4.11 – Mentor Dashboard (Mentor Session & Availability Management)
    await navigateAndSnap('http://localhost:5173/sessions', mentorToken, 'Fig_4_11_Mentor_Dashboard.png', 'Fig. 4.11 – Mentor Dashboard (Incoming Requests & Session Management)', 2000);
    await navigateAndSnap('http://localhost:5173/circles', mentorToken, 'Fig_4_11b_Mentor_Retainer_Circles.png', 'Fig. 4.11b – Mentor Retainer Circles & Revenue Hub', 2000);

    // 4.1.5 Credit and Transaction Management Interface
    await navigateAndSnap('http://localhost:5173/wallet', learnerToken, 'Fig_4_12_Credit_Transaction_Interface.png', 'Fig. 4.12 – Credit and Transaction Management Interface', 2000);

    console.log('[Snap] ALL SCREENSHOTS CAPTURED SUCCESSFULLY! 🚀');
    ws.close();
  } finally {
    chrome.kill();
    try {
      fs.rmSync(tempProfileDir, { recursive: true, force: true });
    } catch {}
  }
}

run().catch((err) => {
  console.error('[Snap Error]:', err);
  process.exit(1);
});
