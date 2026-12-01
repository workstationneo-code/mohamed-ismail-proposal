const crypto = require("node:crypto");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const secret = process.env.CLIENTFLOW_WEBHOOK_SECRET;
  if (!secret) return res.status(503).json({ error: "Clientflow integration is not configured." });

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const name = String(body.name || "").trim().slice(0, 160);
  const email = String(body.email || "").trim().slice(0, 254);
  const phone = String(body.phone || "").trim().slice(0, 60);
  const message = String(body.message || "").trim().slice(0, 4000);
  const externalId = String(body.source_external_id || "").trim().slice(0, 120) || crypto.randomUUID();
  if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "A valid name and email are required." });
  }

  try {
    const upstream = await fetch(process.env.CLIENTFLOW_WEBHOOK_URL || "https://clientflow-crm-workstationneo-5718.vercel.app/api/enquiries", {
      method: "POST",
      headers: { "content-type": "application/json", "x-clientflow-webhook-secret": secret },
      body: JSON.stringify({
        source_name: "Mohamed Ismail Arabic Education",
        source_external_id: externalId,
        contact_name: name,
        email,
        phone: phone || null,
        company_name: null,
        message
      }),
      signal: AbortSignal.timeout(8000)
    });
    if (!upstream.ok) {
      console.error("Mohamed Ismail Clientflow sync failed:", upstream.status, (await upstream.text()).slice(0, 500));
      return res.status(502).json({ error: "The enquiry was saved locally but could not sync to Clientflow." });
    }
    return res.status(200).json({ ok: true, source_external_id: externalId });
  } catch (error) {
    console.error("Mohamed Ismail Clientflow sync request failed:", error);
    return res.status(502).json({ error: "The enquiry was saved locally but workspace sync timed out." });
  }
};
