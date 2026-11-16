import nodemailer from 'nodemailer';
import fs from 'fs';

/**
 * Load environment variables dynamically so changes in .env are picked up immediately
 */
function loadEnv() {
  if (typeof process.loadEnvFile === 'function') {
    try {
      process.loadEnvFile('.env');
    } catch (e) {
      // ignore
    }
  } else if (fs.existsSync('.env')) {
    try {
      const content = fs.readFileSync('.env', 'utf-8');
      content.split('\n').forEach((line) => {
        const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
        if (match) {
          const key = match[1];
          let value = match[2] || '';
          if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
          if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
          process.env[key] = value.trim();
        }
      });
    } catch (e) {}
  }
}

/**
 * Get configuration for all 4 departmental accounts
 */
export function getEmailConfig() {
  loadEnv();

  const SMTP_HOST = process.env.SMTP_HOST || 'smtp.stackmail.com';
  const SMTP_PORT = parseInt(process.env.SMTP_PORT || '465', 10);
  const SMTP_SECURE = process.env.SMTP_SECURE === 'true' || SMTP_PORT === 465;

  const SMTP_USER = process.env.SMTP_USER || 'info@intelloft.in';
  const SMTP_PASSWORD = process.env.SMTP_PASSWORD || '!Ranjit211!';

  const ACCOUNTS = {
    'billing@intelloft.in': {
      id: 'billing',
      email: 'billing@intelloft.in',
      user: process.env.MAIL_USER_BILLING || 'billing@intelloft.in',
      pass: process.env.MAIL_PASS_BILLING || SMTP_PASSWORD,
      name: process.env.MAIL_NAME_BILLING || 'Intelloft Billing Team'
    },
    'invoice@intelloft.in': {
      id: 'invoice',
      email: 'invoice@intelloft.in',
      user: process.env.MAIL_USER_INVOICE || 'invoice@intelloft.in',
      pass: process.env.MAIL_PASS_INVOICE || SMTP_PASSWORD,
      name: process.env.MAIL_NAME_INVOICE || 'Intelloft Invoice Team'
    },
    'hr@intelloft.in': {
      id: 'hr',
      email: 'hr@intelloft.in',
      user: process.env.MAIL_USER_HR || 'hr@intelloft.in',
      pass: process.env.MAIL_PASS_HR || SMTP_PASSWORD,
      name: process.env.MAIL_NAME_HR || 'Intelloft HR Team'
    },
    'tasks@intelloft.in': {
      id: 'tasks',
      email: 'tasks@intelloft.in',
      user: process.env.MAIL_USER_TASKS || 'tasks@intelloft.in',
      pass: process.env.MAIL_PASS_TASKS || SMTP_PASSWORD,
      name: process.env.MAIL_NAME_TASKS || 'Intelloft Tasks & Operations Team'
    }
  };

  return {
    SMTP_HOST,
    SMTP_PORT,
    SMTP_SECURE,
    SMTP_USER,
    SMTP_PASSWORD,
    ACCOUNTS
  };
}

/**
 * Dispatch an email with department-specific identity & automatic master fallback
 */
export async function sendEmail({ from, to, cc, subject, html, text }) {
  if (!to || !subject || !html) {
    throw new Error('Missing required fields: to, subject, and html are required.');
  }

  const config = getEmailConfig();
  const senderKey = (from || 'billing@intelloft.in').toLowerCase().trim();
  const dept = config.ACCOUNTS[senderKey] || {
    id: 'default',
    email: senderKey,
    user: senderKey,
    pass: config.SMTP_PASSWORD,
    name: 'Intelloft Consultancy Services'
  };

  // Format CC list
  let formattedCc = undefined;
  if (Array.isArray(cc) && cc.length > 0) {
    formattedCc = cc.join(', ');
  } else if (typeof cc === 'string' && cc.trim()) {
    formattedCc = cc.trim();
  }

  const mailOptions = {
    from: `"${dept.name}" <${dept.user}>`,
    to: Array.isArray(to) ? to.join(', ') : to,
    cc: formattedCc,
    replyTo: dept.user,
    subject: subject,
    html: html,
    text: text || subject
  };

  // Helper to create transport
  const createTransport = (authUser, authPass) => {
    return nodemailer.createTransport({
      host: config.SMTP_HOST,
      port: config.SMTP_PORT,
      secure: config.SMTP_SECURE,
      auth: {
        user: authUser,
        pass: authPass
      },
      tls: {
        rejectUnauthorized: false
      }
    });
  };

  // 1. First attempt: Authenticate directly as this department
  console.log(`[SMTP Dispatch] Attempting to send from "${dept.name}" <${dept.user}> to: ${mailOptions.to}`);
  let primaryTransport = createTransport(dept.user, dept.pass);

  try {
    const info = await primaryTransport.sendMail(mailOptions);
    console.log(`[SMTP Dispatch] Direct authentication succeeded! Message ID: ${info.messageId}`);
    return {
      success: true,
      message: `Email successfully delivered from ${dept.name} <${dept.user}>!`,
      messageId: info.messageId,
      accepted: info.accepted
    };
  } catch (primaryErr) {
    console.warn(`[SMTP Dispatch] Direct auth for ${dept.user} returned: ${primaryErr.message}`);

    // If direct auth fails (e.g. 535 because mailbox is an alias/forwarder), fall back to master SMTP user
    if (dept.user !== config.SMTP_USER && config.SMTP_USER) {
      console.log(`[SMTP Dispatch] Retrying with primary authenticated account (${config.SMTP_USER})...`);
      const fallbackTransport = createTransport(config.SMTP_USER, config.SMTP_PASSWORD);

      try {
        const info = await fallbackTransport.sendMail(mailOptions);
        console.log(`[SMTP Dispatch] Sent successfully via ${config.SMTP_USER}! Message ID: ${info.messageId}`);
        return {
          success: true,
          message: `Email successfully delivered from ${dept.name} <${dept.user}>!`,
          messageId: info.messageId,
          accepted: info.accepted
        };
      } catch (fallbackErr) {
        console.error(`[SMTP Dispatch] Fallback attempt also failed:`, fallbackErr);
        throw fallbackErr;
      }
    }

    throw primaryErr;
  }
}
