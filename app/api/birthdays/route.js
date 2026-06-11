import { NextResponse } from 'next/server';
import { readDb, writeDb, fetchDiscordName } from '@/lib/db';

export async function GET() {
  const db = readDb();
  return NextResponse.json(db.birthdays || []);
}

export async function POST(request) {
  try {
    const { user_id, guild_id, birth_day, birth_month, birth_year } = await request.json();

    if (!user_id || !guild_id || !birth_day || !birth_month) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const day = parseInt(birth_day);
    const month = parseInt(birth_month);
    const year = birth_year ? parseInt(birth_year) : null;

    if (isNaN(day) || day < 1 || day > 31) {
      return NextResponse.json({ error: 'Invalid day' }, { status: 400 });
    }
    if (isNaN(month) || month < 1 || month > 12) {
      return NextResponse.json({ error: 'Invalid month' }, { status: 400 });
    }
    if (year !== null && (isNaN(year) || year < 1900 || year > new Date().getFullYear())) {
      return NextResponse.json({ error: 'Invalid year' }, { status: 400 });
    }

    // Проверка корректности даты
    const checkYear = year || 2000;
    const testDate = new Date(checkYear, month - 1, day);
    if (testDate.getFullYear() !== checkYear || testDate.getMonth() !== month - 1 || testDate.getDate() !== day) {
      return NextResponse.json({ error: 'Invalid date (e.g. Feb 30)' }, { status: 400 });
    }

    const db = readDb();
    if (!db.birthdays) db.birthdays = [];

    const index = db.birthdays.findIndex(
      (b) => b.user_id === String(user_id) && b.guild_id === String(guild_id)
    );

    const existing = index > -1 ? db.birthdays[index] : {};

    // Запрашиваем имена из Discord API
    const username = await fetchDiscordName('users', user_id);
    const guildName = await fetchDiscordName('guilds', guild_id);

    const birthdayRecord = {
      user_id: String(user_id),
      guild_id: String(guild_id),
      birth_day: day,
      birth_month: month,
      birth_year: year,
      username: username || existing.username || `Участник (${user_id})`,
      guild_name: guildName || existing.guild_name || `Сервер (${guild_id})`
    };

    if (index > -1) {
      db.birthdays[index] = birthdayRecord;
    } else {
      db.birthdays.push(birthdayRecord);
    }

    const success = writeDb(db);
    if (success) {
      return NextResponse.json({ success: true, birthday: birthdayRecord });
    } else {
      return NextResponse.json({ error: 'Failed to write to database' }, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    let user_id = searchParams.get('user_id');
    let guild_id = searchParams.get('guild_id');

    if (!user_id || !guild_id) {
      const body = await request.json().catch(() => ({}));
      user_id = body.user_id;
      guild_id = body.guild_id;
    }

    if (!user_id || !guild_id) {
      return NextResponse.json({ error: 'Missing user_id or guild_id' }, { status: 400 });
    }

    const db = readDb();
    if (!db.birthdays) db.birthdays = [];

    const initialLen = db.birthdays.length;
    db.birthdays = db.birthdays.filter(
      (b) => !(b.user_id === String(user_id) && b.guild_id === String(guild_id))
    );

    if (db.birthdays.length === initialLen) {
      return NextResponse.json({ error: 'Birthday record not found' }, { status: 404 });
    }

    const success = writeDb(db);
    if (success) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ error: 'Failed to write to database' }, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
