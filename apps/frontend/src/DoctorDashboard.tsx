import React, { useState } from 'react';
import TextureChart from './TextureChart'; // Fixes "Cannot find name 'TextureChart'"

const LocalLogin = ({ onLogin }: { onLogin: () => void }) => (
  <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', background: '#f1f5f9' }}>
    <div style={{ background: '#fff', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', textAlign: 'center' }}>
      <h2 style={{ color: '#0f172a', marginBottom: '20px' }}>Physician Portal Access</h2>
      <button 
        onClick={onLogin}
        style={{ background: '#3b82f6', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}
      >
        Authenticate Securely
      </button>
    </div>
  </div>
);

export default function DoctorDashboard() {
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [activeResult, setActiveResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

 const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  setLoading(true);
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await fetch(`http://localhost:5000/process-epnsq?patient_id=p001`, {
      method: 'POST',
      body: formData,
    });
    const data = await response.json();
    
    // CRITICAL: Look at your Browser Console (F12) for this log!
    console.log("AI Backend Response:", data); 
    
    setActiveResult(data);
  } catch (error) {
    console.error("Connection Error:", error);
  } finally {
    setLoading(false);
  }
};
  if (!isAuthorized) {
    return <LocalLogin onLogin={() => setIsAuthorized(true)} />;
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div>
          <h2 style={{ margin: 0, color: '#0f172a' }}>ONCO-VISION: Physician Portal</h2>
          <small style={{ color: '#64748b' }}>Authorized Access: Dr. Hayder</small>
        </div>
        <label style={styles.downloadBtn}>
          {loading ? "AI Analysis in Progress..." : "Upload New Mammogram"}
          <input type="file" hidden onChange={handleFileUpload} disabled={loading} />
        </label>
      </header>

      <div style={styles.mainGrid}>
        {/* SIDEBAR: PATIENT INFO */}
        <section style={styles.card}>
          <h3>Patient Profile</h3>
          <p><strong>Name:</strong> Sarah Jenkins</p>
          <p><strong>ID:</strong> P-9921</p>
          <hr style={{ border: '0.5px solid #e2e8f0', margin: '15px 0' }} />
          <p><strong>History:</strong> High density tissue, previous biopsy negative (2022).</p>
        </section>

        {/* MAIN: VIEWER & CHART */}
        <div style={styles.card}>
            <h3>Diagnostic Viewer</h3>
            <div style={styles.imageViewer}>
              {activeResult?.image_b64 ? (
                <img src={activeResult.image_b64} alt="AI Result" style={{ width: '100%', display: 'block' }} />
              ) : (
                <div style={{ padding: '100px', textAlign: 'center', color: '#94a3b8' }}>
                  {loading ? "AI is processing Laws Texture Energy..." : "No scan loaded."}
                </div>
              )}

              {activeResult && (
                <div style={activeResult.detections?.length > 0 ? styles.alertBox : styles.safeBox}>
                  <strong>AI Finding:</strong> {activeResult.detections?.length > 0 
                    ? `${activeResult.detections[0].label} (${(activeResult.detections[0].conf * 100).toFixed(1)}%)`
                    : "No Abnormalities Detected"}
                </div>
              )}
            </div>
            
          {/* TEXTURE ANALYSIS CHART SECTION */}
          <div style={{ marginTop: '20px', borderTop: '1px solid #f1f5f9', paddingTop: '20px' }}>
              <h4 style={{ color: '#475569', marginBottom: '10px' }}>Laws Texture Energy Signature</h4>
              
              {/* We check for 'texture_features' OR 'laws_energy' 
                to ensure the chart gets the data regardless of the backend key name.
              */}
              {(activeResult?.texture_features || activeResult?.laws_energy) ? (
                  <TextureChart data={activeResult.texture_features || activeResult.laws_energy} />
              ) : (
                  <div style={{ padding: '20px', backgroundColor: '#f8fafc', borderRadius: '8px', textAlign: 'center' }}>
                      <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>
                          {loading ? "Extracting Texture Kernels..." : "Waiting for diagnostic data..."}
                      </p>
                  </div>
              )}
          </div>
          </div> 
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { padding: '30px', backgroundColor: '#f8fafc', minHeight: '100vh', fontFamily: 'Inter, sans-serif' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' },
  mainGrid: { display: 'grid', gridTemplateColumns: '300px 1fr', gap: '30px' },
  card: { background: '#fff', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' },
  imageViewer: { position: 'relative', border: '2px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#000' },
  alertBox: { background: '#fef2f2', color: '#991b1b', padding: '15px', borderTop: '4px solid #ef4444' },
  safeBox: { background: '#f0fdf4', color: '#166534', padding: '15px', borderTop: '4px solid #22c55e' },
  downloadBtn: { backgroundColor: '#3b82f6', color: '#fff', padding: '12px 20px', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }
};