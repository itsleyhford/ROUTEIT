// "No internet" banner (prototype 05b, Ch.1 1.5): appears when the browser goes offline,
// and briefly says "Back online" when the connection returns.
import { useEffect, useState } from 'react';

export default function OfflineBanner() {
  const [online, setOnline] = useState(navigator.onLine);
  const [justBack, setJustBack] = useState(false);

  useEffect(() => {
    let t;
    const goOffline = () => { setOnline(false); setJustBack(false); };
    const goOnline = () => {
      setOnline(true);
      setJustBack(true);
      clearTimeout(t);
      t = setTimeout(() => setJustBack(false), 3000);
    };
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => { window.removeEventListener('offline', goOffline); window.removeEventListener('online', goOnline); clearTimeout(t); };
  }, []);

  if (online && !justBack) return null;
  return (
    <div className={`offline-banner ${online ? 'back' : ''}`} role="status" aria-live="polite">
      {online
        ? 'Back online.'
        : <>You're offline. Check your Wi-Fi or mobile data. Searches and saving won't work until you're connected again. <button type="button" className="link-btn" onClick={() => window.location.reload()}>Try again</button></>}
    </div>
  );
}
