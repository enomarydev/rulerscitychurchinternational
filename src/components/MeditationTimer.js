import React, { useState, useEffect, useRef } from 'react';
import { 
  PlayIcon, 
  PauseIcon, 
  StopIcon, 
  ClockIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon
} from '@heroicons/react/24/outline';

const MeditationTimer = () => {
  const [duration, setDuration] = useState(5); // minutes
  const [timeLeft, setTimeLeft] = useState(300); // seconds
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const intervalRef = useRef(null);

  const presetDurations = [
    { label: '3 min', value: 3 },
    { label: '5 min', value: 5 },
    { label: '10 min', value: 10 },
    { label: '15 min', value: 15 },
    { label: '20 min', value: 20 },
    { label: '30 min', value: 30 }
  ];

  const meditationPrompts = [
    "Focus on your breathing. Breathe in God's peace, breathe out your worries.",
    "Reflect on God's love for you. You are fearfully and wonderfully made.",
    "Think about something you're grateful for today.",
    "Meditate on the words: 'Be still and know that I am God.' - Psalm 46:10",
    "Consider how God has been faithful in your life.",
    "Pray for peace in your heart and mind."
  ];

  useEffect(() => {
    setTimeLeft(duration * 60);
  }, [duration]);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setIsRunning(false);
            setIsFinished(true);
            if (soundEnabled) {
              // In a real app, you'd play a gentle chime sound here
              console.log('Meditation complete - play sound');
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isRunning, timeLeft, soundEnabled]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    setIsRunning(true);
    setIsFinished(false);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleStop = () => {
    setIsRunning(false);
    setTimeLeft(duration * 60);
    setIsFinished(false);
  };

  const handleDurationChange = (newDuration) => {
    if (!isRunning) {
      setDuration(newDuration);
      setTimeLeft(newDuration * 60);
      setIsFinished(false);
    }
  };

  const progress = ((duration * 60 - timeLeft) / (duration * 60)) * 100;
  const currentPrompt = meditationPrompts[Math.floor((progress / 100) * meditationPrompts.length)] || meditationPrompts[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Meditation Timer
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Take time to be still and connect with God
          </p>
        </div>

        {/* Main Timer Card */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          {/* Timer Display */}
          <div className="p-8 text-center">
            <div className="relative w-64 h-64 mx-auto mb-8">
              {/* Progress Circle */}
              <svg className="w-64 h-64 transform -rotate-90" viewBox="0 0 256 256">
                <circle
                  cx="128"
                  cy="128"
                  r="112"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  className="text-gray-200 dark:text-gray-700"
                />
                <circle
                  cx="128"
                  cy="128"
                  r="112"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 112}`}
                  strokeDashoffset={`${2 * Math.PI * 112 * (1 - progress / 100)}`}
                  className="text-primary-500 transition-all duration-1000 ease-linear"
                  strokeLinecap="round"
                />
              </svg>
              
              {/* Time Display */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                    {formatTime(timeLeft)}
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {isFinished ? 'Complete!' : isRunning ? 'Meditating...' : 'Ready to begin'}
                  </div>
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center space-x-4 mb-8">
              {!isRunning ? (
                <button
                  onClick={handleStart}
                  className="flex items-center justify-center w-16 h-16 bg-primary-600 hover:bg-primary-700 text-white rounded-full shadow-lg transition-all duration-200 transform hover:scale-105"
                >
                  <PlayIcon className="w-8 h-8 ml-1" />
                </button>
              ) : (
                <button
                  onClick={handlePause}
                  className="flex items-center justify-center w-16 h-16 bg-yellow-500 hover:bg-yellow-600 text-white rounded-full shadow-lg transition-all duration-200 transform hover:scale-105"
                >
                  <PauseIcon className="w-8 h-8" />
                </button>
              )}
              
              <button
                onClick={handleStop}
                className="flex items-center justify-center w-12 h-12 bg-gray-500 hover:bg-gray-600 text-white rounded-full shadow-lg transition-all duration-200 transform hover:scale-105"
              >
                <StopIcon className="w-6 h-6" />
              </button>
              
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`flex items-center justify-center w-12 h-12 rounded-full shadow-lg transition-all duration-200 transform hover:scale-105 ${
                  soundEnabled 
                    ? 'bg-green-500 hover:bg-green-600 text-white' 
                    : 'bg-gray-300 hover:bg-gray-400 text-gray-600'
                }`}
              >
                {soundEnabled ? (
                  <SpeakerWaveIcon className="w-6 h-6" />
                ) : (
                  <SpeakerXMarkIcon className="w-6 h-6" />
                )}
              </button>
            </div>

            {/* Duration Presets */}
            {!isRunning && (
              <div className="mb-8">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Choose duration:</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {presetDurations.map(preset => (
                    <button
                      key={preset.value}
                      onClick={() => handleDurationChange(preset.value)}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                        duration === preset.value
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Meditation Prompt */}
          <div className="bg-gradient-to-r from-primary-50 to-secondary-50 dark:from-primary-900/20 dark:to-secondary-900/20 p-6 border-t border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Meditation Focus
              </h3>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed italic">
                {currentPrompt}
              </p>
            </div>
          </div>
        </div>

        {/* Completion Message */}
        {isFinished && (
          <div className="mt-8 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-6 text-center">
            <div className="text-green-600 dark:text-green-400 mb-4">
              <ClockIcon className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold text-green-900 dark:text-green-100 mb-2">
              Meditation Complete! 🙏
            </h3>
            <p className="text-green-700 dark:text-green-300 mb-4">
              You've spent {duration} minutes in quiet reflection with God. Well done!
            </p>
            <button
              onClick={handleStop}
              className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors duration-200"
            >
              Start Another Session
            </button>
          </div>
        )}

        {/* Tips */}
        <div className="mt-8 bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Meditation Tips
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0"></div>
              <p>Find a quiet, comfortable place where you won't be disturbed</p>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0"></div>
              <p>Focus on your breathing and let your mind settle</p>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0"></div>
              <p>It's okay if your mind wanders - gently bring it back</p>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-2 h-2 bg-primary-500 rounded-full mt-2 flex-shrink-0"></div>
              <p>End with a prayer of gratitude</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MeditationTimer;
