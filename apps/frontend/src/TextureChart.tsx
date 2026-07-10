import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';

export default function TextureChart({ data }: { data: any[] }) {
  // If data is empty or undefined, show a placeholder instead of an empty chart
  if (!data || data.length === 0) return <div style={{color: '#64748b', textAlign: 'center'}}>No texture data available.</div>;

  return (
    // CRITICAL: Change height from 100% to a fixed value like 250px
   <div style={{ width: '100%', height: '300px', position: 'relative' }}> 
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid stroke="#334155" />
          <PolarAngleAxis dataKey="feature" tick={{ fill: '#94a3b8', fontSize: 10 }} />
          <Radar
            name="Energy"
            dataKey="value"
            stroke="#38bdf8"
            fill="#38bdf8"
            fillOpacity={0.6}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}