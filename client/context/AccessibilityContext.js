import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';

const AccessibilityContext = createContext(null);

export function AccessibilityProvider({ children }) {
    const [fontSize, setFontSizeState] = useState(2); // 1=small, 2=medium, 3=large
    const [simpleView, setSimpleViewState] = useState(false);
    const [visualAlerts, setVisualAlertsState] = useState(true);
    const [highContrast, setHighContrastState] = useState(false);
    const [ttsEnabledState, setTtsEnabledState] = useState(false);
    const [toasts, setToasts] = useState([]);
    const ttsRef = useRef(false); // Ref for event listener access
    const lastSpokenNode = useRef(null); // Ref to prevent stuttering
    const welcomeSpokenRef = useRef(false); // Only announce welcome once per session
    const enterCountRef = useRef(0); // Count consecutive Enter presses
    const enterTimerRef = useRef(null); // Timer to reset Enter counter

    // Keep ref in sync with state for DOM events
    useEffect(() => {
        ttsRef.current = ttsEnabledState;
    }, [ttsEnabledState]);

    // Native HTML5 Web Speech API wrappers
    const cancel = useCallback(() => {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
        }
    }, []);

    const speak = useCallback(async (text) => {
        if (!text || !text.trim()) return;
        const cleaned = text.trim().substring(0, 200);

        if (typeof window === 'undefined') return;

        // Initialize a persistent HTML5 Audio node
        if (!window.globalFallbackAudio) {
            window.globalFallbackAudio = new Audio();
        }

        try {
            // Stop any currently playing speech immediately
            window.globalFallbackAudio.pause();
            window.globalFallbackAudio.currentTime = 0;
            
            // Fetch audio base64 payload from our secure Next.js backend
            const response = await fetch('/api/speech', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: cleaned })
            });

            if (!response.ok) throw new Error('Local TTS API failed to respond');

            const data = await response.json();
            
            // Load the base64 audio directly into the player
            window.globalFallbackAudio.src = data.audioData;
            window.globalFallbackAudio.volume = 1.0;
            
            // Play it instantly
            const playPromise = window.globalFallbackAudio.play();
            if (playPromise !== undefined) {
                playPromise.catch(e => {
                    console.warn('TTS Audio blocked by browser policy. Interaction needed.', e);
                });
            }
        } catch (err) {
            console.error('Server-Side TTS failed:', err);
        }
    }, []);

    // Load preferences from localStorage on mount
    useEffect(() => {
        const savedFontSize = parseInt(localStorage.getItem('a11y_fontSize') || '2', 10);
        const savedSimpleView = localStorage.getItem('a11y_simpleView') === 'true';
        const savedVisualAlerts = localStorage.getItem('a11y_visualAlerts') !== 'false';
        const savedHighContrast = localStorage.getItem('a11y_highContrast') === 'true';
        const savedTtsEnabled = localStorage.getItem('a11y_ttsEnabled') === 'true';
        setFontSizeState(savedFontSize);
        setSimpleViewState(savedSimpleView);
        setVisualAlertsState(savedVisualAlerts);
        setHighContrastState(savedHighContrast);
        setTtsEnabledState(savedTtsEnabled);
    }, []);

    // Apply font size as CSS variable on <html>
    useEffect(() => {
        const scales = { 1: '0.875rem', 2: '1rem', 3: '1.25rem' };
        document.documentElement.style.setProperty('--font-base', scales[fontSize] || '1rem');
        document.documentElement.setAttribute('data-font-size', String(fontSize));
    }, [fontSize]);

    // Apply high contrast
    useEffect(() => {
        if (highContrast) {
            document.documentElement.classList.add('high-contrast');
        } else {
            document.documentElement.classList.remove('high-contrast');
        }
    }, [highContrast]);

    // Apply simple view
    useEffect(() => {
        if (simpleView) {
            document.documentElement.classList.add('simple-view');
        } else {
            document.documentElement.classList.remove('simple-view');
        }
    }, [simpleView]);

    // -------------------------------------------------------
    // AUTO-WELCOME: Announce on first Tab key press
    // TRIPLE-ENTER: Press Enter 3 times on BODY (not a button) to activate
    // -------------------------------------------------------
    useEffect(() => {
        const handleWelcomeKey = (e) => {
            // First Tab press -> announce how to enable Screen Reader
            if (e.key === 'Tab' && !welcomeSpokenRef.current && !ttsRef.current) {
                welcomeSpokenRef.current = true;
                if ('speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                    const u = new SpeechSynthesisUtterance(
                        'Welcome to AbleBridge. Press Enter 3 times quickly to enable Screen Reader.'
                    );
                    u.lang = 'en-US';
                    u.rate = 0.9;
                    window.speechSynthesis.speak(u);
                }
            }

            // Triple Enter -> enable Screen Reader
            // Only count Enter presses on body/document (not on buttons/links which would trigger clicks)
            if (e.key === 'Enter' && !ttsRef.current) {
                const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
                const isInteractiveTarget = ['button', 'a', 'input', 'select', 'textarea'].includes(tag);
                if (isInteractiveTarget) return; // Don't count accidental Enter on buttons
                
                enterCountRef.current += 1;
                clearTimeout(enterTimerRef.current);
                enterTimerRef.current = setTimeout(() => {
                    enterCountRef.current = 0;
                }, 1500);
                if (enterCountRef.current >= 3) {
                    enterCountRef.current = 0;
                    setTtsEnabledState(true);
                    localStorage.setItem('a11y_ttsEnabled', 'true');
                    if ('speechSynthesis' in window) {
                        window.speechSynthesis.cancel();
                        const u = new SpeechSynthesisUtterance('Screen Reader enabled. I will now read everything for you.');
                        u.lang = 'en-US';
                        u.rate = 0.9;
                        window.speechSynthesis.speak(u);
                    }
                }
            }
        };
        document.addEventListener('keydown', handleWelcomeKey);
        return () => {
            document.removeEventListener('keydown', handleWelcomeKey);
            clearTimeout(enterTimerRef.current);
        };
    }, []);

    // Global Screen Reader Event Listener (Must be driven by explicit User Interaction)
    useEffect(() => {
        let debounceTimer;
        
        const readElement = (el, sync = false) => {
            if (!el) return;
            
            // Match interactive elements OR block-level text elements
            const readable = el.closest('a[href], button, input, textarea, select, [role="button"], [role="link"], [tabindex="0"], p, h1, h2, h3, h4, h5, h6, span, li, td, th, label, figcaption');
            if (!readable) return;
            
            // Get the label text, prioritizing aria-label
            const text = readable.getAttribute('aria-label') 
                || readable.getAttribute('title')
                || (readable.tagName === 'INPUT' ? readable.value || readable.placeholder : '')
                || readable.innerText
                || readable.textContent
                || '';
                
            const cleaned = text.replace(/\s+/g, ' ').trim().substring(0, 250);
            if (!cleaned) return;
            
            // Prevent repeating exact same element text sequentially to prevent stutter
            if (lastSpokenNode.current === readable) return;
            lastSpokenNode.current = readable;
            
            if (sync) {
                speak(cleaned);
            } else {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => speak(cleaned), 150); // increased debounce for reading long text blocks
            }
        };

        const getReadableTarget = (target) => {
            // First check if the clicked/hovered element itself (or its parents) is readable
            let readable = target.closest('a[href], button, input, textarea, select, [role="button"], [role="link"], [tabindex="0"], p, h1, h2, h3, h4, h5, h6, span, li, td, th, label, figcaption');
            
            // If not, maybe the user hovered over a generic container (like a Card div).
            // Let's aggressively check if there is a primary readable element inside it.
            if (!readable && target.tagName === 'DIV') {
                readable = target.querySelector('h1, h2, h3, h4, h5, h6, p, span, button, a[href]');
            }
            return readable;
        };

        const handleFocusIn = (e) => {
            if (!ttsRef.current) return;
            readElement(getReadableTarget(e.target), true);
        };

        const handleClick = (e) => {
            if (!ttsRef.current) return;
            lastSpokenNode.current = null;
            readElement(getReadableTarget(e.target), true);
        };

        const handleHover = (e) => {
            if (!ttsRef.current) return;
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => readElement(getReadableTarget(e.target), false), 200);
        };

        const handleKeydown = (e) => {
            if (!ttsRef.current) return;
            if (e.key === 'Tab') {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    lastSpokenNode.current = null;
                    readElement(document.activeElement, false);
                }, 100);
            }
        };

        document.addEventListener('focusin', handleFocusIn);
        document.addEventListener('click', handleClick);
        document.addEventListener('mouseover', handleHover);
        document.addEventListener('keydown', handleKeydown);
        
        return () => {
            document.removeEventListener('focusin', handleFocusIn);
            document.removeEventListener('click', handleClick);
            document.removeEventListener('mouseover', handleHover);
            document.removeEventListener('keydown', handleKeydown);
            clearTimeout(debounceTimer);
        };
    }, [speak]);


    const setFontSize = (val) => {
        const clamped = Math.min(3, Math.max(1, val));
        setFontSizeState(clamped);
        localStorage.setItem('a11y_fontSize', String(clamped));
    };

    const setSimpleView = (val) => {
        setSimpleViewState(val);
        localStorage.setItem('a11y_simpleView', String(val));
    };

    const setVisualAlerts = (val) => {
        setVisualAlertsState(val);
        localStorage.setItem('a11y_visualAlerts', String(val));
    };

    const setHighContrast = (val) => {
        setHighContrastState(val);
        localStorage.setItem('a11y_highContrast', String(val));
    };

    const setTtsEnabled = (val) => {
        setTtsEnabledState(val);
        localStorage.setItem('a11y_ttsEnabled', String(val));
        if (!val) {
            cancel();
        } else {
            // Called directly from click handler = within user activation context
            speak('Screen reader activated.');
        }
    };

    const showToast = useCallback((message, type = 'info') => {
        const id = Date.now();
        setToasts((prev) => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts((prev) => prev.filter((t) => t.id !== id));
        }, 4000);
    }, []);

    const dismissToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    return (
        <AccessibilityContext.Provider
            value={{
                fontSize,
                setFontSize,
                simpleView,
                setSimpleView,
                visualAlerts,
                setVisualAlerts,
                highContrast,
                setHighContrast,
                ttsEnabled: ttsEnabledState,
                setTtsEnabled,
                toasts,
                showToast,
                dismissToast,
                speak,
                cancel
            }}
        >
            {children}
        </AccessibilityContext.Provider>
    );
}

export function useAccessibility() {
    const ctx = useContext(AccessibilityContext);
    if (!ctx) throw new Error('useAccessibility must be used within AccessibilityProvider');
    return ctx;
}
