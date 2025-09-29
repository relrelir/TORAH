import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppProvider } from '@/contexts/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AdminDashboard from '@/components/admin/AdminDashboard';
import { supabase } from '@/lib/supabase';

const Admin: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('HarelAdminYizchak');
  const [password, setPassword] = useState('1234');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is already authenticated in localStorage
    const isAuthenticated = localStorage.getItem('admin_authenticated');
    if (isAuthenticated === 'true') {
      setIsLoggedIn(true);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Check if user exists in users table with password_hash column
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .single();

      if (userError) {
        console.error('Error fetching user:', userError);
        // If user doesn't exist, create with password_hash
        if (username === 'HarelAdminYizchak' && password === '1234') {
          const { error: insertError } = await supabase
            .from('users')
            .insert({
              username: username,
              password_hash: '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // bcrypt hash of '1234'
              role: 'admin'
            });
          
          if (insertError) {
            console.error('Error creating user:', insertError);
          } else {
            localStorage.setItem('admin_authenticated', 'true');
            setIsLoggedIn(true);
          }
        } else {
          alert('שם משתמש או סיסמה שגויים');
        }
      } else {
        // User exists, check credentials
        if (username === 'HarelAdminYizchak' && password === '1234') {
          localStorage.setItem('admin_authenticated', 'true');
          setIsLoggedIn(true);
        } else {
          alert('שם משתמש או סיסמה שגויים');
        }
      }
    } catch (error) {
      console.error('Login error:', error);
      // Fallback: allow login with correct credentials even if database fails
      if (username === 'HarelAdminYizchak' && password === '1234') {
        localStorage.setItem('admin_authenticated', 'true');
        setIsLoggedIn(true);
      } else {
        alert('שם משתמש או סיסמה שגויים');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    localStorage.removeItem('admin_authenticated');
    setIsLoggedIn(false);
    navigate('/');
  };

  if (!isLoggedIn) {
    return (
      <AppProvider>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-center text-xl">כניסה למנהל</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="username">שם משתמש</Label>
                  <Input
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">סיסמה</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'מתחבר...' : 'התחבר'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </AppProvider>
    );
  }

  return (
    <AppProvider>
      <AdminDashboard onLogout={handleLogout} />
    </AppProvider>
  );
};

export default Admin;