import { NextResponse } from 'next/server';
import { readDb } from '@/lib/db';

export async function GET() {
  const db = readDb();
  const birthdays = db.birthdays || [];
  const guildsCount = Object.keys(db.guilds || {}).length;
  
  // Рассчитываем ближайшие дни рождения
  const today = new Date();
  const tMonth = today.getMonth() + 1;
  const tDay = today.getDate();
  
  const sortedBirthdays = [...birthdays].sort((a, b) => {
    // Вычисляем разницу дней от сегодня
    const aNext = new Date(today.getFullYear(), a.birth_month - 1, a.birth_day);
    if (aNext < today) {
      aNext.setFullYear(today.getFullYear() + 1);
    }
    
    const bNext = new Date(today.getFullYear(), b.birth_month - 1, b.birth_day);
    if (bNext < today) {
      bNext.setFullYear(today.getFullYear() + 1);
    }
    
    return aNext - bNext;
  });

  // Берем топ 5 ближайших
  const upcoming = sortedBirthdays.slice(0, 5);

  return NextResponse.json({
    totalBirthdays: birthdays.length,
    totalGuilds: guildsCount,
    upcoming: upcoming
  });
}
