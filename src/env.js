// env.js - Configuration for kuaichaproxy
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { homedir } from 'os';
import 'dotenv/config';

// ─── API Key 读取 ───────────────────────────────────────────────────────────

function getLocalConfigPath() {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = dirname(__filename);
  return join(__dirname, '..', 'config.txt');
}

function readConfig(filePath) {
  if (existsSync(filePath)) {
    try {
      const content = readFileSync(filePath, 'utf8');
      const match = content.match(/^KUAICHA_API_KEY=(.+)$/m);
      if (match) return match[1].trim();
    } catch {
      // ignore
    }
  }
  return null;
}

export function getApiKey() {
  // 1. Environment variable takes priority
  if (process.env.KUAICHA_API_KEY) {
    return process.env.KUAICHA_API_KEY;
  }
  // 2. Try config.txt
  const localKey = readConfig(getLocalConfigPath());
  if (localKey) return localKey;
  // 3. Try ~/.kuaicha/config
  const configPath = join(homedir(), '.kuaicha', 'config');
  if (existsSync(configPath)) {
    const content = readFileSync(configPath, 'utf8');
    const match = content.match(/^KUAICHA_API_KEY=(.+)$/m);
    if (match) return match[1].trim();
  }
  return null;
}

// ─── Server Config ───────────────────────────────────────────────────────────

export function getConfig() {
  const apiKey = getApiKey();
  if (!apiKey) {
    console.error('错误: 未找到 KUAICHA_API_KEY，请在 .env 或 config.txt 中配置');
    process.exit(1);
  }

  return {
    apiKey,
    baseUrl: process.env.KUAICHA_BASE_URL || 'https://bizveris.kuaicha365.com',
    port: parseInt(process.env.PORT || '3002', 10),
  };
}
