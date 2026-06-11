import './globals.css';
import Sidebar from '@/components/Sidebar';

export const metadata = {
  title: 'Amnistirovan FamQ - Birthday Bot Panel',
  description: 'Панель управления Discord-ботом дней рождения',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <div className="layout-container">
          <Sidebar />
          <main className="main-content">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
