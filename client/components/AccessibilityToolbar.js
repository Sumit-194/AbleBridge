import { useState } from 'react';
import { useAccessibility } from '../context/AccessibilityContext';
import { useGlobalVoiceCommand } from '../hooks/useGlobalVoiceCommand';
import FaceMouseSettingsPanel from './Accessibility/FaceMouseSettingsPanel';

export default function AccessibilityToolbar() {
    const {
        fontSize,
        setFontSize,
        simpleView,
        setSimpleView,
        visualAlerts,
        setVisualAlerts,
        highContrast,
        setHighContrast,
        ttsEnabled,
        setTtsEnabled,
        speak,
    } = useAccessibility();
    const [open, setOpen] = useState(false);
    const [showCommands, setShowCommands] = useState(false);
    const { listening: voiceListening, supported: voiceSupported, startListening } = useGlobalVoiceCommand();

    const Toggle = ({ checked, onChange, id, label }) => (
        <button
            id={id}
            role="switch"
            aria-checked={checked}
            aria-label={label}
            onClick={onChange}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-able-teal focus:ring-offset-1 ${checked
                    ? 'bg-gradient-to-r from-able-teal to-able-purple shadow-lg shadow-able-teal/30'
                    : 'bg-gray-200 dark:bg-gray-700'
                }`}
        >
            <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-transform duration-300 ${checked ? 'translate-x-6' : 'translate-x-1'
                    }`}
            />
        </button>
    );

    return (
        <div
            className="fixed bottom-20 right-4 z-[9998]"
            role="complementary"
            aria-label="Accessibility options"
        >
            {/* Panel */}
            <div
                className={`absolute bottom-[100%] right-0 mb-4 a11y-panel p-5 w-72 max-h-[75vh] overflow-y-auto transition-all duration-300 origin-bottom-right ${
                    open ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto' : 'opacity-0 scale-90 translate-y-8 pointer-events-none'
                }`}
                role="dialog"
                aria-hidden={!open}
                aria-label="Accessibility settings panel"
                id="a11y-panel"
            >
                    {/* Panel header */}
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100 dark:border-gray-800">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-able-teal to-able-purple flex items-center justify-center text-white text-sm shadow-lg">
                            ♿
                        </div>
                        <div>
                            <h2 className="text-sm font-outfit font-bold gradient-text">Accessibility</h2>
                            <p className="text-xs text-gray-400">Customize your experience</p>
                        </div>
                    </div>

                    {/* Language Translation */}
                    <div className="mb-4">
                        <p className="text-xs text-gray-400 dark:text-gray-500 mb-2 uppercase tracking-widest font-semibold flex justify-between items-center">
                            <span>Language / भाषा</span>
                        </p>
                        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-2 min-h-[44px]">
                            <div id="google_translate_element" className="w-full text-sm"></div>
                        </div>
                    </div>

                    {/* Font Size */}
                    <div className="mb-4">
                        <p className="text-xs text-gray-400 dark:text-gray-500 mb-2 uppercase tracking-widest font-semibold">Text Size</p>
                        <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800/50 rounded-xl p-1">
                            <button
                                onClick={() => setFontSize(fontSize - 1)}
                                disabled={fontSize <= 1}
                                aria-label="Decrease text size"
                                className="flex-1 h-8 bg-white dark:bg-gray-700 text-able-teal rounded-lg font-bold text-sm hover:bg-able-teal/10 disabled:opacity-30 disabled:cursor-not-allowed transition shadow-sm focus:outline-none focus:ring-2 focus:ring-able-teal"
                            >A−</button>
                            <span className="flex-1 text-center text-xs font-semibold text-gray-600 dark:text-gray-300">
                                {fontSize === 1 ? 'Small' : fontSize === 2 ? 'Medium' : 'Large'}
                            </span>
                            <button
                                onClick={() => setFontSize(fontSize + 1)}
                                disabled={fontSize >= 3}
                                aria-label="Increase text size"
                                className="flex-1 h-8 bg-white dark:bg-gray-700 text-able-teal rounded-lg font-bold text-sm hover:bg-able-teal/10 disabled:opacity-30 disabled:cursor-not-allowed transition shadow-sm focus:outline-none focus:ring-2 focus:ring-able-teal"
                            >A+</button>
                        </div>
                    </div>

                    {/* Toggles */}
                    {[
                        {
                            icon: '🧠', label: 'Simple View', sub: 'Larger cards, less clutter',
                            checked: simpleView, onChange: () => setSimpleView(!simpleView),
                            id: 'toggle-simple',
                        },
                        {
                            icon: '👁', label: 'High Contrast', sub: 'For low vision users',
                            checked: highContrast, onChange: () => setHighContrast(!highContrast),
                            id: 'toggle-contrast',
                        },
                        {
                            icon: '🔔', label: 'Visual Alerts', sub: 'For hearing impaired users',
                            checked: visualAlerts, onChange: () => setVisualAlerts(!visualAlerts),
                            id: 'toggle-alerts',
                        },
                        {
                            icon: '🗣️', label: 'Screen Reader', sub: 'Audibly reads focused items',
                            checked: ttsEnabled, onChange: () => setTtsEnabled(!ttsEnabled),
                            id: 'toggle-tts',
                        },
                    ].map(({ icon, label, sub, checked, onChange, id }) => (
                        <div key={id} className="flex items-center justify-between mb-3 py-2 border-b border-gray-50 dark:border-gray-800/50 last:border-0">
                            <div>
                                <p className="text-sm font-semibold text-gray-700 dark:text-gray-200 flex items-center gap-1.5">
                                    <span aria-hidden="true">{icon}</span> {label}
                                </p>
                                <p className="text-xs text-gray-400">{sub}</p>
                            </div>
                            <Toggle checked={checked} onChange={onChange} id={id} label={`${label} is ${checked ? 'on' : 'off'}`} />
                        </div>
                    ))}

                    {/* Server-Side Audio Test */}
                    <button
                        id="btn-test-voice"
                        aria-label="Test voice output"
                        onClick={async () => {
                            const text = 'Hello! The Screen Reader is working correctly.';
                            try {
                                const response = await fetch('/api/speech', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ text })
                                });
                                
                                if (!response.ok) throw new Error('API failed');
                                
                                const data = await response.json();
                                const audio = new Audio(data.audioData);
                                audio.volume = 1.0;
                                
                                const playPromise = audio.play();
                                if (playPromise !== undefined) {
                                    playPromise.catch(e => {
                                        alert('Chrome Audio Autoplay Blocked. Please click anywhere on the page first.');
                                    });
                                }
                            } catch (err) {
                                alert('Local Next.js TTS Server failed: ' + err.message);
                            }
                        }}
                        style={{ width: '100%', padding: '8px 12px', marginTop: '6px', marginBottom: '4px', background: 'linear-gradient(135deg, #00bcd4, #7c3aed)', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: '600', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                    >
                        🔊 Test Voice
                    </button>


                    {voiceSupported && (
                        <div className="mt-2 pt-3 border-t border-gray-100 dark:border-gray-800">
                            <p className="text-xs text-gray-400 mb-2 uppercase tracking-widest font-semibold">Voice Navigation</p>
                            <button
                                onClick={startListening}
                                aria-label={voiceListening ? 'Listening for voice command...' : 'Start voice navigation'}
                                aria-pressed={voiceListening}
                                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-white transition focus:outline-none focus:ring-2 focus:ring-red-400 ${voiceListening
                                        ? 'bg-gradient-to-r from-red-600 to-rose-500 animate-mic-pulse'
                                        : 'bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700'
                                    }`}
                            >
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                                    <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                                </svg>
                                {voiceListening ? '🔴 Listening...' : '🎤 Speak a Command'}
                            </button>
                            <button
                                onClick={() => setShowCommands(!showCommands)}
                                className="mt-1.5 w-full text-xs text-able-teal dark:text-able-teal-light hover:underline focus:outline-none text-center"
                            >
                                {showCommands ? 'Hide commands ▲' : 'What can I say? ▼'}
                            </button>
                            {showCommands && (
                                <ul className="mt-2 text-xs text-gray-500 dark:text-gray-400 space-y-1 bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3">
                                    {[
                                        ['🏠', '"go home"'],
                                        ['💼', '"go to jobs"'],
                                        ['👤', '"open profile"'],
                                        ['📋', '"schemes"'],
                                        ['🗺️', '"open maps"'],
                                        ['📞', '"contact"'],
                                    ].map(([icon, cmd]) => (
                                        <li key={cmd}>{icon} <strong className="text-gray-700 dark:text-gray-300">{cmd}</strong></li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    )}

                    {/* Face Mouse Settings */}
                    <FaceMouseSettingsPanel />

                </div>

            {/* Toggle Button */}
            <button
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                aria-controls="a11y-panel"
                aria-label={open ? 'Close accessibility options' : 'Open accessibility options'}
                className={`w-14 h-14 rounded-full shadow-2xl flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-able-teal focus:ring-offset-2 transition-all duration-300 ${open
                        ? 'bg-gradient-to-br from-able-purple to-able-teal rotate-180 scale-95'
                        : 'bg-gradient-to-br from-able-teal to-able-purple animate-pulse-glow hover:scale-110'
                    }`}
            >
                <svg
                    className={`w-7 h-7 text-white transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                >
                    <circle cx="12" cy="8" r="2" fill="currentColor" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6M10 16h4M12 12v8" />
                    <circle cx="12" cy="4" r="1.5" fill="currentColor" />
                </svg>
            </button>
        </div>
    );
}
