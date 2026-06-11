'use client';

import { useState, useEffect } from 'react';
import styles from './guilds.module.css';
import dashboardStyles from '../page.module.css'; // Переиспользуем общие стили таблиц

export default function GuildsPage() {
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Поля формы
  const [guildId, setGuildId] = useState('');
  const [channelId, setChannelId] = useState('');

  // Обратная связь
  const [feedback, setFeedback] = useState(null);

  const fetchConfigs = () => {
    fetch('/api/config')
      .then((res) => res.json())
      .then((data) => {
        setConfigs(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load configs:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchConfigs();
  }, []);

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    setFeedback(null);

    if (!guildId || !channelId) {
      setFeedback({ type: 'error', message: 'Заполните все поля!' });
      return;
    }

    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guild_id: guildId.trim(),
          congrats_channel_id: channelId.trim()
        })
      });

      const data = await res.json();
      if (res.ok) {
        setFeedback({ type: 'success', message: 'Настройки сервера успешно сохранены!' });
        setGuildId('');
        setChannelId('');
        fetchConfigs();
      } else {
        setFeedback({ type: 'error', message: `Ошибка: ${data.error || 'Не удалось сохранить'}` });
      }
    } catch (err) {
      setFeedback({ type: 'error', message: 'Произошла ошибка при отправке запроса.' });
    }
  };

  const handleEditConfig = (gId, cId) => {
    setGuildId(gId);
    setChannelId(cId);
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Настройки серверов</h1>
        <p className={styles.subtitle}>Конфигурация текстовых каналов поздравлений для каждого сервера Discord</p>
      </header>

      {feedback && (
        <div className={`${styles.feedback} ${feedback.type === 'success' ? styles.feedbackSuccess : styles.feedbackError}`}>
          {feedback.message}
        </div>
      )}

      <div className={styles.layout}>
        {/* Список серверов */}
        <section className={styles.tableSection}>
          <div className={`${dashboardStyles.tableContainer} glass`}>
            {loading ? (
              <div className={dashboardStyles.noData}>Загрузка данных...</div>
            ) : configs.length > 0 ? (
              <table className={dashboardStyles.table}>
                <thead>
                  <tr>
                    <th>Сервер (Guild ID)</th>
                    <th>Канал поздравлений (Channel ID)</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {configs.map((cfg) => (
                    <tr key={cfg.guild_id}>
                      <td>
                        <div className={dashboardStyles.userBadge}>
                          <span style={{ fontWeight: '600' }}>{cfg.guild_name || `Сервер (${cfg.guild_id})`}</span>
                          <span className={dashboardStyles.userId}>{cfg.guild_id}</span>
                        </div>
                      </td>
                      <td>
                        <span className={dashboardStyles.userId}>{cfg.congrats_channel_id}</span>
                      </td>
                      <td>
                        <button 
                          className={styles.submitBtn} 
                          style={{ margin: 0, padding: '6px 12px', fontSize: '0.85rem', width: 'auto' }}
                          onClick={() => handleEditConfig(cfg.guild_id, cfg.congrats_channel_id)}
                        >
                          Редактировать
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className={dashboardStyles.noData}>Активные серверы не настроены. Добавьте первый сервер справа!</div>
            )}
          </div>
        </section>

        {/* Форма редактирования */}
        <aside className={`${styles.formSection} glass`}>
          <h2 className={styles.formTitle}>⚙️ Настроить сервер</h2>
          <form onSubmit={handleSaveConfig}>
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
              <label className={styles.label}>ID канала поздравлений *</label>
              <input 
                type="text" 
                className={styles.input} 
                value={channelId}
                onChange={(e) => setChannelId(e.target.value)}
                placeholder="Например: 98765432109876543" 
                required
              />
            </div>

            <button type="submit" className={styles.submitBtn}>
              Сохранить настройки
            </button>
          </form>
        </aside>
      </div>
    </div>
  );
}
