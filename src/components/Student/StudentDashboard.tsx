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
  const [debugInfo, setDebugInfo] = useState<any>(null);

  const fetchCoaches = async () => {
    setLoading(true);
    const { data: coachesData, error } = await supabase
      .from('coaches')
      .select(`
        *,
        profiles(*),
        availability(*)
      `);

    console.log('Fetching coaches result:', { coachesData, error });

    if (!error && coachesData) {
      // Filter out coaches with missing profile data to prevent crashes
      const validCoaches = coachesData.filter((coach: any) => {
        const hasProfile = !!coach.profiles;
        return hasProfile;
      });
      setDebugInfo({
        source: 'fetchCoaches',
        totalRawRecords: coachesData.length,
        validRecords: validCoaches.length,
        firstRawRecord: coachesData[0] || 'No data',
        error: error
      });
      setCoaches(validCoaches as unknown as CoachWithProfile[]);
    } else {
      console.error('Error fetching coaches:', error);
      setDebugInfo({ error });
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

            {/* Debug Info Section */}
            <div className="mt-8 p-4 bg-gray-100 rounded-lg text-left max-w-2xl mx-auto">
              <h4 className="text-sm font-bold text-gray-700 mb-2">Debug Information (請截圖提供給開發人員)</h4>
              <p className="text-xs text-gray-500 mb-2">
                如果這裡顯示 "profiles: null"，代表資料庫權限(RLS)尚未修復。
              </p>
              <pre className="text-xs font-mono text-gray-800 bg-white p-4 rounded border overflow-auto max-h-64">
                {JSON.stringify(debugInfo, null, 2)}
              </pre>
            </div>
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
