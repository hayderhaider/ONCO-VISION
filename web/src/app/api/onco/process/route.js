// Proxy route: POST /api/onco/process -> forwards multipart/form-data to Python backend
export async function POST(request) {
  try {
    const reqUrl = new URL(request.url);
    const patientId = reqUrl.searchParams.get("patient_id");

    // Read incoming form data (file upload)
    const form = await request.formData();

    // Build a new FormData to forward (some runtimes require a fresh FormData)
    const forwardForm = new FormData();
    for (const entry of form.entries()) {
      forwardForm.append(entry[0], entry[1]);
    }

    // Destination Python service
    const dest = new URL(import.meta.env.VITE_ONCO_BACKEND_URL || "http://127.0.0.1:8000/process-epnsq");
    if (patientId) dest.searchParams.set("patient_id", patientId);

    const resp = await fetch(dest.toString(), {
      method: "POST",
      body: forwardForm,
    });

    // Forward response body and status
    const buffer = await resp.arrayBuffer();
    const headers = {};
    resp.headers.forEach((v, k) => (headers[k] = v));

    return new Response(buffer, { status: resp.status, headers });
  } catch (err) {
    console.error("/api/onco/process proxy error:", err);
    return Response.json({ error: err?.message ?? String(err) }, { status: 500 });
  }
}
