import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { LogOut, User, Clock, Calendar } from 'lucide-react';
import Logo from '../Logo';
import CoachProfile from './CoachProfile';
import AvailabilityManager from './AvailabilityManager';
import BookingRequests from './BookingRequests';

export default function CoachDashboard() {
  const { signOut, profile } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'availability' | 'bookings'>('profile');

  const tabs = [
    { id: 'profile' as const, label: '個人檔案', icon: User },
    { id: 'availability' as const, label: '時段管理', icon: Clock },
    { id: 'bookings' as const, label: '預約管理', icon: Calendar },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Logo size="small" />
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-gray-500">教練</p>
                <p className="font-semibold text-gray-900">{profile?.full_name}</p>
              </div>
              <button
                onClick={signOut}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition"
                title="登出"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">教練管理中心</h1>
          <p className="text-gray-600">管理您的個人檔案、可預約時段和學員預約</p>
        </div>

        <div className="flex gap-4 mb-6 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div>
          {activeTab === 'profile' && <CoachProfile />}
          {activeTab === 'availability' && <AvailabilityManager />}
          {activeTab === 'bookings' && <BookingRequests />}
        </div>
      </main>
    </div>
  );
}
