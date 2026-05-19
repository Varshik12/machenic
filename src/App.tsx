import { useState, useEffect } from 'react';
import Auth from './components/Auth.tsx';
import Dashboard from './components/Dashboard.tsx';

export default function App() {
  const [user, setUser] = useState<{ token: string; mechanicId: string; name: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('automate_user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const handleAuthSuccess = (userData: { token: string; mechanicId: string; name: string }) => {
    localStorage.setItem('automate_user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('automate_user');
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-black border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {user ? (
        <Dashboard user={user} onLogout={handleLogout} />
      ) : (
        <Auth onSuccess={handleAuthSuccess} />
      )}
    </div>
  );
}
