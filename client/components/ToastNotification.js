import { useAccessibility } from '../context/AccessibilityContext';
import { useEffect } from 'react';

const ICONS = {
    success: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
    ),
    error: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
    ),
    warning: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L2.36 17a2 2 0 001.71 3h15.86a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        </svg>
    ),
    info: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    ),
};

const COLORS = {
    success: 'bg-green-500 text-white',
    error: 'bg-red-500 text-white',
    warning: 'bg-yellow-400 text-gray-900',
    info: 'bg-blue-500 text-white',
};

function Toast({ id, message, type, onDismiss }) {
    return (
        <div
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg mb-2 min-w-[260px] max-w-sm animate-slide-in ${COLORS[type] || COLORS.info}`}
        >
            <span className="flex-shrink-0">{ICONS[type] || ICONS.info}</span>
            <span className="flex-1 text-sm font-medium">{message}</span>
            <button
                onClick={() => onDismiss(id)}
                aria-label="Dismiss notification"
                className="flex-shrink-0 p-1 rounded hover:opacity-75 focus:outline-none focus:ring-2 focus:ring-white"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
    );
}

export default function ToastNotification() {
    const { toasts, dismissToast, visualAlerts } = useAccessibility();

    if (!visualAlerts || toasts.length === 0) return null;

    return (
        <div
            aria-label="Notifications"
            className="fixed top-4 right-4 z-[9999] flex flex-col items-end"
        >
            {toasts.map((toast) => (
                <Toast key={toast.id} {...toast} onDismiss={dismissToast} />
            ))}
        </div>
    );
}
