'use client';

import { useState, useEffect } from 'react';
import styles from './page.module.css';

const MONTH_NAMES = {
  1: "января",
  2: "февраля",
  3: "марта",
  4: "апреля",
  5: "мая",
  6: "июня",
  7: "июля",
  8: "августа",
  9: "сентября",
  10: "октября",
  11: "ноября",
  12: "декабря"
};

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalBirthdays: 0,
    totalGuilds: 0,
    upcoming: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load dashboard stats:', err);
        setLoading(false);
      });
  }, []);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Дашборд управления</h1>
        <p className={styles.subtitle}>Статистика и мониторинг работы Discord-бота поздравлений</p>
      </header>

      {loading ? (
        <div className={styles.noData}>Загрузка статистики...</div>
      ) : (
        <>
          <div className={styles.grid}>
            <div className={`${styles.card} glass`}>
              <span className={styles.cardTitle}>🎂 Всего дней рождения</span>
              <span className={styles.cardValue}>{stats.totalBirthdays}</span>
            </div>

            <div className={`${styles.card} glass`}>
              <span className={styles.cardTitle}>🖥️ Активных серверов</span>
              <span className={styles.cardValue}>{stats.totalGuilds}</span>
            </div>

            <div className={`${styles.card} glass`} style={{ borderLeft: '3px solid var(--text-success)' }}>
              <span className={styles.cardTitle}>🟢 Статус бота</span>
              <span className={styles.cardValue} style={{ color: 'var(--text-success)' }}>ONLINE</span>
            </div>
          </div>

          <section className={styles.upcomingSection}>
            <h2 className={styles.sectionTitle}>📅 Ближайшие дни рождения</h2>
            <div className={`${styles.tableContainer} glass`}>
              {stats.upcoming && stats.upcoming.length > 0 ? (
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Пользователь (ID)</th>
                      <th>Сервер (ID)</th>
                      <th>Дата рождения</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.upcoming.map((b, idx) => (
                      <tr key={`${b.user_id}-${b.guild_id}-${idx}`}>
                        <td>
                          <div className={styles.userBadge}>
                            <span style={{ fontWeight: '600' }}>{b.username || `Участник (${b.user_id})`}</span>
                            <span className={styles.userId}>{b.user_id}</span>
                          </div>
                        </td>
                        <td>
                          <div className={styles.userBadge}>
                            <span style={{ fontWeight: '500' }}>{b.guild_name || `Сервер (${b.guild_id})`}</span>
                            <span className={styles.userId}>{b.guild_id}</span>
                          </div>
                        </td>
                        <td>
                          <span className={`${styles.badge} ${styles.badgePrimary}`}>
                            {b.birth_day} {MONTH_NAMES[b.birth_month]} {b.birth_year ? `${b.birth_year} г.` : ''}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className={styles.noData}>Дни рождения пока не зарегистрированы.</div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
