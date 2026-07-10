import sql from "@/app/api/utils/sql";
import { auth } from '@/__create/@auth/create';

export async function GET(request) {
  const session = await auth();
  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const patientId = searchParams.get("patientId");
  const id = searchParams.get("id");

  try {
    let scans;
    if (id) {
      scans = await sql`
        SELECT s.*, p.name as patient_name, p.patient_id as patient_code, p.age, p.risk_level
        FROM scans s
        JOIN patients p ON s.patient_id = p.id
        WHERE s.id = ${id}
      `;
    } else if (patientId) {
      scans = await sql`
        SELECT s.*, p.name as patient_name, p.patient_id as patient_code
        FROM scans s
        JOIN patients p ON s.patient_id = p.id
        WHERE p.id = ${patientId}
        ORDER BY s.processed_at DESC
      `;
    } else {
      scans = await sql`
        SELECT s.*, p.name as patient_name, p.patient_id as patient_code
        FROM scans s
        JOIN patients p ON s.patient_id = p.id
        ORDER BY s.processed_at DESC
      `;
    }
    return Response.json(scans);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to fetch scans" }, { status: 500 });
  }
}

export async function POST(request) {
  const session = await auth();
  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      patient_id,
      scan_type,
      image_url,
      status,
      ai_confidence_score,
      findings_summary,
    } = body;
    const result = await sql`
      INSERT INTO scans (patient_id, scan_type, image_url, status, ai_confidence_score, findings_summary)
      VALUES (${patient_id}, ${scan_type}, ${image_url || null}, ${status || "Completed"}, ${ai_confidence_score || null}, ${findings_summary || null})
      RETURNING *
    `;
    return Response.json(result[0]);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to create scan" }, { status: 500 });
  }
}
