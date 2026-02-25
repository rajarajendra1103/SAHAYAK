import React from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

function ReloadPrompt() {
    const sw = useRegisterSW({
        onRegistered(r) {
            console.log('SW Registered: ' + r);
        },
        onRegisterError(error) {
            console.log('SW registration error', error);
        },
    });

    if (!sw) return null;

    const {
        offlineReady: offlineReadyState,
        needUpdate: needUpdateState,
        updateServiceWorker,
    } = sw;

    const [offlineReady, setOfflineReady] = Array.isArray(offlineReadyState) ? offlineReadyState : [false, () => { }];
    const [needUpdate, setNeedUpdate] = Array.isArray(needUpdateState) ? needUpdateState : [false, () => { }];


    const close = () => {
        setOfflineReady(false);
        setNeedUpdate(false);
    };

    return (
        <div className="ReloadPrompt-container">
            {(offlineReady || needUpdate) && (
                <div className="glass-card" style={{
                    position: 'fixed',
                    bottom: '80px',
                    right: '20px',
                    zIndex: 1000,
                    padding: '1.5rem',
                    maxWidth: '300px',
                    background: 'rgba(255, 255, 255, 0.9)',
                    boxShadow: '0 10px 30px rgba(0,0,0,0.1)'
                }}>
                    <div style={{ marginBottom: '1rem' }}>
                        {offlineReady ? (
                            <span>App ready to work offline</span>
                        ) : (
                            <span>New content available, click on reload button to update.</span>
                        )}
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        {needUpdate && (
                            <button
                                className="btn btn-primary"
                                onClick={() => updateServiceWorker(true)}
                                style={{ flex: 1 }}
                            >
                                Reload
                            </button>
                        )}
                        <button
                            className="btn"
                            onClick={() => close()}
                            style={{ flex: 1, background: '#f1f5f9' }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ReloadPrompt;
