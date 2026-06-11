import { useState, useEffect, useRef, useCallback } from 'react';

export function useVoiceSearch(onResult) {
    const [listening, setListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [supported, setSupported] = useState(false);
    const recognitionRef = useRef(null);

    useEffect(() => {
        const SpeechRecognition =
            typeof window !== 'undefined' &&
            (window.SpeechRecognition || window.webkitSpeechRecognition);

        if (SpeechRecognition) {
            setSupported(true);
            const recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.lang = 'en-IN'; // Indian English for better recognition

            recognition.onresult = (event) => {
                const result = event.results[0][0].transcript;
                setTranscript(result);
                setListening(false);
                if (onResult) onResult(result);
            };

            recognition.onerror = () => {
                setListening(false);
            };

            recognition.onend = () => {
                setListening(false);
            };

            recognitionRef.current = recognition;
        }
    }, [onResult]);

    const startListening = useCallback(() => {
        if (recognitionRef.current && !listening) {
            setTranscript('');
            setListening(true);
            recognitionRef.current.start();
        }
    }, [listening]);

    const stopListening = useCallback(() => {
        if (recognitionRef.current && listening) {
            recognitionRef.current.stop();
            setListening(false);
        }
    }, [listening]);

    return { transcript, listening, supported, startListening, stopListening };
}
