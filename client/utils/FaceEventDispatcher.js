/**
 * FaceEventDispatcher.js
 *
 * Translates normalized cursor coordinates (0..1) into real DOM interactions.
 * Dispatches synthetic MouseEvents + WheelEvents so all UI elements respond
 * naturally — including Google Maps, third-party components, etc.
 */

/**
 * Moves the browser's mouse focus and hovering state to the element under (px, py).
 * Call this every animation frame with the cursor pixel position.
 */
export function dispatchMouseMove(px, py) {
  const el = document.elementFromPoint(px, py);
  if (!el) return;
  const evt = new MouseEvent('mousemove', {
    bubbles: true,
    cancelable: true,
    view: window,
    clientX: px,
    clientY: py,
  });
  el.dispatchEvent(evt);
}

/**
 * Simulates a full click (mousedown → mouseup → click) at (px, py).
 */
export function dispatchClick(px, py) {
  const el = document.elementFromPoint(px, py);
  if (!el) return;

  const commonOpts = {
    bubbles: true,
    cancelable: true,
    view: window,
    clientX: px,
    clientY: py,
  };

  el.dispatchEvent(new MouseEvent('mousedown', commonOpts));
  el.dispatchEvent(new MouseEvent('mouseup',   commonOpts));
  el.dispatchEvent(new MouseEvent('click',     commonOpts));

  // Also attempt focus for input/button elements
  if (typeof el.focus === 'function') el.focus();
}

/**
 * Simulates a smooth scroll event.
 * @param {number} deltaY - positive = scroll down, negative = scroll up
 */
export function dispatchScroll(deltaY = 80) {
  const el = document.elementFromPoint(
    window.innerWidth / 2,
    window.innerHeight / 2
  );
  if (!el) return;

  el.dispatchEvent(
    new WheelEvent('wheel', {
      bubbles: true,
      cancelable: true,
      deltaY,
      deltaMode: 0,
    })
  );

  // Also scroll the actual document
  window.scrollBy({ top: deltaY, behavior: 'smooth' });
}
