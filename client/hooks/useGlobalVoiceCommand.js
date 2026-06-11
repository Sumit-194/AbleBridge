import { useState, useEffect, useRef, useCallback } from 'react';
import Router from 'next/router';
import { useAccessibility } from '../context/AccessibilityContext';

// Voice navigation commands map
const VOICE_COMMANDS = {
    'go home': '/',
    'open home': '/',
    'home': '/',
    'go to jobs': '/jobs',
    'open jobs': '/jobs',
    'find jobs': '/jobs',
    'jobs': '/jobs',
    'go to profile': '/profile',
    'open profile': '/profile',
    'profile': '/profile',
    'go to schemes': '/schemes',
    'open schemes': '/schemes',
    'schemes': '/schemes',
    'go to maps': '/maps',
    'open maps': '/maps',
    'maps': '/maps',
    'go to contact': '/contact',
    'contact': '/contact',
    'go to enrolled jobs': '/enrolledJobs',
    'enrolled jobs': '/enrolledJobs',
    'go to enrolled schemes': '/enrolledSchemes',
    'enrolled schemes': '/enrolledSchemes',
};

function matchCommand(transcript) {
    const lower = transcript.toLowerCase().trim();
    for (const [cmd, path] of Object.entries(VOICE_COMMANDS)) {
        if (lower.includes(cmd)) return path;
    }
    return null;
}

export function useGlobalVoiceCommand() {
    const [listening, setListening] = useState(false);
    const [lastCommand, setLastCommand] = useState('');
    const [supported, setSupported] = useState(false);
    const recognitionRef = useRef(null);
    const { showToast } = useAccessibility();

    useEffect(() => {
        const SpeechRecognition =
            typeof window !== 'undefined' &&
            (window.SpeechRecognition || window.webkitSpeechRecognition);

        if (SpeechRecognition) {
            setSupported(true);
            const recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.lang = 'en-IN';

            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                setLastCommand(transcript);
                setListening(false);

                const destination = matchCommand(transcript);
                if (destination) {
                    showToast(`🗣️ "${transcript}" → navigating...`, 'success');
                    setTimeout(() => Router.push(destination), 500);
                } else {
                    showToast(`🗣️ Command not recognized: "${transcript}"`, 'warning');
                }
            };

            recognition.onerror = () => setListening(false);
            recognition.onend = () => setListening(false);

            recognitionRef.current = recognition;
        }
    }, [showToast]);

    const startListening = useCallback(() => {
        if (recognitionRef.current && !listening) {
            setLastCommand('');
            setListening(true);
            recognitionRef.current.start();
        }
    }, [listening]);

    return { listening, lastCommand, supported, startListening };
}
