// Loads secrets for dev/test scripts from a .env file. Nothing sensitive is
// ever hardcoded in the repository: copy .env.example to .env and fill it in.
//
// Search order (first value per key wins, real environment variables win over all):
//   1. CASTARRO_ENV_FILE  2. <repo root>/.env
const fs = require("node:fs");
const path = require("node:path");

const REPO_ROOT = path.resolve(__dirname, "..", "..");

function parseEnvFile(filePath) {
  const values = {};
  let text;
  try {
    text = fs.readFileSync(filePath, "utf8").replace(/^\uFEFF/, "");
  } catch (_error) {
    return values;
  }
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    let [key, ...rest] = line.split("=");
    key = key.trim().replace(/^export\s+/, "");
    let value = rest.join("=").trim();
    if (value.length >= 2 && value[0] === value[value.length - 1] && (value[0] === '"' || value[0] === "'")) {
      value = value.slice(1, -1);
    } else if (value.includes(" #")) {
      value = value.split(" #")[0].trimEnd();
    }
    if (key) values[key] = value;
  }
  return values;
}

function loadEnv() {
  const candidates = [process.env.CASTARRO_ENV_FILE, path.join(REPO_ROOT, ".env")].filter(Boolean);
  for (const candidate of candidates) {
    for (const [key, value] of Object.entries(parseEnvFile(candidate))) {
      if (process.env[key] === undefined) process.env[key] = value;
    }
  }
}

function requireEnv(name) {
  const value = String(process.env[name] || "").trim();
  if (!value) {
    console.error(`${name} is not set. Add it to your .env file (see .env.example).`);
    process.exit(1);
  }
  return value;
}

function artifactDir(scriptName) {
  const dir = process.env.CASTARRO_ARTIFACT_DIR || path.join(REPO_ROOT, "test-results", scriptName);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

loadEnv();

module.exports = { REPO_ROOT, loadEnv, parseEnvFile, requireEnv, artifactDir };
