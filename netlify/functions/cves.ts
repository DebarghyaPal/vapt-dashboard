import { Handler } from '@netlify/functions';

export const handler: Handler = async () => {
  return {
    statusCode: 200,
    body: JSON.stringify([
      { id: "CVE-2024-3094", description: "Malicious code discovered in the upstream tarballs of xz, starting with version 5.6.0.", score: 10.0, date: "2024-03-29" },
      { id: "CVE-2024-21626", description: "runc container breakout vulnerability allowing host filesystem access.", score: 8.6, date: "2024-01-31" },
      { id: "CVE-2023-4863", description: "Heap buffer overflow in libwebp allowing arbitrary code execution.", score: 8.8, date: "2023-09-12" },
      { id: "CVE-2023-38408", description: "Remote code execution in OpenSSH's forwarded ssh-agent.", score: 9.8, date: "2023-07-19" },
      { id: "CVE-2024-27198", description: "Authentication bypass in JetBrains TeamCity allowing RCE.", score: 9.8, date: "2024-03-04" },
    ]),
  };
};
