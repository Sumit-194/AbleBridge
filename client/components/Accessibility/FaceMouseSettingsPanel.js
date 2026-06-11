/**
 * FaceMouseSettingsPanel.js
 *
 * Settings panel for the Face Mouse accessibility feature.
 * Embedded inside the existing AccessibilityToolbar panel.
 *
 * Controls:
 *   - Toggle On/Off
 *   - Gesture Mode: Blink vs Dwell
 *   - Sensitivity X / Y sliders
 *   - Dwell Duration slider
 *   - Calibration button
 *   - Status indicator (active / face lost / inactive)
 */
import { useFaceMouse } from '../../context/FaceMouseContext';
import { useState } from 'react';

export default function FaceMouseSettingsPanel() {
  const {
    isActive,
    faceLost,
    gestureMode,
    sensitivity,
    dwellDuration,
    startFaceMouse,
    stopFaceMouse,
    setGestureMode,
    setSensitivity,
    setDwellDuration,
    startCalibration,
  } = useFaceMouse();

  const [starting, setStarting] = useState(false);
  const [error,    setError]    = useState('');

  const handleToggle = async () => {
    setError('');
    if (isActive) {
      stopFaceMouse();
    } else {
      setStarting(true);
      try {
        await startFaceMouse();
        // Wait one React tick so setIsActive(true) flushes to DOM before we open calibration
        setTimeout(() => startCalibration(), 50);
      } catch (e) {
        if (e?.name === 'NotAllowedError') {
          setError('Camera access denied. Please allow camera access in browser settings.');
        } else {
          setError('Failed to start: ' + (e?.message || 'Unknown error'));
        }
      } finally {
        setStarting(false);
      }
    }
  };

  const statusDot = isActive
    ? faceLost ? 'bg-red-400' : 'bg-emerald-400 animate-pulse'
    : 'bg-gray-400';

  const statusText = isActive
    ? faceLost ? 'Face Lost' : 'Tracking Active'
    : 'Disabled';

  return (
    <div className="mt-4 border-t border-gray-100 dark:border-gray-700 pt-4 space-y-4">
      {/* Section header */}
      <div className="flex items-center gap-2">
        <span className="text-lg">🎭</span>
        <p className="text-xs text-gray-400 uppercase tracking-widest font-semibold">
          Face Mouse Control
        </p>
      </div>

      {/* Status + Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${statusDot}`} />
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{statusText}</span>
        </div>
        <button
          onClick={handleToggle}
          disabled={starting}
          aria-pressed={isActive}
          aria-label={isActive ? 'Turn off Face Mouse' : 'Turn on Face Mouse'}
          className={`relative w-11 h-6 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-able-teal focus:ring-offset-1 ${
            isActive ? 'bg-able-teal' : 'bg-gray-300 dark:bg-gray-600'
          } disabled:opacity-50`}
        >
          <span
            className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all duration-300 ${
              isActive ? 'left-5.5 left-[22px]' : 'left-0.5'
            }`}
          />
        </button>
      </div>

      {/* Error message */}
      {error && (
        <p role="alert" className="text-xs text-red-500 bg-red-50 dark:bg-red-900/20 rounded-lg p-2">
          ⚠️ {error}
        </p>
      )}

      {/* Calibrate button */}
      {isActive && !faceLost && (
        <button
          onClick={startCalibration}
          className="w-full text-sm py-2 rounded-xl border border-able-teal text-able-teal dark:text-able-teal-light hover:bg-able-teal/10 font-semibold transition"
          aria-label="Recalibrate face tracking to your screen"
        >
          🎯 Recalibrate
        </button>
      )}

      {/* Gesture Mode */}
      <div>
        <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">Click Method</p>
        <div className="flex gap-2">
          {[
            { id: 'dwell', label: '⌛ Dwell', desc: 'Stare to click' },
            { id: 'blink', label: '😉 Blink', desc: 'Blink to click' },
          ].map(({ id, label, desc }) => (
            <button
              key={id}
              onClick={() => setGestureMode(id)}
              aria-pressed={gestureMode === id}
              title={desc}
              className={`flex-1 py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                gestureMode === id
                  ? 'bg-able-teal text-white border-able-teal'
                  : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:border-able-teal'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Dwell Duration (only when in dwell mode) */}
      {gestureMode === 'dwell' && (
        <div>
          <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 flex items-center justify-between mb-1">
            Dwell Time <span className="text-able-teal">{(dwellDuration / 1000).toFixed(1)}s</span>
          </label>
          <input
            type="range"
            min={500}
            max={3000}
            step={100}
            value={dwellDuration}
            onChange={(e) => setDwellDuration(Number(e.target.value))}
            className="w-full h-2 rounded-lg accent-able-teal"
            aria-label="Dwell click duration"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-0.5">
            <span>0.5s</span><span>Fast</span><span>3s</span>
          </div>
        </div>
      )}

      {/* Sensitivity X */}
      <div>
        <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 flex items-center justify-between mb-1">
          Horizontal Sensitivity <span className="text-able-teal">{sensitivity.x.toFixed(1)}×</span>
        </label>
        <input
          type="range"
          min={0.5}
          max={3}
          step={0.1}
          value={sensitivity.x}
          onChange={(e) => setSensitivity(Number(e.target.value), sensitivity.y)}
          className="w-full h-2 rounded-lg accent-able-teal"
          aria-label="Horizontal tracking sensitivity"
        />
      </div>

      {/* Sensitivity Y */}
      <div>
        <label className="text-xs font-semibold text-gray-600 dark:text-gray-400 flex items-center justify-between mb-1">
          Vertical Sensitivity <span className="text-able-teal">{sensitivity.y.toFixed(1)}×</span>
        </label>
        <input
          type="range"
          min={0.5}
          max={3}
          step={0.1}
          value={sensitivity.y}
          onChange={(e) => setSensitivity(sensitivity.x, Number(e.target.value))}
          className="w-full h-2 rounded-lg accent-able-teal"
          aria-label="Vertical tracking sensitivity"
        />
      </div>

      {/* Info tip */}
      <p className="text-[10px] text-gray-400 text-center leading-snug">
        Face Mouse uses your webcam to track head movement. <br />
        Camera data never leaves your device.
      </p>
    </div>
  );
}
