/**
 * FaceTrackerEngine.js
 * 
 * Singleton class that manages the MediaPipe FaceLandmarker WASM model.
 * Runs a requestAnimationFrame loop on a <video> element and emits:
 *   - onCursorMove(normX, normY)     : Head pose 0..1 coords
 *   - onBlink(eye)                   : 'left' | 'right' | 'both'
 *   - onMouthGesture(dir)            : 'open' | 'closed'
 *
 * FACE MESH LANDMARK INDICES (MediaPipe 478-point model):
 *   Left Eye  : outer=33, inner=133, top=159, bottom=145
 *   Right Eye : outer=263, inner=362, top=386, bottom=374
 *   Mouth     : top=13, bottom=14, left=61, right=291
 *   Nose tip  : 1
 *   Chin      : 175
 */

const EAR_BLINK_THRESHOLD = 0.18;  // Eye Aspect Ratio below this = blink
const MAR_OPEN_THRESHOLD  = 0.5;   // Mouth Aspect Ratio above this = mouth open
const SMOOTHING_FACTOR    = 0.3;   // EMA alpha for jitter reduction (lower = smoother)
const BLINK_FRAMES_MIN    = 2;     // Minimum frames to confirm a blink
const BLINK_FRAMES_MAX    = 12;    // More than this = held, not a blink

// Utility: Euclidean distance between two landmarks
function dist(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

// Eye Aspect Ratio (EAR)
function calcEAR(lm, outer, inner, top, bottom) {
  const vertical = dist(lm[top], lm[bottom]);
  const horizontal = dist(lm[outer], lm[inner]);
  return horizontal > 0 ? vertical / horizontal : 1;
}

// Mouth Aspect Ratio (MAR)
function calcMAR(lm) {
  const vertical = dist(lm[13], lm[14]);
  const horizontal = dist(lm[61], lm[291]);
  return horizontal > 0 ? vertical / horizontal : 0;
}

class FaceTrackerEngine {
  constructor() {
    this._faceTracker   = null;
    this._stream        = null;
    this._video         = null;
    this._rafId         = null;
    this._running       = false;
    this._smoothX       = 0.5;
    this._smoothY       = 0.5;
    this._calibration   = { minX: 0.3, maxX: 0.7, minY: 0.3, maxY: 0.7 };
    this._sensitivity   = { x: 1.5, y: 1.5 };
    this._blinkCountL   = 0;
    this._blinkCountR   = 0;
    this._blinkCooldown = 0;
    this._mouthOpen     = false;

    // Callbacks
    this.onCursorMove    = null;
    this.onBlink         = null;
    this.onMouthGesture  = null;
    this.onFaceLost      = null;
    this.onFaceFound     = null;
    this._faceLostTimer  = 0;
  }

  async init(videoElement) {
    if (typeof window === 'undefined') return;

    // Dynamically import MediaPipe (code-split, only loaded when needed)
    const { FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision');

    const filesetResolver = await FilesetResolver.forVisionTasks(
      'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
    );

    this._faceTracker = await FaceLandmarker.createFromOptions(filesetResolver, {
      baseOptions: {
        modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
        delegate: 'GPU',
      },
      numFaces: 1,
      runningMode: 'VIDEO',
      outputFaceBlendshapes: false,
      outputFacialTransformationMatrixes: false,
    });

    this._video = videoElement;
  }

  async start() {
    if (this._running) return;

    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Camera API not available in this browser.');
    }

    this._stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 320, height: 240, facingMode: 'user' },
      audio: false,
    });

    this._video.srcObject = this._stream;
    await new Promise((resolve) => {
      this._video.onloadeddata = resolve;
    });
    await this._video.play();

    this._running = true;
    this._loop(performance.now());
  }

  stop() {
    this._running = false;
    if (this._rafId) cancelAnimationFrame(this._rafId);
    if (this._stream) {
      this._stream.getTracks().forEach((t) => t.stop());
      this._stream = null;
    }
  }

  setCalibration(cal) {
    this._calibration = { ...this._calibration, ...cal };
  }

  setSensitivity(x, y) {
    this._sensitivity = { x, y };
  }

  _loop(ts) {
    if (!this._running || !this._faceTracker) return;
    this._rafId = requestAnimationFrame((t) => this._loop(t));

    if (this._video.readyState < 2) return;

    let results;
    try {
      results = this._faceTracker.detectForVideo(this._video, ts);
    } catch (e) {
      return; // drop frame on error
    }

    if (!results?.faceLandmarks?.length) {
      this._faceLostTimer++;
      if (this._faceLostTimer === 10 && this.onFaceLost) this.onFaceLost();
      return;
    }

    if (this._faceLostTimer >= 10 && this.onFaceFound) this.onFaceFound();
    this._faceLostTimer = 0;

    const lm = results.faceLandmarks[0];
    this._processLandmarks(lm, ts);
  }

  _processLandmarks(lm) {
    // ── Head Pose → Cursor ─────────────────────────────
    // Use nose tip (1) as primary tracking anchor.
    const nose = lm[1];
    const rawX = 1 - nose.x; // mirror for natural UX
    const rawY = nose.y;

    // Map from calibration bounds + sensitivity to 0..1
    const { minX, maxX, minY, maxY } = this._calibration;
    const { x: sx, y: sy } = this._sensitivity;
    const cx = 0.5 + (rawX - (minX + maxX) / 2) / (maxX - minX) * sx;
    const cy = 0.5 + (rawY - (minY + maxY) / 2) / (maxY - minY) * sy;

    // EMA smoothing
    const a = SMOOTHING_FACTOR;
    this._smoothX = a * Math.max(0, Math.min(1, cx)) + (1 - a) * this._smoothX;
    this._smoothY = a * Math.max(0, Math.min(1, cy)) + (1 - a) * this._smoothY;

    if (this.onCursorMove) {
      this.onCursorMove(this._smoothX, this._smoothY);
    }

    // ── Eye Aspect Ratio → Blink ────────────────────────
    const earL = calcEAR(lm, 33,  133, 159, 145);
    const earR = calcEAR(lm, 263, 362, 386, 374);

    const leftClosed  = earL < EAR_BLINK_THRESHOLD;
    const rightClosed = earR < EAR_BLINK_THRESHOLD;

    if (this._blinkCooldown > 0) {
      this._blinkCooldown--;
    } else {
      const wasBlinkingL = this._blinkCountL > 0;
      const wasBlinkingR = this._blinkCountR > 0;

      if (leftClosed)  this._blinkCountL++;
      else if (wasBlinkingL) {
        if (this._blinkCountL >= BLINK_FRAMES_MIN && this._blinkCountL <= BLINK_FRAMES_MAX) {
          if (this.onBlink) this.onBlink('left');
          this._blinkCooldown = 20;
        }
        this._blinkCountL = 0;
      }

      if (rightClosed) this._blinkCountR++;
      else if (wasBlinkingR) {
        if (this._blinkCountR >= BLINK_FRAMES_MIN && this._blinkCountR <= BLINK_FRAMES_MAX) {
          if (this.onBlink) this.onBlink('right');
          this._blinkCooldown = 20;
        }
        this._blinkCountR = 0;
      }

      // Both eyes shut simultaneously
      if (leftClosed && rightClosed && this._blinkCountL >= BLINK_FRAMES_MIN) {
        if (this.onBlink) this.onBlink('both');
        this._blinkCountL = 0;
        this._blinkCountR = 0;
        this._blinkCooldown = 20;
      }
    }

    // ── Mouth Aspect Ratio → Scroll ─────────────────────
    const mar = calcMAR(lm);
    const isOpen = mar > MAR_OPEN_THRESHOLD;
    if (isOpen !== this._mouthOpen) {
      this._mouthOpen = isOpen;
      if (this.onMouthGesture) this.onMouthGesture(isOpen ? 'open' : 'closed');
    }
  }
}

// Singleton export
const faceTrackerEngine = new FaceTrackerEngine();
export default faceTrackerEngine;
