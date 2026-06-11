/**
 * FaceMouseContext.js  (v2 — fixes state sync + calibration trigger bugs)
 *
 * Fixes vs v1:
 * - setIsActive(true) now happens BEFORE startCalibration() is called
 *   so the panel UI reflects the correct state first.
 * - Dwell logic rewritten with a simpler, correct RAF approach:
 *   stores dwellStart + dwellPos as refs, resets on cursor movement > 30px.
 * - Scroll interval properly cleared on mouth close.
 * - Video element is stable (created once, reused on re-enable).
 */

import React, {
  createContext,
  useContext,
  useRef,
  useState,
  useCallback,
  useEffect,
} from 'react';
import faceEngine from '../utils/FaceTrackerEngine';
import {
  dispatchClick,
  dispatchMouseMove,
  dispatchScroll,
} from '../utils/FaceEventDispatcher';

const FaceMouseContext = createContext(null);

export function FaceMouseProvider({ children }) {
  const [isActive,      setIsActive]      = useState(false);
  const [cursorPos,     setCursorPos]     = useState({ x: -999, y: -999 });
  const [isClicking,    setIsClicking]    = useState(false);
  const [dwellProgress, setDwellProgress] = useState(0);
  const [isMouthOpen,   setIsMouthOpen]   = useState(false);
  const [faceLost,      setFaceLost]      = useState(false);
  const [gestureMode,   setGestureMode]   = useState('dwell');
  const [sensitivity,   setSensivityState] = useState({ x: 1.5, y: 1.5 });
  const [dwellDuration, setDwellDuration] = useState(1500);
  const [isCalibrating, setIsCalibrating] = useState(false);

  const videoRef      = useRef(null);
  const scrollInterval = useRef(null);
  const lastCursorRef  = useRef({ x: -999, y: -999 });

  // Dwell tracking refs
  const dwellRafRef   = useRef(null);
  const dwellStartRef = useRef(null);   // timestamp
  const dwellPosRef   = useRef(null);   // { x, y } at dwell start

  // Internal copy of gestureMode & dwellDuration for callbacks (avoids stale closures)
  const gestureModeRef   = useRef(gestureMode);
  const dwellDurationRef = useRef(dwellDuration);
  useEffect(() => { gestureModeRef.current   = gestureMode;   }, [gestureMode]);
  useEffect(() => { dwellDurationRef.current = dwellDuration; }, [dwellDuration]);

  // ── Dwell engine (pure RAF loop, runs when Face Mouse is active) ───────────
  useEffect(() => {
    if (!isActive) return;

    let rafId;
    const tick = () => {
      if (gestureModeRef.current !== 'dwell') {
        // Reset
        dwellStartRef.current = null;
        dwellPosRef.current   = null;
        setDwellProgress(0);
        rafId = requestAnimationFrame(tick);
        return;
      }

      const cur = lastCursorRef.current;

      if (!dwellStartRef.current || !dwellPosRef.current) {
        // Start a new dwell at the current position
        dwellStartRef.current = Date.now();
        dwellPosRef.current   = { ...cur };
      } else {
        const moved =
          Math.abs(cur.x - dwellPosRef.current.x) > 30 ||
          Math.abs(cur.y - dwellPosRef.current.y) > 30;

        if (moved) {
          // Reset on movement
          dwellStartRef.current = Date.now();
          dwellPosRef.current   = { ...cur };
          setDwellProgress(0);
        } else {
          const elapsed  = Date.now() - dwellStartRef.current;
          const progress = Math.min(1, elapsed / dwellDurationRef.current);
          setDwellProgress(progress);

          if (progress >= 1) {
            // Execute click
            dispatchClick(cur.x, cur.y);
            setIsClicking(true);
            setTimeout(() => setIsClicking(false), 200);
            // Reset after click with a small dead-zone pause
            dwellStartRef.current = Date.now() + 800; // pause 800ms before next dwell
            dwellPosRef.current   = { ...cur };
            setDwellProgress(0);
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isActive]);

  // ── Cursor Move ────────────────────────────────────────────────────────────
  const handleCursorMove = useCallback((normX, normY) => {
    const px = Math.round(normX * window.innerWidth);
    const py = Math.round(normY * window.innerHeight);
    setCursorPos({ x: px, y: py });
    lastCursorRef.current = { x: px, y: py };
    dispatchMouseMove(px, py);
  }, []);

  // ── Blink ──────────────────────────────────────────────────────────────────
  const handleBlink = useCallback((eye) => {
    if (gestureModeRef.current !== 'blink') return;
    const cur = lastCursorRef.current;
    if (eye === 'left' || eye === 'both') {
      dispatchClick(cur.x, cur.y);
      setIsClicking(true);
      setTimeout(() => setIsClicking(false), 200);
    }
    if (eye === 'right') dispatchScroll(-120);
  }, []);

  // ── Mouth Gesture ─────────────────────────────────────────────────────────
  const handleMouth = useCallback((dir) => {
    setIsMouthOpen(dir === 'open');
    if (dir === 'open') {
      if (!scrollInterval.current) {
        scrollInterval.current = setInterval(() => dispatchScroll(80), 120);
      }
    } else {
      clearInterval(scrollInterval.current);
      scrollInterval.current = null;
    }
  }, []);

  // ── Start / Stop ──────────────────────────────────────────────────────────
  const startFaceMouse = useCallback(async () => {
    // Create a hidden video element once
    if (!videoRef.current) {
      const video = document.createElement('video');
      video.setAttribute('playsinline', 'playsinline');
      video.setAttribute('muted', 'muted');
      video.muted = true;
      video.style.cssText =
        'position:fixed;bottom:0;right:0;width:1px;height:1px;opacity:0.01;pointer-events:none;z-index:-1;';
      document.body.appendChild(video);
      videoRef.current = video;
    }

    faceEngine.onCursorMove   = handleCursorMove;
    faceEngine.onBlink        = handleBlink;
    faceEngine.onMouthGesture = handleMouth;
    faceEngine.onFaceLost     = () => setFaceLost(true);
    faceEngine.onFaceFound    = () => setFaceLost(false);
    faceEngine.setSensitivity(sensitivity.x, sensitivity.y);

    await faceEngine.init(videoRef.current);
    await faceEngine.start();

    // Set isActive FIRST so the UI reflects the correct state immediately
    setIsActive(true);
    setFaceLost(false);
  }, [handleCursorMove, handleBlink, handleMouth, sensitivity]);

  const stopFaceMouse = useCallback(() => {
    faceEngine.stop();
    clearInterval(scrollInterval.current);
    scrollInterval.current = null;
    if (dwellRafRef.current) cancelAnimationFrame(dwellRafRef.current);
    dwellStartRef.current = null;
    dwellPosRef.current   = null;
    setIsActive(false);
    setCursorPos({ x: -999, y: -999 });
    setDwellProgress(0);
    setIsMouthOpen(false);
    setFaceLost(false);
  }, []);

  const setSensitivity = useCallback((x, y) => {
    setSensivityState({ x, y });
    faceEngine.setSensitivity(x, y);
  }, []);

  const startCalibration  = useCallback(() => setIsCalibrating(true),  []);
  const finishCalibration = useCallback((cal) => {
    if (cal) faceEngine.setCalibration(cal);
    setIsCalibrating(false);
  }, []);

  useEffect(() => () => faceEngine.stop(), []);

  return (
    <FaceMouseContext.Provider
      value={{
        isActive,
        cursorPos,
        isClicking,
        dwellProgress,
        isMouthOpen,
        faceLost,
        gestureMode,
        sensitivity,
        dwellDuration,
        isCalibrating,
        startFaceMouse,
        stopFaceMouse,
        setGestureMode,
        setSensitivity,
        setDwellDuration,
        startCalibration,
        finishCalibration,
      }}
    >
      {children}
    </FaceMouseContext.Provider>
  );
}

export function useFaceMouse() {
  const ctx = useContext(FaceMouseContext);
  if (!ctx) throw new Error('useFaceMouse must be used inside FaceMouseProvider');
  return ctx;
}
