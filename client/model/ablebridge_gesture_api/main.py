import sys
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import mediapipe as mp
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision as mp_vision
import cv2
import base64
from keypoint_classifier import KeyPointClassifier

app = FastAPI()

origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MediaPipe Tasks API (mediapipe 0.10+)
_base_options = mp_python.BaseOptions(model_asset_path='./model/hand_landmarker.task')
_hand_options = mp_vision.HandLandmarkerOptions(
    base_options=_base_options,
    num_hands=1,
    min_hand_detection_confidence=0.7,
    running_mode=mp_vision.RunningMode.IMAGE,
)
hand_landmarker = mp_vision.HandLandmarker.create_from_options(_hand_options)

keypoint_classifier = KeyPointClassifier(model_path='./model/gesture_model.tflite')
desc = {0: 'Scroll Down', 1: 'Scroll Up', 2: 'Left Menu', 3: 'Right Menu'}


def get_sign(img):
    """Process an image and return the detected hand gesture index, or -1 if none."""
    if img is None:
        return -1

    img = cv2.flip(img, 1)
    img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

    mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=img_rgb)
    results = hand_landmarker.detect(mp_image)

    if results.hand_landmarks:
        landmark_list = []
        for landmark in results.hand_landmarks[0]:
            landmark_list.append(landmark.x)
            landmark_list.append(landmark.y)
        hand_sign = keypoint_classifier(landmark_list=landmark_list)
        return hand_sign

    return -1


@app.websocket('/get_gesture')
async def get_gesture(ws: WebSocket):
    await ws.accept()
    while True:
        try:
            text_data = await ws.receive_text()
        except Exception:
            break

        if text_data and text_data != 'null':
            try:
                # Extract base64 after "data:image/jpeg;base64," prefix
                if ',' in text_data:
                    b64_data = text_data.split(',', 1)[1]
                else:
                    b64_data = text_data

                face_img = base64.b64decode(b64_data)

                if len(face_img) > 0:
                    np_img = np.frombuffer(face_img, np.uint8)
                    cv_img = cv2.imdecode(np_img, cv2.IMREAD_COLOR)
                    res = get_sign(cv_img)
                else:
                    res = -1
            except Exception as e:
                print(f'Error processing frame: {e}')
                res = -1
        else:
            res = -1

        await ws.send_json({'gesture': str(res)})


@app.on_event('shutdown')
def close_objects():
    hand_landmarker.close()