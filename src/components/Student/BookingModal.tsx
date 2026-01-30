import { useState } from 'react';
import { X, Calendar, Clock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import type { CoachWithProfile } from '../../types/database';

interface BookingModalProps {
  coach: CoachWithProfile;
  onClose: () => void;
  onSuccess: () => void;
}

export default function BookingModal({ coach, onClose, onSuccess }: BookingModalProps) {
  const { user } = useAuth();
  const [bookingDate, setBookingDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedSlot) return;

    setLoading(true);
    setError('');

    try {
      const [startTime, endTime] = selectedSlot.split('-');

      const { error: bookingError } = await supabase
        .from('bookings')
        .insert({
          student_id: user.id,
          coach_id: coach.id,
          booking_date: bookingDate,
          start_time: startTime,
          end_time: endTime,
          message: message || null,
          status: 'pending',
        });

      if (bookingError) throw bookingError;

      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : '預約失敗');
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  const groupedAvailability = coach.availability.reduce((acc, slot) => {
    if (!acc[slot.day_of_week]) {
      acc[slot.day_of_week] = [];
    }
    acc[slot.day_of_week].push(slot);
    return acc;
  }, {} as Record<number, typeof coach.availability>);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">預約課程</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex items-center gap-4 mb-6 p-4 bg-gray-50 rounded-xl">
            {coach.profiles.avatar_url ? (
              <img
                src={coach.profiles.avatar_url}
                alt={coach.profiles.full_name}
                className="w-16 h-16 rounded-full object-cover"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold">
                {coach.profiles.full_name.charAt(0)}
              </div>
            )}
            <div>
              <h3 className="text-xl font-bold text-gray-900">
                {coach.profiles.full_name}
              </h3>
              <p className="text-gray-600">
                ${coach.price_min.toLocaleString()} - ${coach.price_max.toLocaleString()} / 堂
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                選擇日期
              </label>
              <input
                type="date"
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                min={today}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                選擇時段
              </label>
              <div className="space-y-4">
                {Object.entries(groupedAvailability).map(([dayOfWeek, slots]) => (
                  <div key={dayOfWeek} className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3">
                      週{weekDays[parseInt(dayOfWeek)]}
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      {slots.map((slot) => {
                        const slotValue = `${slot.start_time}-${slot.end_time}`;
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => setSelectedSlot(slotValue)}
                            className={`p-3 rounded-lg border-2 transition ${
                              selectedSlot === slotValue
                                ? 'border-blue-600 bg-blue-50 text-blue-700'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            {slot.start_time.slice(0, 5)} - {slot.end_time.slice(0, 5)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                給教練的訊息（選填）
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                placeholder="您可以在這裡描述您的健身目標或特殊需求..."
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={loading || !bookingDate || !selectedSlot}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? '送出中...' : '確認預約'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
