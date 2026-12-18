import {useEffect, useRef, useState} from 'react';
import {Download, Share, Smartphone, X} from 'lucide-react';
import {registerSW} from 'virtual:pwa-register';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{outcome: 'accepted' | 'dismissed'; platform: string}>;
}

export default function App() {
  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    registerSW({immediate: true});

    const checkStandalone = () => {
      const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as Navigator & {standalone?: boolean}).standalone === true;
      setIsStandalone(standalone);
    };

    checkStandalone();
    setIsIOS(/iphone|ipad|ipod/i.test(window.navigator.userAgent));

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      deferredPromptRef.current = e as BeforeInstallPromptEvent;
    };

    const handleInstalled = () => {
      deferredPromptRef.current = null;
      setIsStandalone(true);
      setShowGuide(false);
    };

    const handleIframeMessage = async (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (!e.data || e.data.g !== 'gbInstallApp') return;

      if (isStandalone) {
        setStatusMsg('GENBOOKDUNIA sudah terpasang sebagai aplikasi di perangkat Anda.');
        setShowGuide(true);
        return;
      }

      const promptEv = deferredPromptRef.current;
      if (promptEv) {
        try {
          await promptEv.prompt();
          const choice = await promptEv.userChoice;
          if (choice.outcome === 'accepted') {
            deferredPromptRef.current = null;
            setShowGuide(false);
            return;
          }
        } catch {
          // Fall back to guide modal
        }
      }
      setStatusMsg('');
      setShowGuide(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    window.addEventListener('message', handleIframeMessage);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
      window.removeEventListener('message', handleIframeMessage);
    };
  }, [isStandalone]);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-slate-950">
      <iframe
        src="/GENBOOKDUNIA_FINAL.html"
        title="GENBOOKDUNIA — Ensiklopedia & Pendidikan Digital"
        className="w-full h-full border-0 block bg-slate-950"
        allow="clipboard-read; clipboard-write; fullscreen"
      />

      {showGuide && !isStandalone && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Pasang Aplikasi GENBOOKDUNIA"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuide(false);
          }}
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-2xl">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Pasang Aplikasi GENBOOKDUNIA
                  </h2>
                  <p className="text-xs text-slate-500">
                    Akses cepat layar penuh seperti aplikasi HP
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                aria-label="Tutup"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {statusMsg && (
              <p className="mb-3 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                {statusMsg}
              </p>
            )}

            <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700">
              {isIOS ? (
                <>
                  <p className="flex items-center gap-2 font-bold text-slate-900">
                    <Share className="h-4 w-4 text-sky-600" />
                    Cara Pasang di iPhone / iPad (Safari):
                  </p>
                  <ol className="list-decimal space-y-1 pl-5 text-xs leading-relaxed">
                    <li>
                      Ketuk tombol <strong>Bagikan (Share)</strong> di bilah Safari.
                    </li>
                    <li>
                      Pilih <strong>Tambahkan ke Layar Utama (Add to Home Screen)</strong>.
                    </li>
                    <li>
                      Ketuk <strong>Tambah (Add)</strong> — ikon GENBOOKDUNIA langsung muncul di layar utama!
                    </li>
                  </ol>
                </>
              ) : (
                <>
                  <p className="font-bold text-slate-900">
                    Cara Pasang di HP Android / Chrome Desktop:
                  </p>
                  <ol className="list-decimal space-y-1 pl-5 text-xs leading-relaxed">
                    <li>
                      Buka link aplikasi hasil <strong>Publish</strong> langsung di browser Chrome (di luar kotak pratinjau editor).
                    </li>
                    <li>
                      Ketuk menu <strong>⋮ (titik tiga)</strong> di kanan atas Chrome, lalu pilih{' '}
                      <strong>Tambahkan ke layar utama / Install app</strong>.
                    </li>
                    <li>
                      Atau unduh langsung paket file website utuh di bawah ini.
                    </li>
                  </ol>
                </>
              )}
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <a
                href="/GENBOOKDUNIA_SIAP_PUBLIK.zip"
                download="GENBOOKDUNIA_SIAP_PUBLIK.zip"
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                <Download className="h-4 w-4" />
                Unduh Paket Lengkap (.ZIP)
              </a>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
