import sql from "@/app/api/utils/sql";
import { auth } from '@/__create/@auth/create';

export async function GET() {
  const session = await auth();
  if (!session) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const stats = await sql`
      SELECT 
        (SELECT COUNT(*) FROM scans) as total_scans,
        (SELECT COUNT(*) FROM patients) as total_patients,
        (SELECT AVG(ai_confidence_score) FROM scans WHERE ai_confidence_score IS NOT NULL) as avg_confidence,
        (SELECT COUNT(*) FROM ai_findings) as total_findings
    `;

    const riskDistribution = await sql`
      SELECT risk_level, COUNT(*) as count 
      FROM patients 
      GROUP BY risk_level
    `;

    return Response.json({
      summary: stats[0],
      riskDistribution,
    });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
