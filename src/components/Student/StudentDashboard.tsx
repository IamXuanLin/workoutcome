import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import CoachCard from './CoachCard';
import BookingModal from './BookingModal';
import type { CoachWithProfile } from '../../types/database';
import { Calendar, LogOut } from 'lucide-react';
import Logo from '../Logo';

export default function StudentDashboard() {
  const { signOut, profile } = useAuth();
  const [coaches, setCoaches] = useState<CoachWithProfile[]>([]);
  const [selectedCoach, setSelectedCoach] = useState<CoachWithProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchCoaches = async () => {
    setLoading(true);
    const { data: coachesData, error } = await supabase
      .from('coaches')
      .select(`
        *,
        profiles(*),
        availability(*)
      `);

    if (!error && coachesData) {
      setCoaches(coachesData as unknown as CoachWithProfile[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCoaches();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Logo size="small" />
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-gray-500">學員</p>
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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">探索教練</h1>
          <p className="text-gray-600">選擇適合您的健身教練，開始您的健身旅程</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl shadow-lg h-96 animate-pulse">
                <div className="h-48 bg-gray-200 rounded-t-2xl"></div>
                <div className="p-6 space-y-3">
                  <div className="h-6 bg-gray-200 rounded w-3/4 mx-auto"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
                  <div className="h-20 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        ) : coaches.length === 0 ? (
          <div className="text-center py-16">
            <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">目前沒有教練</h3>
            <p className="text-gray-600">請稍後再回來查看</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coaches.map((coach) => (
              <CoachCard
                key={coach.id}
                coach={coach}
                onBook={setSelectedCoach}
              />
            ))}
          </div>
        )}
      </main>

      {selectedCoach && (
        <BookingModal
          coach={selectedCoach}
          onClose={() => setSelectedCoach(null)}
          onSuccess={() => {
            alert('預約成功！教練將會收到通知。');
          }}
        />
      )}
    </div>
  );
}
