const redis = require('redis');

const DEFAULT_TTL_SECONDS = 60 * 60;
const COMMAND_TIMEOUT_MS = 2000;

let client = null;
let connecting = null;

function withTimeout(promise) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Redis command timed out')), COMMAND_TIMEOUT_MS);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

// Redis is optional: on any failure the API reads from MongoDB
async function getClient() {
  if (!process.env.REDIS_HOSTNAME) return null;
  if (client && client.isOpen) return client;
  if (!connecting) {
    client = redis.createClient({
      socket: {
        host: process.env.REDIS_HOSTNAME,
        port: Number(process.env.REDIS_PORT),
        connectTimeout: 3000,
        reconnectStrategy: (retries) => (retries > 2 ? new Error('Redis reconnect attempts exhausted') : 500),
      },
      password: process.env.REDIS_PASSWORD,
    });
    client.on('error', (err) => console.error(`Redis error: ${err.message}`));
    connecting = client
      .connect()
      .catch((err) => {
        console.error(`Redis unavailable: ${err.message}`);
        client = null;
      })
      .finally(() => {
        connecting = null;
      });
  }
  await connecting;
  return client && client.isOpen ? client : null;
}

async function getJSON(key) {
  try {
    const c = await getClient();
    if (!c) return null;
    const value = await withTimeout(c.get(key));
    return value ? JSON.parse(value) : null;
  } catch (err) {
    console.error(`Redis get failed: ${err.message}`);
    return null;
  }
}

async function setJSON(key, value, ttl = DEFAULT_TTL_SECONDS) {
  try {
    const c = await getClient();
    if (c) await withTimeout(c.set(key, JSON.stringify(value), { expiration: { type: 'EX', value: ttl } }));
  } catch (err) {
    console.error(`Redis set failed: ${err.message}`);
  }
}

async function del(...keys) {
  try {
    const c = await getClient();
    if (!c) return false;
    await withTimeout(c.del(keys));
    return true;
  } catch (err) {
    console.error(`Redis del failed: ${err.message}`);
    return false;
  }
}

async function ping() {
  const c = await getClient();
  if (!c) throw new Error('Redis not connected');
  return withTimeout(c.ping());
}

async function disconnect() {
  if (client && client.isOpen) await client.quit();
  client = null;
}

module.exports = { getJSON, setJSON, del, ping, disconnect };
