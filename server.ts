import express from "express";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.post("/api/scan", async (req, res) => {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    try {
      // Basic SSRF protection: only allow http/https
      const parsedUrl = new URL(url);
      if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
        return res.status(400).json({ error: "Invalid protocol. Use http:// or https://" });
      }

      const response = await fetch(url, {
        method: "GET",
        redirect: "follow",
        signal: AbortSignal.timeout(15000), // 15 second timeout
      });

      const headers: Record<string, string> = {};
      response.headers.forEach((value, key) => {
        headers[key.toLowerCase()] = value;
      });

      res.json({
        url: response.url,
        status: response.status,
        headers,
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to scan URL" });
    }
  });

  app.get("/api/cves", (req, res) => {
    // Mock CVE data for Live Vulnerability Feed
    res.json([
      { id: "CVE-2024-3094", description: "Malicious code discovered in the upstream tarballs of xz, starting with version 5.6.0.", score: 10.0, date: "2024-03-29" },
      { id: "CVE-2024-21626", description: "runc container breakout vulnerability allowing host filesystem access.", score: 8.6, date: "2024-01-31" },
      { id: "CVE-2023-4863", description: "Heap buffer overflow in libwebp allowing arbitrary code execution.", score: 8.8, date: "2023-09-12" },
      { id: "CVE-2023-38408", description: "Remote code execution in OpenSSH's forwarded ssh-agent.", score: 9.8, date: "2023-07-19" },
      { id: "CVE-2024-27198", description: "Authentication bypass in JetBrains TeamCity allowing RCE.", score: 9.8, date: "2024-03-04" },
    ]);
  });

  app.post("/api/subdomains", (req, res) => {
    const { domain } = req.body;
    if (!domain) return res.status(400).json({ error: "Domain required" });
    
    try {
      let base = domain;
      if (domain.startsWith('http')) {
        base = new URL(domain).hostname;
      }
      // Remove www. if present
      base = base.replace(/^www\./, '');

      // Mock subdomains
      res.json([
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
      ]);
    } catch (e) {
      res.status(400).json({ error: "Invalid domain format" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
