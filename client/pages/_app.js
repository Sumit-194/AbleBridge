import '../styles/globals.css';
import { ThemeProvider } from 'next-themes';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useEffect, useState } from 'react';
import Video from '../components/Video';
import { AccessibilityProvider } from '../context/AccessibilityContext';
import { FaceMouseProvider } from '../context/FaceMouseContext';
import AccessibilityToolbar from '../components/AccessibilityToolbar';
import ToastNotification from '../components/ToastNotification';
import FaceMouseCursor from '../components/Accessibility/FaceMouseCursor';
import CalibrationScreen from '../components/Accessibility/CalibrationScreen';
import Script from 'next/script';

function MyApp({ Component, pageProps }) {
  const [font, setFont] = useState(true);

  useEffect(() => {
    if (globalThis.document.getElementById('mic-toolbox-fonts-simple')) {
      globalThis.document
        .getElementById('mic-toolbox-fonts-simple')
        .addEventListener('click', () => {
          setFont((f) => !f);
        });
    }
  }, []);

  return (
    <FaceMouseProvider>
    <AccessibilityProvider>
      <ThemeProvider attribute="class">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-[9999] focus:bg-indigo-600 focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:text-sm focus:font-semibold"
        >
          Skip to main content
        </a>
        <div className={font ? 'font1' : 'font2'}>
          <Header />
          <main id="main-content" tabIndex="-1">
            <Component {...pageProps} />
          </main>
          <Footer />
        </div>
        <Video />
        <AccessibilityToolbar />
        <ToastNotification />
        <FaceMouseCursor />
        <CalibrationScreen />
        <Script
          src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
          strategy="lazyOnload"
        />
        <Script id="google-translate-config" strategy="lazyOnload">
          {`
            window.googleTranslateElementInit = function() {
              new window.google.translate.TranslateElement({
                pageLanguage: 'en',
                layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE
              }, 'google_translate_element');
            }
          `}
        </Script>
      </ThemeProvider>
    </AccessibilityProvider>
    </FaceMouseProvider>
  );
}

export default MyApp;
