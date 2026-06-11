import Webcam from 'react-webcam';

import React, { useEffect, useRef } from 'react';

function Video() {
  const FPS = 5;
 
  const WS_URL = 'ws://127.0.0.1:8000/get_gesture';

  const webcamRef = useRef(null);

  const capture = () => {
    const imageSrc = webcamRef.current.getScreenshot();
    return imageSrc;
  };
  const scroll = (direction) => {
    if (direction === '0') {
      globalThis.window.scrollTo({
        top: globalThis.window.scrollY + 100,
        left: 0,
        behavior: 'smooth',
      });
    } else if (direction === '1') {
      globalThis.window.scrollTo({
        top: globalThis.window.scrollY - 100,
        left: 0,
        behavior: 'smooth',
      });
    }
    else {

    }
  };
  useEffect(() => {
    let ws;
    let interval;
    try {
      ws = new WebSocket(WS_URL);
      ws.onerror = (err) => {
        // Gesture server not available — silently ignore connection failure
        err.preventDefault?.();
      };
      ws.onopen = () => {
        console.log(`Connected to ${WS_URL}`);
        interval = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(capture());
          }
        }, 1000 / FPS);
      };
      let rec = -1;
      ws.onmessage = (msg) => {
        let prev = rec;
        rec = JSON.parse(msg.data)['gesture'];
        console.log(rec);
        console.log(rec.type);
        scroll(rec);
      };
    } catch (e) {
      // WebSocket not available
    }
    return () => {
      if (interval) clearInterval(interval);
      if (ws) ws.close();
    };
  }, []);
  return (
    <div className="floating-videoCam" id="flip-horizontal">
      <Webcam audio={false} ref={webcamRef} screenshotFormat="image/jpeg" />
    </div>
  );
}

export default Video;
