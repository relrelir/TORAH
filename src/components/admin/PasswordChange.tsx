import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Key } from 'lucide-react';
import { getAuth, updatePassword, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';

const PasswordChange: React.FC = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setIsSuccess(false);

    if (newPassword !== confirmPassword) {
      setMessage('הסיסמאות החדשות אינן תואמות');
      return;
    }

    if (newPassword.length < 6) {
      setMessage('הסיסמה החדשה חייבת להכיל לפחות 6 תווים');
      return;
    }

    const auth = getAuth();
    const user = auth.currentUser;

    if (user && user.email) {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      try {
        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, newPassword);
        setMessage('הסיסמה שונתה בהצלחה');
        setIsSuccess(true);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } catch (error) {
        console.error('Error changing password:', error);
        if (error.code === 'auth/wrong-password') {
          setMessage('הסיסמה הנוכחית שגויה');
        } else {
          setMessage('אירעה שגיאה בעת שינוי הסיסמה');
        }
      }
    } else {
      setMessage('לא ניתן למצוא משתמש מחובר');
    }
  };

  return (
    <div dir="rtl">
      <Card className="max-w-md mx-auto elegant-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-right text-foreground">
            <Key className="h-5 w-5" />
            שינוי סיסמה
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2 text-right">
              <Label htmlFor="currentPassword" className="text-right block text-foreground">סיסמה נוכחית</Label>
              <Input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
                className="text-right"
              />
            </div>

            <div className="space-y-2 text-right">
              <Label htmlFor="newPassword" className="text-right block text-foreground">סיסמה חדשה</Label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className="text-right"
              />
            </div>

            <div className="space-y-2 text-right">
              <Label htmlFor="confirmPassword" className="text-right block text-foreground">אימות סיסמה חדשה</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="text-right"
              />
            </div>

            {message && (
              <Alert className={isSuccess ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950' : 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950'}>
                <AlertDescription className={`${isSuccess ? 'text-green-800 dark:text-green-200' : 'text-red-800 dark:text-red-200'} text-right`}>
                  {message}
                </AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full">
              עדכן סיסמה
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default PasswordChange;