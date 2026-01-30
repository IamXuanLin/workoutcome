import { Clock, Star, Award } from 'lucide-react';
import type { CoachWithProfile } from '../../types/database';

interface CoachCardProps {
  coach: CoachWithProfile;
  onBook: (coach: CoachWithProfile) => void;
}

export default function CoachCard({ coach, onBook }: CoachCardProps) {
  const { profiles } = coach;

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  const availableDays = coach.availability
    .map(slot => weekDays[slot.day_of_week])
    .filter((day, index, self) => self.indexOf(day) === index)
    .join('、');

  return (
    <div className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group">
      <div className="relative h-48 bg-gradient-to-br from-blue-500 to-blue-700">
        <div className="absolute inset-0 flex items-center justify-center">
          {profiles.avatar_url ? (
            <img
              src={profiles.avatar_url}
              alt={profiles.full_name}
              className="w-32 h-32 rounded-full border-4 border-white shadow-lg object-cover"
            />
          ) : (
            <div className="w-32 h-32 rounded-full border-4 border-white shadow-lg bg-white flex items-center justify-center">
              <span className="text-4xl font-bold text-blue-600">
                {profiles.full_name.charAt(0)}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="p-6">
        <div className="text-center mb-4">
          <h3 className="text-2xl font-bold text-gray-900 mb-1">
            {profiles.full_name}
          </h3>
          <div className="flex items-center justify-center gap-1 text-blue-600">
            <Award className="w-4 h-4" />
            <span className="text-sm font-medium">
              {coach.years_experience} 年經驗
            </span>
          </div>
        </div>

        <div className="space-y-3 mb-5">
          <div>
            <h4 className="text-sm font-semibold text-gray-500 mb-2">專長領域</h4>
            <div className="flex flex-wrap gap-2">
              {coach.expertise.map((skill, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {coach.bio && (
            <div>
              <h4 className="text-sm font-semibold text-gray-500 mb-2">簡介</h4>
              <p className="text-sm text-gray-600 line-clamp-2">{coach.bio}</p>
            </div>
          )}

          <div>
            <h4 className="text-sm font-semibold text-gray-500 mb-2">課程收費</h4>
            <p className="text-lg font-bold text-gray-900">
              ${coach.price_min.toLocaleString()} - ${coach.price_max.toLocaleString()}
              <span className="text-sm font-normal text-gray-500"> / 堂</span>
            </p>
          </div>

          {coach.availability.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-500 mb-2 flex items-center gap-1">
                <Clock className="w-4 h-4" />
                可預約時段
              </h4>
              <p className="text-sm text-gray-600">
                週{availableDays}
              </p>
            </div>
          )}
        </div>

        <button
          onClick={() => onBook(coach)}
          className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-md hover:shadow-lg"
        >
          立即預約
        </button>
      </div>
    </div>
  );
}
