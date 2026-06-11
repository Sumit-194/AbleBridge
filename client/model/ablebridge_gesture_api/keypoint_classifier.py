import numpy as np

# tflite-runtime not available as standalone on macOS.
# Try in order: tflite_runtime → tensorflow → mediapipe's bundled TFLite
try:
    from tflite_runtime.interpreter import Interpreter
except ImportError:
    try:
        import tensorflow as tf
        Interpreter = tf.lite.Interpreter
    except ImportError:
        # mediapipe bundles a TFLite runtime internally
        from mediapipe.tasks.python.core.base_options import BaseOptions as _BaseOptions
        import mediapipe as _mp
        # Fall back: use the raw tensorflow-lite from mediapipe's package
        import importlib, sys
        _tfl = None
        for _mod in ['tensorflow.lite.python.interpreter', 'tflite.interpreter']:
            try:
                _tfl = importlib.import_module(_mod)
                Interpreter = _tfl.Interpreter
                break
            except ImportError:
                pass
        if _tfl is None:
            raise ImportError(
                "Could not find a TFLite interpreter. "
                "Please install tensorflow: pip install tensorflow-macos"
            )


class KeyPointClassifier(object):
    def __init__(
        self,
        model_path='models/keypoint_classifier.tflite',
        num_threads=1,
    ):
        self.interpreter = Interpreter(
            model_path=model_path,
            num_threads=num_threads,
        )
        self.interpreter.allocate_tensors()
        self.input_details = self.interpreter.get_input_details()
        self.output_details = self.interpreter.get_output_details()

    def __call__(
        self,
        landmark_list,
    ):
        input_details_tensor_index = self.input_details[0]['index']
        self.interpreter.set_tensor(
            input_details_tensor_index,
            np.array([landmark_list], dtype=np.float32),
        )
        self.interpreter.invoke()

        output_details_tensor_index = self.output_details[0]['index']
        result = self.interpreter.get_tensor(output_details_tensor_index)
        result_index = np.argmax(np.squeeze(result))

        return result_index