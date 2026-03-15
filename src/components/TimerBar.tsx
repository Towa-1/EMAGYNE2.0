import React, { useState } from 'react';
import { Settings, Pause, Play } from 'lucide-react';

interface TimerBarProps {
  timeLeft: number;
  title: string;
  isSubmitted?: boolean;
  onTimeUpdate?: (newTimeInSeconds: number) => void;
  onExit?: () => void;
  isPaused?: boolean;
  onTogglePause?: () => void;
}

export const TimerBar: React.FC<TimerBarProps> = ({ timeLeft, title, isSubmitted, onTimeUpdate, onExit, isPaused, onTogglePause }) => {
  const [isHidden, setIsHidden] = useState(false);
  const [isEditingTime, setIsEditingTime] = useState(false);
  const [customMinutes, setCustomMinutes] = useState('');

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleTimeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = parseInt(customMinutes, 10);
    if (!isNaN(mins) && mins > 0 && onTimeUpdate) {
      onTimeUpdate(mins * 60);
    }
    setIsEditingTime(false);
    setCustomMinutes('');
  };

  if (isHidden) {
    return (
      <div className="bg-[#e53935] text-white px-4 py-2 flex justify-between items-center shadow-none mb-4 rounded-md sticky top-0 z-[999]">
        <div className="w-24 flex justify-start">
          {onExit && (
            <button 
              onClick={onExit}
              className="bg-[#e9ecef] hover:bg-[#dde0e3] text-[#212529] px-4 py-1.5 rounded text-sm font-[600] transition-colors border border-[#ced4da]"
            >
              Exit
            </button>
          )}
        </div>
        <div className="flex-1 flex justify-center">
          <button onClick={() => setIsHidden(false)} className="text-sm bg-[#e9ecef] text-[#212529] hover:bg-[#dde0e3] px-3 py-1 rounded border border-[#ced4da]">
            Show Timer
          </button>
        </div>
        <div className="w-24"></div>
      </div>
    );
  }

  return (
    <div className={`text-white px-4 py-3 flex justify-between items-center shadow-none mb-4 rounded-md sticky top-0 z-[999] ${
      isSubmitted ? 'bg-[#e53935]' : 
      isPaused ? 'bg-amber-600' : 
      timeLeft <= 600 ? 'animate-glow' : 'bg-[#e53935]'
    }`}>
      <div className="w-24 flex justify-start">
        {onExit && (
          <button 
            onClick={onExit}
            className="bg-[#e9ecef] hover:bg-[#dde0e3] text-[#212529] px-4 py-1.5 rounded text-sm font-[600] transition-colors border border-[#ced4da]"
          >
            Exit
          </button>
        )}
      </div>
      <div className="flex-1 flex justify-center items-center space-x-3">
        {isSubmitted ? (
          <span className="text-xl font-[600] tracking-wider">FINISHED</span>
        ) : isPaused ? (
          <>
            <span className="text-xl font-[600] tracking-wider bg-white/20 px-3 py-1 rounded">PAUSED</span>
            <span className="text-2xl font-mono font-[600] tracking-wider opacity-70">
              {formatTime(timeLeft)}
            </span>
            {onTogglePause && (
              <button 
                onClick={onTogglePause}
                className="flex items-center space-x-2 bg-white text-amber-600 hover:bg-gray-100 px-4 py-1.5 rounded font-bold transition-colors ml-2 shadow-sm"
                title="Resume timer"
              >
                <Play className="w-4 h-4" fill="currentColor" />
                <span>Resume</span>
              </button>
            )}
            <button 
              onClick={() => setIsEditingTime(!isEditingTime)}
              className="p-1 hover:bg-white/20 rounded transition-colors ml-2"
              title="Override timer"
            >
              <Settings className="w-5 h-5" />
            </button>
            {isEditingTime && (
              <form onSubmit={handleTimeSubmit} className="flex items-center space-x-2 ml-2">
                <input
                  type="number"
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(e.target.value)}
                  placeholder="Min"
                  className="w-16 px-2 py-1 text-black rounded text-sm"
                  min="1"
                />
                <button type="submit" className="bg-white/20 hover:bg-white/30 px-2 py-1 rounded text-sm">
                  Set
                </button>
              </form>
            )}
          </>
        ) : (
          <>
            <span className="text-xl font-[600]">Time left</span>
            <span className="text-2xl font-mono font-[600] tracking-wider">
              {formatTime(timeLeft)}
            </span>
            {onTogglePause && (
              <button 
                onClick={onTogglePause}
                className="p-1 hover:bg-white/20 rounded transition-colors ml-2"
                title="Pause timer"
              >
                <Pause className="w-5 h-5" fill="currentColor" />
              </button>
            )}
            <button 
              onClick={() => setIsEditingTime(!isEditingTime)}
              className="p-1 hover:bg-white/20 rounded transition-colors ml-2"
              title="Override timer"
            >
              <Settings className="w-5 h-5" />
            </button>
            {isEditingTime && (
              <form onSubmit={handleTimeSubmit} className="flex items-center space-x-2">
                <input
                  type="number"
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(e.target.value)}
                  placeholder="Mins"
                  className="w-16 px-2 py-1 text-black rounded text-sm"
                  autoFocus
                />
                <button type="submit" className="bg-white text-[#e53935] px-2 py-1 rounded text-sm font-bold">
                  Set
                </button>
              </form>
            )}
          </>
        )}
      </div>
      <div className="w-24 flex justify-end">
        <button 
          onClick={() => setIsHidden(true)}
          className="bg-[#e9ecef] hover:bg-[#dde0e3] text-[#212529] px-4 py-1.5 rounded text-sm font-[600] transition-colors border border-[#ced4da]"
        >
          Hide
        </button>
      </div>
    </div>
  );
};
