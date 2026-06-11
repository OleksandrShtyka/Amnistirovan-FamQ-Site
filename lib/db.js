import fs from 'fs';
import path from 'path';

const dbPath = path.join(process.cwd(), '../birthdays.json');
const envPath = path.join(process.cwd(), '../.env');

export function readDb() {
  if (!fs.existsSync(dbPath)) {
    return { guilds: {}, birthdays: [] };
  }
  try {
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to read local DB in Web Panel:', error);
    return { guilds: {}, birthdays: [] };
  }
}

export function writeDb(data) {
  try {
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 4), 'utf8');
    return true;
  } catch (error) {
    console.error('Failed to write local DB in Web Panel:', error);
    return false;
  }
}

// Загружает DISCORD_TOKEN из файла .env в родительской директории
export function getDiscordToken() {
  if (!fs.existsSync(envPath)) return null;
  try {
    const content = fs.readFileSync(envPath, 'utf8');
    const match = content.match(/^DISCORD_TOKEN\s*=\s*(.+)$/m);
    return match ? match[1].trim() : null;
  } catch (error) {
    console.error('Failed to parse .env file:', error);
    return null;
  }
}

// Получает имя пользователя или сервера из Discord API
export async function fetchDiscordName(type, id) {
  const token = getDiscordToken();
  if (!token) {
    console.warn('DISCORD_TOKEN not found in env, unable to fetch names');
    return null;
  }
  try {
    const res = await fetch(`https://discord.com/api/v10/${type}/${id}`, {
      headers: {
        Authorization: `Bot ${token}`
      }
    });
    if (!res.ok) {
      console.warn(`Discord API returned status ${res.status} for ${type}/${id}`);
      return null;
    }
    const data = await res.json();
    return type === 'users' ? (data.global_name || data.username) : data.name;
  } catch (error) {
    console.error(`Error fetching Discord name for ${type}/${id}:`, error);
    return null;
  }
}
