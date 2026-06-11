import { NextResponse } from 'next/server';
import { readDb, writeDb, fetchDiscordName } from '@/lib/db';

export async function GET() {
  const db = readDb();
  const configs = [];
  
  if (db.guilds) {
    for (const [guild_id, cfg] of Object.entries(db.guilds)) {
      configs.push({
        guild_id,
        congrats_channel_id: cfg.congrats_channel_id,
        guild_name: cfg.guild_name || `Сервер (${guild_id})`
      });
    }
  }
  
  return NextResponse.json(configs);
}

export async function POST(request) {
  try {
    const { guild_id, congrats_channel_id } = await request.json();

    if (!guild_id || !congrats_channel_id) {
      return NextResponse.json({ error: 'Missing guild_id or congrats_channel_id' }, { status: 400 });
    }

    const db = readDb();
    if (!db.guilds) db.guilds = {};

    const existing = db.guilds[String(guild_id)] || {};

    // Запрашиваем имя сервера из Discord API
    const guildName = await fetchDiscordName('guilds', guild_id);

    db.guilds[String(guild_id)] = {
      congrats_channel_id: String(congrats_channel_id),
      guild_name: guildName || existing.guild_name || `Сервер (${guild_id})`
    };

    const success = writeDb(db);
    if (success) {
      return NextResponse.json({ success: true, guild_id, congrats_channel_id, guild_name: db.guilds[String(guild_id)].guild_name });
    } else {
      return NextResponse.json({ error: 'Failed to write to database' }, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
