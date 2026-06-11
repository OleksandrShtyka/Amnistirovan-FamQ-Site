'use client';

import { useState, useEffect } from 'react';
import styles from './birthdays.module.css';
import dashboardStyles from '../page.module.css'; // Переиспользуем некоторые общие стили таблиц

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

export default function BirthdaysPage() {
  const [birthdays, setBirthdays] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Поля формы
  const [userId, setUserId] = useState('');
  const [guildId, setGuildId] = useState('');
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');

  // Обратная связь
  const [feedback, setFeedback] = useState(null);

  const fetchBirthdays = () => {
    fetch('/api/birthdays')
      .then((res) => res.json())
      .then((data) => {
        setBirthdays(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load birthdays:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchBirthdays();
  }, []);

  const handleAddBirthday = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!userId || !guildId || !day || !month) {
      setFeedback({ type: 'error', message: 'Заполните обязательные поля (ID пользователя, ID сервера, День, Месяц)' });
      return;
    }

    try {
      const res = await fetch('/api/birthdays', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId.trim(),
          guild_id: guildId.trim(),
          birth_day: parseInt(day),
          birth_month: parseInt(month),
          birth_year: year ? parseInt(year) : null
        })
      });

      const data = await res.json();
      if (res.ok) {
        setFeedback({ type: 'success', message: 'День рождения успешно сохранен!' });
        // Сброс полей формы кроме ID сервера
        setUserId('');
        setDay('');
        setMonth('');
        setYear('');
        fetchBirthdays();
      } else {
        setFeedback({ type: 'error', message: `Ошибка: ${data.error || 'Не удалось сохранить'}` });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: 'Произошла ошибка при отправке запроса.' });
    }
  };

  const handleDeleteBirthday = async (uId, gId) => {
    if (!confirm('Вы уверены, что хотите удалить этот день рождения?')) return;

    try {
      const res = await fetch(`/api/birthdays?user_id=${uId}&guild_id=${gId}`, {
        method: 'DELETE'
      });

      if (res.ok) {
        setFeedback({ type: 'success', message: 'День рождения успешно удален!' });
        fetchBirthdays();
      } else {
        const data = await res.json();
        setFeedback({ type: 'error', message: `Ошибка: ${data.error || 'Не удалось удалить'}` });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: 'Произошла ошибка при отправке запроса.' });
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Управление Днями Рождения</h1>
          <p className={styles.subtitle}>Список зарегистрированных участников и ручное добавление данных</p>
        </div>
      </header>

      {feedback && (
        <div className={`${styles.feedback} ${feedback.type === 'success' ? styles.feedbackSuccess : styles.feedbackError}`}>
          {feedback.message}
        </div>
      )}

      <div className={styles.layout}>
        {/* Таблица */}
        <section className={styles.tableSection}>
          <div className={`${dashboardStyles.tableContainer} glass`}>
            {loading ? (
              <div className={dashboardStyles.noData}>Загрузка данных...</div>
            ) : birthdays.length > 0 ? (
              <table className={dashboardStyles.table}>
                <thead>
                  <tr>
                    <th>Пользователь (ID)</th>
                    <th>Сервер (ID)</th>
                    <th>Дата рождения</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {birthdays.map((b, idx) => (
                    <tr key={`${b.user_id}-${b.guild_id}-${idx}`}>
                      <td>
                        <div className={dashboardStyles.userBadge}>
                          <span style={{ fontWeight: '600' }}>{b.username || `Участник (${b.user_id})`}</span>
                          <span className={dashboardStyles.userId}>{b.user_id}</span>
                        </div>
                      </td>
                      <td>
                        <div className={dashboardStyles.userBadge}>
                          <span style={{ fontWeight: '500' }}>{b.guild_name || `Сервер (${b.guild_id})`}</span>
                          <span className={dashboardStyles.userId}>{b.guild_id}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`${dashboardStyles.badge} ${dashboardStyles.badgePrimary}`}>
                          {b.birth_day} {MONTH_NAMES[b.birth_month]} {b.birth_year ? `${b.birth_year} г.` : ''}
                        </span>
                      </td>
                      <td>
                        <button 
                          className={styles.actionBtn}
                          onClick={() => handleDeleteBirthday(b.user_id, b.guild_id)}
                        >
                          Удалить
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className={dashboardStyles.noData}>Дни рождения не найдены. Создайте первую запись справа!</div>
            )}
          </div>
        </section>

        {/* Форма добавления */}
        <aside className={`${styles.formSection} glass`}>
          <h2 className={styles.formTitle}>➕ Добавить / Изменить</h2>
          <form onSubmit={handleAddBirthday}>
            <div className={styles.formGroup}>
              <label className={styles.label}>ID пользователя Discord *</label>
              <input 
                type="text" 
                className={styles.input} 
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Например: 42168391740924016" 
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>ID сервера (Guild ID) *</label>
              <input 
                type="text" 
                className={styles.input} 
                value={guildId}
                onChange={(e) => setGuildId(e.target.value)}
                placeholder="Например: 12053912051259105" 
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Дата рождения *</label>
              <div className={styles.dateRow}>
                <input 
                  type="number" 
                  min="1" 
                  max="31"
                  className={styles.input} 
                  value={day}
                  onChange={(e) => setDay(e.target.value)}
                  placeholder="День" 
                  required
                />
                
                <select 
                  className={styles.input}
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  required
                >
                  <option value="">Месяц</option>
                  {Object.entries(MONTH_NAMES).map(([mVal, mName]) => (
                    <option key={mVal} value={mVal}>{mName}</option>
                  ))}
                </select>

                <input 
                  type="number" 
                  min="1900" 
                  max={new Date().getFullYear()}
                  className={styles.input} 
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="Год" 
                />
              </div>
              <small style={{ display: 'block', marginTop: '6px', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                Год указывать не обязательно
              </small>
            </div>

            <button type="submit" className={styles.submitBtn}>
              Сохранить
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
