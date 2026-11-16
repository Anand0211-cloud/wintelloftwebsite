/**
 * AI Message Enhancement Service
 * Uses Google Gemini API (Free at aistudio.google.com)
 * Includes smart local fallback if API key is not yet provided.
 */

const geminiApiKey =
  import.meta.env.VITE_GEMINI_API_KEY ||
  import.meta.env.VITE_AI_API_KEY ||
  '';

export const aiService = {
  isConfigured: () => Boolean(geminiApiKey && geminiApiKey.trim() !== ''),

  /**
   * Generate or enhance an email draft given document context and user prompt
   */
  enhanceEmailDraft: async ({
    documentType, // 'bill' | 'receipt' | 'salary'
    documentNumber,
    recipientName,
    amount,
    dueDate,
    userPrompt = '',
    tone = 'professional'
  }) => {
    // 1. If Gemini API key is configured, call Google Gemini 1.5 Flash (Free Tier)
    if (geminiApiKey) {
      try {
        const systemPrompt = `You are an executive correspondence assistant for Intelloft Consultancy Services.
Generate a concise, professional, and courteous business email for a ${documentType === 'bill' ? 'Tax Invoice' : documentType === 'receipt' ? 'Payment Receipt' : 'Salary Payslip'}.

Context:
- Document Type: ${documentType}
- Document Number: ${documentNumber}
- Recipient: ${recipientName}
- Total Amount: ${amount}
- Due/Payment Date: ${dueDate || 'N/A'}
- Desired Tone / Instructions: ${userPrompt || tone}

Rules:
- Keep the email concise (2 to 4 short paragraphs).
- Tone should match instructions (${userPrompt || tone}).
- Mention that the recipient can view, verify and download their official PDF document directly through the secure Intelloft link provided below.
- Do NOT include markdown code blocks, placeholders like [Your Name], or robotic AI disclaimers.
- Return ONLY the body text ready to send.`;

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${geminiApiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: systemPrompt }] }],
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 300
              }
            })
          }
        );

        if (response.ok) {
          const data = await response.json();
          const generatedText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (generatedText && generatedText.trim()) {
            return {
              text: generatedText.trim(),
              source: 'gemini'
            };
          }
        }
      } catch (err) {
        console.warn('Gemini API call failed, using intelligent local engine:', err);
      }
    }

    // 2. Intelligent Local Contextual Enhancer (Instant & Works Offline / Free)
    return {
      text: generateLocalSmartMessage({
        documentType,
        documentNumber,
        recipientName,
        amount,
        dueDate,
        userPrompt,
        tone
      }),
      source: 'local'
    };
  }
};

/**
 * Intelligent local message generator
 */
function generateLocalSmartMessage({
  documentType,
  documentNumber,
  recipientName,
  amount,
  dueDate,
  userPrompt = '',
  tone = 'professional'
}) {
  const p = (userPrompt + ' ' + tone).toLowerCase();

  if (documentType === 'bill' || documentType === 'invoice') {
    if (p.includes('urgent') || p.includes('overdue') || p.includes('firm')) {
      return `Dear ${recipientName},\n\nThis is an important reminder regarding invoice ${documentNumber} for ${amount}, which ${dueDate ? `is due on ${dueDate}` : 'is currently pending payment'}.\n\nPlease review the attached invoice and arrange for the electronic transfer at your earliest convenience to maintain an uninterrupted workflow. You can verify the line items and download the official PDF via the secure link below.\n\nThank you for your prompt attention.`;
    }
    if (p.includes('friendly') || p.includes('reminder') || p.includes('polite')) {
      return `Dear ${recipientName},\n\nHope this email finds you well.\n\nPlease find your official invoice ${documentNumber} for ${amount}. A quick reminder that the settlement date is ${dueDate || 'approaching'}.\n\nYou can access your invoice, check deliverables breakdown, and download your copy online via the link below. Please let us know if you require any assistance.\n\nBest regards,\nIntelloft Consultancy Services`;
    }
    // Default Professional
    return `Dear ${recipientName},\n\nPlease find attached tax invoice ${documentNumber} regarding our ongoing engagement. The total payable amount is ${amount}${dueDate ? `, with payment due on ${dueDate}` : ''}.\n\nYou can access, verify, and download your official PDF directly using the link below. Kindly arrange the remittance according to the banking details provided.\n\nThank you for your business.`;
  }

  if (documentType === 'receipt') {
    return `Dear ${recipientName},\n\nWe gratefully acknowledge receipt of ${amount} against ${documentNumber}. The funds have been successfully reconciled and settled in our accounts.\n\nYour official payment confirmation receipt is accessible online via the secure link below, where you can download your PDF copy for your accounting records.\n\nThank you for your partnership!`;
  }

  if (documentType === 'salary') {
    return `Dear ${recipientName},\n\nYour salary payslip for ${documentNumber} has been processed and credited to your registered bank account. The net payable amount for this pay period is ${amount}.\n\nPlease review your complete earnings and statutory deductions breakdown by visiting the secure payslip link below, where you can also download your official PDF.\n\nThank you for your continued dedication to Intelloft.`;
  }

  return `Dear ${recipientName},\n\nPlease find your official document ${documentNumber} for ${amount}. You can view the document and download the PDF using the link below.\n\nRegards,\nIntelloft Consultancy Services`;
}

