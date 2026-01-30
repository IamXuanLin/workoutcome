import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import type { Coach } from '../../types/database';
import { Save } from 'lucide-react';

export default function CoachProfile() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [coach, setCoach] = useState<Coach | null>(null);
  const [expertise, setExpertise] = useState<string[]>([]);
  const [expertiseInput, setExpertiseInput] = useState('');
  const [priceMin, setPriceMin] = useState(0);
  const [priceMax, setPriceMax] = useState(0);
  const [bio, setBio] = useState('');
  const [yearsExperience, setYearsExperience] = useState(0);

  useEffect(() => {
    if (user) {
      fetchCoachProfile();
    }
  }, [user]);

  const fetchCoachProfile = async () => {
    if (!user) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('coaches')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (!error && data) {
      setCoach(data);
      setExpertise(data.expertise);
      setPriceMin(data.price_min);
      setPriceMax(data.price_max);
      setBio(data.bio);
      setYearsExperience(data.years_experience);
    }
    setLoading(false);
  };

  const handleAddExpertise = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && expertiseInput.trim()) {
      e.preventDefault();
      if (!expertise.includes(expertiseInput.trim())) {
        setExpertise([...expertise, expertiseInput.trim()]);
      }
      setExpertiseInput('');
    }
  };

  const handleRemoveExpertise = (item: string) => {
    setExpertise(expertise.filter(e => e !== item));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    const { error } = await supabase
      .from('coaches')
      .update({
        expertise,
        price_min: priceMin,
        price_max: priceMax,
        bio,
        years_experience: yearsExperience,
      })
      .eq('id', user.id);

    if (!error) {
      alert('個人檔案已更新！');
    } else {
      alert('更新失敗，請稍後再試');
    }
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-10 bg-gray-200 rounded w-1/3"></div>
        <div className="h-32 bg-gray-200 rounded"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">個人檔案設定</h2>

      <form onSubmit={handleSave} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            專長領域
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {expertise.map((item, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium flex items-center gap-2"
              >
                {item}
                <button
                  type="button"
                  onClick={() => handleRemoveExpertise(item)}
                  className="text-blue-600 hover:text-blue-800"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <input
            type="text"
            value={expertiseInput}
            onChange={(e) => setExpertiseInput(e.target.value)}
            onKeyDown={handleAddExpertise}
            placeholder="輸入專長後按 Enter（例如：重訓、有氧、瑜伽）"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              最低收費（元/堂）
            </label>
            <input
              type="number"
              value={priceMin}
              onChange={(e) => setPriceMin(parseInt(e.target.value) || 0)}
              min="0"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              最高收費（元/堂）
            </label>
            <input
              type="number"
              value={priceMax}
              onChange={(e) => setPriceMax(parseInt(e.target.value) || 0)}
              min="0"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            執教經驗（年）
          </label>
          <input
            type="number"
            value={yearsExperience}
            onChange={(e) => setYearsExperience(parseInt(e.target.value) || 0)}
            min="0"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            個人簡介
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={4}
            placeholder="介紹您的教學理念、專業背景或特色..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Save className="w-5 h-5" />
          {saving ? '儲存中...' : '儲存變更'}
        </button>
      </form>
    </div>
  );
}
