# Mohamed Ismail proposal website

Static Arabic proposal website with an enquiry form backed by the existing Supabase catalogue and a Vercel serverless function for secure Clientflow forwarding.

## Clientflow integration

The browser form continues to save the enquiry to the site's existing `leads` table. It then calls `/api/clientflow-enquiry`, which forwards the enquiry server-to-server to the Clientflow inbox.

Set these variables in this site's Vercel **Production** environment:

- `CLIENTFLOW_WEBHOOK_SECRET`: the same random value as Clientflow's `ENQUIRY_WEBHOOK_SECRET`.
- `CLIENTFLOW_WEBHOOK_URL`: optional; defaults to the Clientflow production endpoint.

See `.env.example` for the variable names. Never expose the shared secret in HTML, JavaScript bundles, or a `NEXT_PUBLIC_` variable.

After configuring the variables, redeploy Production and submit a test enquiry. Confirm that it appears in Clientflow before considering the integration live.
