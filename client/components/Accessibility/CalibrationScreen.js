/**
 * CalibrationScreen.js
 *
 * Full-screen calibration overlay. 
 * Guides the user through looking at 4 corners so the FaceTrackerEngine 
 * can map their specific head movement range to the screen viewport.
 *
 * Flow: 4 corners → each held for 2s → stores min/max pitch+yaw → done.
 */
import { useEffect, useRef, useState } from 'react';
import { useFaceMouse } from '../../context/FaceMouseContext';
import faceEngine from '../../utils/FaceTrackerEngine';

const CORNERS = [
  { label: 'Top Left',     x: '10%',  y: '10%',  corner: 'tl' },
  { label: 'Top Right',    x: '90%',  y: '10%',  corner: 'tr' },
  { label: 'Bottom Right', x: '90%',  y: '90%',  corner: 'br' },
  { label: 'Bottom Left',  x: '10%',  y: '90%',  corner: 'bl' },
];
const HOLD_DURATION = 2000; // ms to hold gaze at each corner

export default function CalibrationScreen() {
  const { isCalibrating, finishCalibration } = useFaceMouse();
  const [step,      setStep]      = useState(0);
  const [progress,  setProgress]  = useState(0);
  const [snapshots, setSnapshots] = useState([]);

  const timerRef  = useRef(null);
  const startRef  = useRef(null);
  const rafRef    = useRef(null);

  // Intercept FaceEngine cursor output during calibration
  useEffect(() => {
    if (!isCalibrating) return;
    setStep(0);
    setProgress(0);
    setSnapshots([]);
  }, [isCalibrating]);

  // Capture gaze position for a corner
  const captureCorner = (cornerIdx) => {
    startRef.current = Date.now();

    // Override engine cursor handler temporarily
    const prev = faceEngine.onCursorMove;
    let samples = [];

    faceEngine.onCursorMove = (nx, ny) => {
      samples.push({ x: nx, y: ny });
    };

    const tick = () => {
      const elapsed = Date.now() - startRef.current;
      setProgress(Math.min(1, elapsed / HOLD_DURATION));

      if (elapsed < HOLD_DURATION) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        faceEngine.onCursorMove = prev;

        // Compute average position from samples
        if (samples.length > 0) {
          const avgX = samples.reduce((s, p) => s + p.x, 0) / samples.length;
          const avgY = samples.reduce((s, p) => s + p.y, 0) / samples.length;
          setSnapshots((prev) => [...prev, { idx: cornerIdx, x: avgX, y: avgY }]);
        }

        const next = cornerIdx + 1;
        setProgress(0);

        if (next < CORNERS.length) {
          setStep(next);
          setTimeout(() => captureCorner(next), 700);
        } else {
          // Done! Compute calibration bounds
          setStep(CORNERS.length); // show "done" state
        }
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  // Watch snapshots to detect completion
  useEffect(() => {
    if (snapshots.length === CORNERS.length) {
      const xs = snapshots.map((s) => s.x);
      const ys = snapshots.map((s) => s.y);
      const cal = {
        minX: Math.min(...xs),
        maxX: Math.max(...xs),
        minY: Math.min(...ys),
        maxY: Math.max(...ys),
      };
      setTimeout(() => finishCalibration(cal), 1000);
    }
  }, [snapshots, finishCalibration]);

  const skipCalibration = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    finishCalibration({ minX: 0.3, maxX: 0.7, minY: 0.25, maxY: 0.65 });
  };

  if (!isCalibrating) return null;

  const isDone = step >= CORNERS.length;
  const current = CORNERS[step] || CORNERS[CORNERS.length - 1];
  const circumference = 2 * Math.PI * 28;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Face Mouse Calibration"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.88)',
        zIndex: 999999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
      }}
    >
      {/* Target indicator at each corner */}
      {!isDone && (
        <div style={{ position: 'absolute', left: current.x, top: current.y, transform: 'translate(-50%,-50%)' }}>
          <svg width="70" height="70">
            <circle cx="35" cy="35" r="28" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="5" />
            <circle
              cx="35" cy="35" r="28"
              fill="none" stroke="#0d9488" strokeWidth="5"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              strokeLinecap="round"
              transform="rotate(-90 35 35)"
              style={{ transition: 'stroke-dashoffset 80ms linear' }}
            />
            <circle cx="35" cy="35" r="7" fill="#0d9488" />
          </svg>
        </div>
      )}

      {/* Instruction card in center */}
      <div style={{
        background: 'rgba(255,255,255,0.06)',
        border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: '20px',
        padding: '40px 48px',
        textAlign: 'center',
        maxWidth: '440px',
        backdropFilter: 'blur(16px)',
        color: '#fff',
      }}>
        {isDone ? (
          <>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>✅</div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '8px' }}>
              Calibration Complete!
            </h2>
            <p style={{ color: 'rgba(255,255,255,.65)', fontSize: '0.95rem' }}>
              Face Mouse is now precisely tailored to your head movement range.
            </p>
          </>
        ) : (
          <>
            <div style={{ fontSize: '36px', marginBottom: '12px' }}>👁️</div>
            <h2 id="cal-title" style={{ fontSize: '1.4rem', fontWeight: '700', marginBottom: '8px' }}>
              {step === 0 ? 'Calibration' : `Step ${step + 1} of ${CORNERS.length}`}
            </h2>
            <p style={{ color: 'rgba(255,255,255,.7)', fontSize: '0.95rem', marginBottom: '24px' }}>
              {step === 0
                ? 'Look at the glowing dot in each corner while keeping your head straight. Hold for 2 seconds.'
                : `Look at the glowing dot in the ${current.label} and hold for 2 seconds.`}
            </p>

            {/* Step dots */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '28px' }}>
              {CORNERS.map((_, i) => (
                <div key={i} style={{
                  width: 12, height: 12, borderRadius: '50%',
                  background: i < step ? '#0d9488' : i === step ? '#fff' : 'rgba(255,255,255,0.25)',
                }} />
              ))}
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              {step === 0 && (
                <button
                  onClick={() => captureCorner(0)}
                  style={{
                    background: 'linear-gradient(135deg, #0d9488, #7c3aed)',
                    color: '#fff',
                    border: 'none',
                    padding: '12px 28px',
                    borderRadius: '9999px',
                    fontWeight: '700',
                    fontSize: '1rem',
                    cursor: 'pointer',
                  }}
                >
                  Start Calibration →
                </button>
              )}
              <button
                onClick={skipCalibration}
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  color: '#fff',
                  border: '1px solid rgba(255,255,255,0.2)',
                  padding: '12px 20px',
                  borderRadius: '9999px',
                  fontWeight: '600',
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                }}
              >
                Skip
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
