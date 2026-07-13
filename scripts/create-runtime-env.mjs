import { mkdir, readFile, writeFile } from 'node:fs/promises';

const loadEnvFile = async (fileName) => {
  try {
    const text = await readFile(fileName, 'utf8');
    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#') || !line.includes('=')) continue;

      const equalsAt = line.indexOf('=');
      const key = line.slice(0, equalsAt).trim();
      let value = line.slice(equalsAt + 1).trim();

      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      if (key && process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  } catch {
    // Optional env files are allowed to be missing.
  }
};

await loadEnvFile('.env');
await loadEnvFile('.env.local');

const firebaseConfig =
  process.env.VITE_FIREBASE_CONFIG ||
  (process.env.FIREBASE_API_KEY
    ? JSON.stringify({
        apiKey: process.env.FIREBASE_API_KEY,
        authDomain: process.env.FIREBASE_AUTH_DOMAIN,
        projectId: process.env.FIREBASE_PROJECT_ID,
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.FIREBASE_APP_ID,
        measurementId: process.env.FIREBASE_MEASUREMENT_ID
      })
    : '');

const appId = process.env.VITE_APP_ID || process.env.APP_ID || '';
const authToken = process.env.VITE_INITIAL_AUTH_TOKEN || process.env.INITIAL_AUTH_TOKEN || '';

const asJsValue = (value) => (value ? JSON.stringify(value) : 'undefined');

const output = `var __firebase_config = ${asJsValue(firebaseConfig)};
var __app_id = ${asJsValue(appId)};
var __initial_auth_token = ${asJsValue(authToken)};
`;

await mkdir('public', { recursive: true });
await writeFile('public/runtime-env.js', output);
