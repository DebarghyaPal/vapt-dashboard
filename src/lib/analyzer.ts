import { HeaderAnalysis } from '../types';

export const analyzeHeaders = (headers: Record<string, string>): {
  analysis: HeaderAnalysis[];
  grade: string;
  score: number;
  isClickjackingVulnerable: boolean;
  serverInfo: { server: string; xPoweredBy: string };
} => {
  const analysis: HeaderAnalysis[] = [];
  let score = 100;

  const getHeader = (name: string) => headers[name.toLowerCase()];

  // 1. Strict-Transport-Security (HSTS)
  const hsts = getHeader('strict-transport-security');
  if (hsts) {
    const maxAgeMatch = hsts.match(/max-age=(\d+)/i);
    const maxAge = maxAgeMatch ? parseInt(maxAgeMatch[1], 10) : 0;
    const includesSubDomains = /includeSubDomains/i.test(hsts);
    
    if (maxAge >= 31536000 && includesSubDomains) {
      analysis.push({ name: 'Strict-Transport-Security', status: 'Pass', currentValue: hsts, remediation: 'Properly configured.' });
    } else {
      score -= 10;
      analysis.push({ name: 'Strict-Transport-Security', status: 'Fail', currentValue: hsts, remediation: 'HSTS is present but misconfigured. Ensure max-age >= 31536000 and includeSubDomains is set.' });
    }
  } else {
    score -= 20;
    analysis.push({ name: 'Strict-Transport-Security', status: 'Fail', currentValue: 'Missing', remediation: 'Add Strict-Transport-Security header to enforce HTTPS.' });
  }

  // 2. X-Frame-Options & CSP (Clickjacking)
  const xfo = getHeader('x-frame-options');
  const csp = getHeader('content-security-policy');
  
  let xfoSecure = false;
  if (xfo && (xfo.toUpperCase() === 'DENY' || xfo.toUpperCase() === 'SAMEORIGIN')) {
    xfoSecure = true;
  }

  let cspFrameAncestorsSecure = false;
  if (csp && /frame-ancestors\s+[^;]+/.test(csp.toLowerCase())) {
    cspFrameAncestorsSecure = true;
  }

  const isClickjackingVulnerable = !xfoSecure && !cspFrameAncestorsSecure;

  if (xfoSecure) {
    analysis.push({ name: 'X-Frame-Options', status: 'Pass', currentValue: xfo, remediation: 'Properly configured.' });
  } else {
    score -= 10;
    analysis.push({ name: 'X-Frame-Options', status: 'Fail', currentValue: xfo || 'Missing', remediation: 'Set X-Frame-Options to DENY or SAMEORIGIN to prevent Clickjacking.' });
  }

  if (csp) {
    const hasDefault = /default-src\s+[^;]+/.test(csp.toLowerCase());
    if (hasDefault && cspFrameAncestorsSecure) {
      analysis.push({ name: 'Content-Security-Policy', status: 'Pass', currentValue: csp, remediation: 'Properly configured.' });
    } else {
      score -= 10;
      analysis.push({ name: 'Content-Security-Policy', status: 'Fail', currentValue: csp, remediation: 'CSP is present but lacks strict directives (e.g., default-src, frame-ancestors).' });
    }
  } else {
    score -= 20;
    analysis.push({ name: 'Content-Security-Policy', status: 'Fail', currentValue: 'Missing', remediation: 'Implement a strong CSP to mitigate XSS and data injection attacks.' });
  }

  // 4. X-Content-Type-Options
  const xcto = getHeader('x-content-type-options');
  if (xcto && xcto.toLowerCase() === 'nosniff') {
    analysis.push({ name: 'X-Content-Type-Options', status: 'Pass', currentValue: xcto, remediation: 'Properly configured.' });
  } else {
    score -= 10;
    analysis.push({ name: 'X-Content-Type-Options', status: 'Fail', currentValue: xcto || 'Missing', remediation: 'Set to "nosniff" to prevent MIME-sniffing attacks.' });
  }

  // 5. Referrer-Policy
  const rp = getHeader('referrer-policy');
  const secureRp = ['strict-origin-when-cross-origin', 'no-referrer', 'same-origin'];
  if (rp && secureRp.some(val => rp.toLowerCase().includes(val))) {
    analysis.push({ name: 'Referrer-Policy', status: 'Pass', currentValue: rp, remediation: 'Properly configured.' });
  } else {
    score -= 10;
    analysis.push({ name: 'Referrer-Policy', status: 'Fail', currentValue: rp || 'Missing', remediation: 'Set Referrer-Policy to strict-origin-when-cross-origin or no-referrer.' });
  }

  // 6. Permissions-Policy
  const pp = getHeader('permissions-policy');
  if (pp && pp.length > 10) {
    analysis.push({ name: 'Permissions-Policy', status: 'Pass', currentValue: pp, remediation: 'Properly configured.' });
  } else {
    score -= 5;
    analysis.push({ name: 'Permissions-Policy', status: 'Fail', currentValue: pp || 'Missing', remediation: 'Implement Permissions-Policy to restrict browser features.' });
  }

  // Banner Grabbing
  const server = getHeader('server') || 'Unknown';
  const xPoweredBy = getHeader('x-powered-by') || 'Unknown';

  // Calculate Grade
  let grade = 'F';
  if (score >= 90) grade = 'A';
  else if (score >= 80) grade = 'B';
  else if (score >= 70) grade = 'C';
  else if (score >= 50) grade = 'D';

  return {
    analysis,
    grade,
    score: Math.max(0, score),
    isClickjackingVulnerable,
    serverInfo: { server, xPoweredBy }
  };
};
