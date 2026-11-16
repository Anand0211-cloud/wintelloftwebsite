// Supabase Edge Function: send-email
// Deploy with: supabase functions deploy send-email
// Environment Secrets required in Supabase Dashboard (Settings -> Edge Functions -> Secrets):
// SMTP_HOST = mail.serverbyt.in
// SMTP_PORT = 465
// MAIL_PASS_BILLING = <password for billing@intelloft.in>
// MAIL_PASS_INVOICE = <password for invoice@intelloft.in>
// MAIL_PASS_HR = <password for hr@intelloft.in>
// MAIL_PASS_TASKS = <password for tasks@intelloft.in>

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { SmtpClient } from "https://deno.land/x/smtp@v0.7.0/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { from, to, cc, subject, html } = await req.json();

    const sender = from || "billing@intelloft.in";
    const host = Deno.env.get("SMTP_HOST") || "mail.serverbyt.in";
    const port = parseInt(Deno.env.get("SMTP_PORT") || "465");

    let password = Deno.env.get("SMTP_PASSWORD") || "";
    if (sender === "billing@intelloft.in") password = Deno.env.get("MAIL_PASS_BILLING") || password;
    if (sender === "invoice@intelloft.in") password = Deno.env.get("MAIL_PASS_INVOICE") || password;
    if (sender === "hr@intelloft.in") password = Deno.env.get("MAIL_PASS_HR") || password;
    if (sender === "tasks@intelloft.in") password = Deno.env.get("MAIL_PASS_TASKS") || password;

    const client = new SmtpClient();

    if (port === 465) {
      await client.connectTLS({
        hostname: host,
        port: port,
        username: sender,
        password: password,
      });
    } else {
      await client.connect({
        hostname: host,
        port: port,
        username: sender,
        password: password,
      });
    }

    const recipients = Array.isArray(to) ? to : [to];
    if (Array.isArray(cc)) {
      recipients.push(...cc);
    } else if (typeof cc === "string" && cc) {
      recipients.push(...cc.split(",").map((s) => s.trim()));
    }

    await client.send({
      from: `Intelloft ERP <${sender}>`,
      to: recipients.join(", "),
      subject: subject,
      content: html,
      html: html,
    });

    await client.close();

    return new Response(
      JSON.stringify({ success: true, message: `Dispatched from ${sender} via serverbyt.in` }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});

