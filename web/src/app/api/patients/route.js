import sql from "@/app/api/utils/sql";
import { auth } from '@/__create/@auth/create';

export async function GET() {
  const session = await auth();
  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const patients = await sql`
      SELECT p.*, COUNT(s.id) as scan_count
      FROM patients p
      LEFT JOIN scans s ON s.patient_id = p.id
      GROUP BY p.id
      ORDER BY p.last_exam_date DESC
    `;
    return Response.json(patients);
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: 'Failed to fetch patients' },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  const session = await auth();
  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { name, patient_id, age, risk_level } = body;
    if (!name || !patient_id) {
      return Response.json(
        { error: 'Name and patient ID are required' },
        { status: 400 },
      );
    }
    const result = await sql`
      INSERT INTO patients (name, patient_id, age, risk_level)
      VALUES (${name}, ${patient_id}, ${age || null}, ${risk_level || 'Low'})
      RETURNING *
    `;
    return Response.json(result[0]);
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: 'Failed to create patient' },
      { status: 500 },
    );
  }
}

export async function DELETE(request) {
  const session = await auth();
  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return Response.json(
        { error: 'Patient ID is required' },
        { status: 400 },
      );
    }
    await sql`DELETE FROM patients WHERE id = ${id}`;
    return Response.json({ success: true });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: 'Failed to delete patient' },
      { status: 500 },
    );
  }
}
