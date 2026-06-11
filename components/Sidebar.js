'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Sidebar() {
  const pathname = usePathname();

  // URL приглашения бота (замените CLIENT_ID на id вашего бота)
  // Права: Manage Channels, Read Messages, Send Messages, Embed Links, Manage Roles, Use Slash Commands
  const inviteUrl = "https://discord.com/api/oauth2/authorize?client_id=1514709231117406258&permissions=2415987776&scope=bot%20applications.commands";

  const navItems = [
    { name: '📊 Дашборд', path: '/' },
    { name: '🎂 Дни рождения', path: '/birthdays' },
    { name: '⚙️ Настройки серверов', path: '/guilds' }
  ];

  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar-brand">
          <span>🎉 Amnistirovan FamQ</span>
        </div>
        <nav>
          <ul className="nav-links">
            {navItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <li key={item.path} className={`nav-item ${isActive ? 'active' : ''}`}>
                  <Link href={item.path}>
                    {item.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      <div>
        <a 
          href={inviteUrl} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="invite-btn"
        >
          ➕ Пригласить бота
        </a>
      </div>
    </aside>
  );
}
