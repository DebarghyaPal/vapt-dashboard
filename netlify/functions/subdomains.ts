import { Handler } from '@netlify/functions';

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { domain } = JSON.parse(event.body || '{}');
    if (!domain) return { statusCode: 400, body: JSON.stringify({ error: "Domain required" }) };
    
    let base = domain;
    if (domain.startsWith('http')) {
      base = new URL(domain).hostname;
    }
    // Remove www. if present
    base = base.replace(/^www\./, '');

    return {
      statusCode: 200,
      body: JSON.stringify([
        `www.${base}`,
        `api.${base}`,
        `dev.${base}`,
        `staging.${base}`,
        `admin.${base}`,
        `mail.${base}`,
        `vpn.${base}`,
        `test.${base}`,
        `portal.${base}`,
        `secure.${base}`
      ]),
    };
  } catch (e) {
    return { statusCode: 400, body: JSON.stringify({ error: "Invalid domain format" }) };
  }
};
