import { useState, useEffect, useCallback, useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import TextureChart from './TextureChart';
import { s } from './css/AppStyles';

// Types for TS safety
interface Detection {
  label: string;
  conf: number;
  polygon?: number[][];
}

interface DiagnosticResult {
  image_b64?: string;       // Added to match your FastAPI output
  plans?: string[];         // Kept for backward compatibility
  texture_features: any;
  laws_energy?: any;        // Added to handle alternative backend naming
  detections: Detection[];
  patient_id: string;
  status: string;
}

export default function App() {
  // --- Auth & Navigation ---
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [doctorId, setDoctorId] = useState("DOC-001"); 

  // --- Data States ---
  const [patients, setPatients] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState("");
  const [patientData, setPatientData] = useState<any>(null);
  const [result, setResult] = useState<DiagnosticResult | null>(null);

  // --- Feedback States ---
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const progressRef = useRef<any>(null);

  // --- API: Fetch Registry ---
  const refreshPatients = useCallback(async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/patients/list`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setPatients(Array.isArray(data) ? data : []);
    } catch (e) { 
      setError("Database Offline: Check Backend"); 
    }
  }, []);

  // --- API: Fetch Details ---
  const fetchPatientDetails = useCallback(async (id: string) => {
    try {
      const response = await fetch(`http://localhost:5000/api/patient/${id}`);
      const data = await response.json();
      setPatientData(data); 
    } catch (err) { 
      setPatientData(null);
    }
  }, []);

  useEffect(() => { if (isAuthenticated) refreshPatients(); }, [isAuthenticated, refreshPatients]);
  useEffect(() => { if (selectedPatient) fetchPatientDetails(selectedPatient); }, [selectedPatient, fetchPatientDetails]);

  // --- AI Logic: Upload & Process ---
  const handleUpload = async (file: File) => {
    if (!selectedPatient) return setError("Select a patient first.");
    
    setLoading(true);
    setResult(null); 
    setProgress(10);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    progressRef.current = setInterval(() => {
      setProgress(p => (p < 90 ? p + 5 : p));
    }, 400);

    try {
      const res = await fetch(`http://localhost:5000/process-epnsq?patient_id=${selectedPatient}`, { 
        method: 'POST', body: formData 
      });
      
      if (!res.ok) throw new Error("AI Processing Failed");
      
      const data = await res.json();
      console.log("AI Response Received:", data); // Debugging log
      
      clearInterval(progressRef.current);
      setProgress(100);
      
      setTimeout(() => {
        setResult(data);
        setLoading(false);
        setProgress(0);
      }, 500);
    } catch (err) {
      clearInterval(progressRef.current);
      setError("AI Inference Failed: Ensure backend is running.");
      setLoading(false);
      setProgress(0);
    }
  };

  const exportReport = async () => {
    const doc = new jsPDF('p', 'mm', 'a4');
    const area = document.getElementById('report-zone');
    if (!area) return;
    const canvas = await html2canvas(area, { scale: 2, useCORS: true });
    doc.setFontSize(18);
    doc.text(`Onco-Vision Clinical Report`, 10, 15);
    doc.setFontSize(10);
    doc.text(`Patient: ${patientData?.name || selectedPatient} | ID: ${selectedPatient}`, 10, 22);
    doc.addImage(canvas.toDataURL('image/png'), 'PNG', 10, 30, 190, 140);
    doc.save(`ONCO_REPORT_${selectedPatient}.pdf`);
  };

  if (!isAuthenticated) return (
    <div style={{...s.layout, display:'flex', alignItems:'center', justifyContent:'center'}}>
      <div style={s.miniCard}>
        <h1 style={{color:'#38bdf8', textAlign:'center', fontSize: '24px'}}>ONCO-VISION</h1>
        <p style={{textAlign:'center', color:'#94a3b8', fontSize:'14px'}}>Medical AI Portal</p>
        <input style={s.input} placeholder="Physician ID" value={doctorId} onChange={e => setDoctorId(e.target.value)} />
        <button style={s.btnFull} onClick={() => setIsAuthenticated(true)}>Access System</button>
      </div>
    </div>
  );

  return (
    <div style={s.layout}>
      {loading && (
        <div style={{position:'fixed', top:0, left:0, width:`${progress}%`, height:'4px', background:'#38bdf8', zIndex:100, transition:'0.3s'}} />
      )}

      {error && (
        <div style={{position:'fixed', bottom:20, right:20, padding:'12px 24px', background:'#ef4444', color:'white', borderRadius:8, zIndex:1000, boxShadow: '0 4px 12px rgba(0,0,0,0.2)'}}>
          {error} <button onClick={() => setError(null)} style={{background:'none', border:'none', color:'white', cursor:'pointer', marginLeft:10}}>✕</button>
        </div>
      )}

      <aside style={s.sidebar}>
        <div style={s.brand}><h2>ONCO-VISION</h2></div>
        <div style={s.patientList}>
          {patients.map(p => (
            <div 
              key={p.id} 
              onClick={() => { setSelectedPatient(p.id); setResult(null); }} 
              style={{
                ...s.patientCard, 
                borderLeft: String(selectedPatient) === String(p.id) ? '4px solid #38bdf8' : '4px solid transparent', 
                backgroundColor: String(selectedPatient) === String(p.id) ? '#1e293b' : 'transparent'
              }}
            >
              <strong>{p.name}</strong><br/><small style={{color:'#94a3b8'}}>{p.id}</small>
            </div>
          ))}
        </div>
      </aside>

      <main style={s.viewport}>
        <header style={s.viewHeader}>
          <div>
            <h2 style={{margin:0}}>Diagnostic Workstation</h2>
            <p style={{color:'#94a3b8', margin:0}}>Active Case: {patientData?.name || "Select Patient"}</p>
          </div>
          <label style={{...s.btnPrimary, opacity: loading || !selectedPatient ? 0.5 : 1, cursor: loading || !selectedPatient ? 'not-allowed' : 'pointer'}}>
            {loading ? "AI ANALYZING..." : "UPLOAD MAMMOGRAM"}
            <input type="file" hidden disabled={loading || !selectedPatient} onChange={e => e.target.files?.[0] && handleUpload(e.target.files[0])} />
          </label>
        </header>

        <div id="report-zone" style={s.workstation}>
          {result ? (
            <div style={s.grid}>
              <div style={s.viewerCard}>
                <div style={s.imgContainer}>
                  {/* OPTIMIZED: Supports multiple backend key names for the image */}
                  {(result.image_b64 || result.plans?.[0]) ? (
                    <img 
                      src={result.image_b64 || result.plans?.[0]} 
                      style={{width:'100%', borderRadius:8, display:'block'}} 
                      alt="Mammography Analysis" 
                    />
                  ) : (
                    <div style={{height: 300, display:'flex', alignItems:'center', justifyContent:'center', background:'#0f172a', borderRadius:8}}>
                       <p style={{color:'#64748b'}}>Image data corrupted or missing.</p>
                    </div>
                  )}
                  
                  <div style={{marginTop:15, padding:15, background:'#0f172a', borderRadius:8, borderLeft: '4px solid #38bdf8'}}>
                    <h4 style={{margin:'0 0 5px 0', color:'#94a3b8', fontSize:'12px', textTransform:'uppercase'}}>Primary Finding:</h4>
                    <span style={{
                      color: result.detections?.[0]?.label?.toLowerCase().includes('malignant') ? '#ef4444' : '#38bdf8',
                      fontSize: '1.4rem', fontWeight: 'bold'
                    }}>
                      {result.detections && result.detections.length > 0 
                        ? `${result.detections[0].label} (${(result.detections[0].conf * 100).toFixed(1)}%)` 
                        : "No Abnormalities Detected"}
                    </span>
                  </div>
                </div>
              </div>

              <div style={s.panel}>
                <h3 style={{marginBottom:15, fontSize:'16px'}}>Diagnostic Metrics</h3>
                <div style={{maxHeight:'180px', overflowY:'auto', border:'1px solid #334155', borderRadius:8, padding:12, marginBottom:20, background:'#0f172a'}}>
                  {result.detections && result.detections.length > 0 ? result.detections.map((det, i) => (
                    <div key={i} style={{display:'flex', justifyContent:'space-between', padding:'8px 0', borderBottom: i === result.detections.length - 1 ? 'none' : '1px solid #1e293b'}}>
                      <span style={{color: det.label.toLowerCase().includes('malignant') ? '#ef4444' : '#38bdf8', fontWeight:500}}>{det.label}</span>
                      <span style={{fontFamily:'monospace'}}>{(det.conf * 100).toFixed(2)}%</span>
                    </div>
                  )) : <p style={{color:'#64748b', textAlign:'center', margin:'10px 0'}}>No localized lesions identified.</p>}
                </div>
                
                {/* OPTIMIZED: Handles both 'texture_features' and 'laws_energy' keys */}
                <h4 style={{color:'#94a3b8', fontSize:'12px', marginBottom:10}}>TEXTURE ENERGY (LAWS KERNELS)</h4>
                <TextureChart data={result.texture_features || result.laws_energy || []} />
                
                <button style={{...s.btnFull, background:'#059669', marginTop:20, border:'none', boxShadow:'0 4px 6px rgba(0,0,0,0.2)'}} onClick={exportReport}>
                  Download Clinical Report (PDF)
                </button>
              </div>
            </div>
          ) : (
            <div style={s.emptyState}>
              <div style={{fontSize:80, opacity:0.2, marginBottom:20}}>🔬</div>
              <h3 style={{color:'#cbd5e1'}}>System Ready for Analysis</h3>
              <p style={{maxWidth:'400px', margin:'0 auto', color:'#94a3b8'}}>
                Select a patient from the registry and upload a diagnostic scan to perform texture analysis and tumor detection.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}


 
