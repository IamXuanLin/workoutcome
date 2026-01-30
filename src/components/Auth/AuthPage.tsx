import { useState } from 'react';
import LoginForm from './LoginForm';
import SignUpForm from './SignUpForm';
import Logo from '../Logo';

export default function AuthPage() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <Logo size="large" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {mode === 'login' ? '歡迎光臨' : '加入肌本盤'}
          </h1>
          <p className="text-gray-600">
            {mode === 'login'
              ? '登入您的帳號以繼續'
              : '建立帳號開始您的健身之旅'}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          {mode === 'login' ? (
            <LoginForm onToggleMode={() => setMode('signup')} />
          ) : (
            <SignUpForm onToggleMode={() => setMode('login')} />
          )}
        </div>
      </div>
    </div>
  );
}
