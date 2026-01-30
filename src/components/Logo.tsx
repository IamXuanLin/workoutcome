import { Dumbbell } from 'lucide-react';

interface LogoProps {
  size?: 'small' | 'medium' | 'large';
  showText?: boolean;
}

export default function Logo({ size = 'medium', showText = true }: LogoProps) {
  const sizeClasses = {
    small: 'w-6 h-6',
    medium: 'w-10 h-10',
    large: 'w-16 h-16',
  };

  const textSizes = {
    small: 'text-lg',
    medium: 'text-2xl',
    large: 'text-4xl',
  };

  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl rotate-6 opacity-20"></div>
        <div className="relative bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl p-2 shadow-lg">
          <Dumbbell className={`${sizeClasses[size]} text-white`} />
        </div>
      </div>
      {showText && (
        <div className="flex flex-col">
          <span className={`${textSizes[size]} font-bold text-gray-900 leading-tight`}>
            肌本盤
          </span>
          <span className="text-xs text-gray-500 tracking-wider">WorkOutcome</span>
        </div>
      )}
    </div>
  );
}
