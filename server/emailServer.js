/**
 * INTELLOFT ERP - MULTI-ACCOUNT SMTP EMAIL RELAY SERVER
 * Powered by nodemailer & serverbyt.in mail hosting
 *
 * Dispatches emails from Intelloft ERP using the 4 dedicated addresses:
 * - billing@intelloft.in (Intelloft Billing Team)
 * - invoice@intelloft.in (Intelloft Invoice Team)
 * - hr@intelloft.in (Intelloft HR Team)
 * - tasks@intelloft.in (Intelloft Tasks & Operations Team)
 */

import express from 'express';
import cors from 'cors';
import { sendEmail, getEmailConfig } from './mailer.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Health Check
app.get('/health', (req, res) => {
  const config = getEmailConfig();
  res.json({
    status: 'online',
    server: 'serverbyt.in SMTP Relay',
    host: config.SMTP_HOST,
    port: config.SMTP_PORT,
    primaryUser: config.SMTP_USER,
    accounts: Object.values(config.ACCOUNTS).map(a => ({
      id: a.id,
      email: a.email,
      user: a.user,
      name: a.name
    }))
  });
});

// Send Email Endpoint
app.post('/api/send-email', async (req, res) => {
  try {
    const result = await sendEmail(req.body);
    return res.json(result);
  } catch (error) {
    console.error('[SMTP Relay Error]:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'SMTP relay failed to send email.'
    });
  }
});

const PORT = process.env.EMAIL_PORT || 3001;
app.listen(PORT, () => {
  const config = getEmailConfig();
  console.log(`====================================================`);
  console.log(` INTELLOFT ERP - EMAIL RELAY RUNNING ON PORT ${PORT}`);
  console.log(` SMTP Host: ${config.SMTP_HOST}:${config.SMTP_PORT}`);
  console.log(` Primary Auth: ${config.SMTP_USER}`);
  console.log(` Configured Department Accounts:`);
  Object.values(config.ACCOUNTS).forEach(a => {
    console.log(`  - ${a.name} <${a.user}>`);
  });
  console.log(`====================================================`);
});
