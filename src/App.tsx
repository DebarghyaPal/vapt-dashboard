import React, { useState, useEffect } from 'react';
import { Shield, ShieldAlert, ShieldCheck, Terminal, AlertTriangle, Globe, Code, Zap, Server, Activity, Search, Cpu, Bug } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { analyzeHeaders } from './lib/analyzer';
import type { ScanResult } from './types';
import { GoogleGenAI } from '@google/genai';

function App() {
  const [url, setUrl] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'scanner' | 'recon' | 'payload'>('scanner');

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    let targetUrl = url;
    if (!/^https?:\/\//i.test(url)) {
      targetUrl = `https://${url}`;
    }

    setIsScanning(true);
    setError('');
    setScanResult(null);

    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl }),
      });

      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('text/html')) {
        throw new Error('Backend API not found. If deployed to Netlify, ensure you linked your GitHub repository so Netlify Functions are built correctly.');
      }

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Scan failed');

      setScanResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="min-h-screen bg-hacker-bg text-gray-300 font-sans selection:bg-hacker-green selection:text-black overflow-x-hidden relative">
      <div className="fixed inset-0 pointer-events-none opacity-5" style={{ backgroundImage: 'linear-gradient(var(--color-hacker-green) 1px, transparent 1px), linear-gradient(90deg, var(--color-hacker-green) 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
      {isScanning && <div className="scan-line"></div>}

      <header className="border-b border-hacker-border bg-hacker-bg/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Terminal className="w-6 h-6 text-hacker-green" />
            <div className="flex flex-col">
              <h1 className="text-xl font-mono font-bold tracking-tight text-white leading-none">
                VAPT<span className="text-hacker-green">_DASHBOARD</span>
              </h1>
              <span className="text-white text-[10px] font-mono leading-none mt-2.5 opacity-70 tracking-widest uppercase">
                an initiative by Debarghya
              </span>
            </div>
          </div>
          <nav className="flex gap-1">
            <TabButton active={activeTab === 'scanner'} onClick={() => setActiveTab('scanner')} icon={<Shield className="w-4 h-4" />}>Scanner</TabButton>
            <TabButton active={activeTab === 'recon'} onClick={() => setActiveTab('recon')} icon={<Globe className="w-4 h-4" />}>Recon</TabButton>
            <TabButton active={activeTab === 'payload'} onClick={() => setActiveTab('payload')} icon={<Code className="w-4 h-4" />}>Payloads</TabButton>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        <AnimatePresence mode="wait">
          {activeTab === 'scanner' && (
            <motion.div key="scanner" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
              <Card>
                <div className="p-6">
                  <h2 className="text-lg font-mono font-semibold text-white mb-4 flex items-center gap-2">
                    <Zap className="w-5 h-5 text-hacker-green" />
                    Target Acquisition
                  </h2>
                  <form onSubmit={handleScan} className="flex gap-3">
                    <div className="relative flex-1">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Globe className="h-5 w-5 text-gray-500" />
                      </div>
                      <input
                        type="text"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="example.com or https://target.com"
                        className="block w-full pl-10 pr-3 py-3 border border-hacker-border rounded-md leading-5 bg-black text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-hacker-green focus:border-hacker-green sm:text-sm font-mono transition-colors"
                        disabled={isScanning}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isScanning || !url}
                      className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-md text-black bg-hacker-green hover:bg-hacker-green-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-hacker-green focus:ring-offset-hacker-bg disabled:opacity-50 disabled:cursor-not-allowed transition-all font-mono uppercase tracking-wider"
                    >
                      {isScanning ? 'Scanning...' : 'Initiate Scan'}
                    </button>
                  </form>
                  {error && (
                    <div className="mt-4 p-3 bg-red-900/20 border border-red-500/50 rounded text-red-400 text-sm flex items-center gap-2 font-mono">
                      <AlertTriangle className="w-4 h-4" />
                      {error}
                    </div>
                  )}
                </div>
              </Card>

              {scanResult && <ScanResults result={scanResult} />}
            </motion.div>
          )}

          {activeTab === 'recon' && (
            <motion.div key="recon" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <ReconDashboard />
            </motion.div>
          )}

          {activeTab === 'payload' && (
            <motion.div key="payload" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <PayloadGenerator />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("bg-hacker-card border border-hacker-border rounded-xl shadow-2xl overflow-hidden", className)}>
      {children}
    </div>
  );
}

function TabButton({ active, onClick, children, icon }: { active: boolean; onClick: () => void; children: React.ReactNode; icon: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors font-mono",
        active ? "bg-hacker-green/10 text-hacker-green" : "text-gray-400 hover:text-gray-200 hover:bg-white/5"
      )}
    >
      {icon}
      {children}
    </button>
  );
}

function ScanResults({ result }: { result: ScanResult }) {
  const { analysis, grade, score, isClickjackingVulnerable, serverInfo } = analyzeHeaders(result.headers);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-1 p-6 flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-hacker-green to-transparent opacity-50"></div>
          <h3 className="text-sm font-mono text-gray-400 uppercase tracking-wider mb-2">Security Grade</h3>
          <div className={cn(
            "text-7xl font-bold font-mono mb-2 drop-shadow-[0_0_15px_rgba(0,255,65,0.3)]",
            grade === 'A' || grade === 'B' ? 'text-hacker-green' : grade === 'C' ? 'text-yellow-400' : 'text-red-500'
          )}>
            {grade}
          </div>
          <div className="text-2xl font-mono text-white">{score}/100</div>
          <div className="mt-4 w-full bg-black rounded-full h-2 overflow-hidden border border-hacker-border">
            <motion.div 
              initial={{ width: 0 }} 
              animate={{ width: `${score}%` }} 
              transition={{ duration: 1, ease: "easeOut" }}
              className={cn("h-full", grade === 'A' || grade === 'B' ? 'bg-hacker-green' : grade === 'C' ? 'bg-yellow-400' : 'bg-red-500')}
            />
          </div>
        </Card>

        <Card className="md:col-span-2 p-6 flex flex-col justify-center">
          <h3 className="text-sm font-mono text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Server className="w-4 h-4" />
            Banner Grabbing (Fingerprinting)
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-black border border-hacker-border rounded p-4">
              <div className="text-xs text-gray-500 font-mono mb-1">Server</div>
              <div className="font-mono text-white truncate" title={serverInfo.server}>{serverInfo.server}</div>
            </div>
            <div className="bg-black border border-hacker-border rounded p-4">
              <div className="text-xs text-gray-500 font-mono mb-1">X-Powered-By</div>
              <div className="font-mono text-white truncate" title={serverInfo.xPoweredBy}>{serverInfo.xPoweredBy}</div>
            </div>
            <div className="bg-black border border-hacker-border rounded p-4 col-span-2">
              <div className="text-xs text-gray-500 font-mono mb-1">Target URL</div>
              <div className="font-mono text-hacker-green truncate">{result.url}</div>
              <div className="text-xs text-gray-500 font-mono mt-2">Status: <span className={result.status < 400 ? 'text-hacker-green' : 'text-red-400'}>{result.status}</span></div>
            </div>
          </div>
        </Card>
      </div>

      <TechStackCVEs headers={result.headers} url={result.url} />

      {isClickjackingVulnerable && (
        <Card className="border-red-500/50 bg-red-950/20">
          <div className="p-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 bg-red-500/20 rounded-lg">
                <ShieldAlert className="w-6 h-6 text-red-500" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-red-400 font-mono mb-1">Clickjacking Headers Missing</h3>
                <p className="text-sm text-gray-300 mb-2">
                  The target is missing strict <code className="bg-black px-1 py-0.5 rounded text-red-300">X-Frame-Options</code> and <code className="bg-black px-1 py-0.5 rounded text-red-300">Content-Security-Policy: frame-ancestors</code> HTTP headers.
                </p>
                <p className="text-xs text-gray-400 italic">
                  Note: If the iframe below fails to load, the site may still be protected by frame-busting JavaScript, HTML meta tags, or browser mixed-content policies (e.g., embedding an HTTP site in this HTTPS dashboard).
                </p>
              </div>
            </div>
            <div className="bg-black border border-red-900/50 rounded-md overflow-hidden relative">
              <div className="absolute top-0 left-0 w-full bg-red-900/80 text-white text-xs font-mono py-1 px-2 z-10 flex justify-between">
                <span>Attacker Controlled Iframe</span>
                <span>Opacity: 0.8 (for demonstration)</span>
              </div>
              <iframe src={result.url} className="w-full h-96 opacity-80 bg-white" sandbox="allow-scripts allow-same-origin" title="Clickjacking PoC"></iframe>
            </div>
          </div>
        </Card>
      )}

      <Card>
        <div className="p-6 border-b border-hacker-border flex justify-between items-center">
          <h3 className="text-lg font-mono font-semibold text-white flex items-center gap-2">
            <Activity className="w-5 h-5 text-hacker-green" />
            Header Analysis Report
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-hacker-border bg-black/50">
                <th className="p-4 text-xs font-mono text-gray-400 uppercase tracking-wider font-semibold">Header Name</th>
                <th className="p-4 text-xs font-mono text-gray-400 uppercase tracking-wider font-semibold">Status</th>
                <th className="p-4 text-xs font-mono text-gray-400 uppercase tracking-wider font-semibold">Current Value</th>
                <th className="p-4 text-xs font-mono text-gray-400 uppercase tracking-wider font-semibold">Remediation Advice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hacker-border">
              {analysis.map((item, i) => (
                <tr key={i} className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-4 font-mono text-sm text-white whitespace-nowrap">{item.name}</td>
                  <td className="p-4">
                    {item.status === 'Pass' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-900/30 text-hacker-green border border-green-900/50">
                        <ShieldCheck className="w-3 h-3" /> Pass
                      </span>
                    ) : item.status === 'Fail' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-900/30 text-red-400 border border-red-900/50">
                        <ShieldAlert className="w-3 h-3" /> Fail
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-900/30 text-blue-400 border border-blue-900/50">
                        <AlertTriangle className="w-3 h-3" /> Info
                      </span>
                    )}
                  </td>
                  <td className="p-4 font-mono text-xs text-gray-400 max-w-xs truncate" title={item.currentValue}>
                    {item.currentValue}
                  </td>
                  <td className="p-4 text-sm text-gray-400">
                    {item.remediation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function TechStackCVEs({ headers, url }: { headers: Record<string, string>, url: string }) {
  const [data, setData] = useState<{technologies: {name: string, version: string}[], cves: {id: string, description: string, severity: string, relatedTech: string}[]}|null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const analyze = async () => {
      try {
        const apiKey = process.env.GEMINI_API_KEY as string;
        if (!apiKey) throw new Error("GEMINI_API_KEY is not set in environment variables.");
        const ai = new GoogleGenAI({ apiKey });
        const prompt = `Analyze these HTTP headers from ${url}: ${JSON.stringify(headers)}. Identify the likely technology stack (server, framework, language) and their versions if possible. Then, list 2-3 known CVEs or common vulnerabilities associated with this specific stack and version. Return ONLY a JSON object with this schema: { "technologies": [{ "name": "tech1", "version": "1.2.3 (or Unknown)" }], "cves": [{ "id": "CVE-XXXX", "description": "...", "severity": "High", "relatedTech": "tech1 v1.2.3" }] }`;
        
        const response = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: prompt,
          config: { responseMimeType: "application/json" }
        });
        
        const result = JSON.parse(response.text || '{}');
        setData(result);
      } catch (e: any) {
        console.error(e);
        setError(e.message || 'Failed to analyze stack');
      } finally {
        setLoading(false);
      }
    };
    analyze();
  }, [headers, url]);

  return (
    <Card>
      <div className="p-6">
        <h3 className="text-lg font-mono font-semibold text-white mb-4 flex items-center gap-2">
          <Cpu className="w-5 h-5 text-hacker-green" />
          Wappalyzer & Retire.js (AI Analysis)
        </h3>
        {loading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-hacker-border rounded w-1/3"></div>
            <div className="h-20 bg-hacker-border/50 rounded w-full"></div>
          </div>
        ) : error ? (
          <div className="p-4 bg-red-950/20 border border-red-900/50 rounded text-red-400 font-mono text-sm">
            {error}
          </div>
        ) : data ? (
          <div className="space-y-6">
            <div>
              <h4 className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-2">Identified Technologies</h4>
              <div className="flex flex-wrap gap-2">
                {data.technologies?.map((tech, i) => (
                  <span key={i} className="px-3 py-1.5 bg-blue-900/30 text-blue-400 border border-blue-900/50 rounded text-xs font-mono flex items-center gap-2">
                    <span className="font-bold">{tech.name}</span>
                    <span className="text-blue-300/70 border-l border-blue-900/50 pl-2">{tech.version}</span>
                  </span>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                <Bug className="w-4 h-4 text-red-500" />
                Associated CVEs & Threats
              </h4>
              <div className="space-y-3">
                {data.cves?.map((cve, i) => (
                  <div key={i} className="bg-black border border-red-900/30 rounded p-3">
                    <div className="flex justify-between items-start mb-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-red-400">{cve.id}</span>
                        <span className="text-[10px] font-mono text-gray-500 bg-white/5 px-1.5 py-0.5 rounded border border-white/10">
                          {cve.relatedTech}
                        </span>
                      </div>
                      <span className={cn("text-[10px] font-mono font-bold px-1.5 py-0.5 rounded", cve.severity.toLowerCase() === 'high' || cve.severity.toLowerCase() === 'critical' ? "bg-red-900/50 text-red-400" : "bg-orange-900/50 text-orange-400")}>
                        {cve.severity}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">{cve.description}</p>
                  </div>
                ))}
                {(!data.cves || data.cves.length === 0) && (
                  <p className="text-xs text-gray-500 font-mono">No specific CVEs identified for this stack.</p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-sm text-red-400 font-mono">Failed to analyze technology stack.</div>
        )}
      </div>
    </Card>
  );
}

function ReconDashboard() {
  return (
    <div className="space-y-6">
      <SubdomainDiscovery />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <NmapConsole />
        <DirbusterConsole />
        <TestSSLConsole />
      </div>
    </div>
  );
}

function TestSSLConsole() {
  const [target, setTarget] = useState('target.com');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);

  const runTestSSL = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setOutput(`Starting testssl.sh simulation on ${target}...\n`);
    try {
      const apiKey = process.env.GEMINI_API_KEY as string;
      if (!apiKey) throw new Error("GEMINI_API_KEY is not set in environment variables.");
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Simulate a complete, full-length testssl.sh terminal output for ${target} exactly as it appears in Kali Linux. DO NOT summarize. Include ALL standard sections: "Testing protocols", "Testing cipher categories" (including exhaustive lists of offered ciphers for each category like NULL, anonymous, export, low, 3DES, High, Strong, etc.), "Testing robust forward secrecy", "Testing server preferences", "Testing server defaults", "Testing HTTP header settings", and "Testing vulnerabilities" (Heartbleed, CCS, Ticketbleed, ROBOT, CRIME, POODLE, LOGJAM, FREAK, DROWN, etc.). Make it look exactly like a real, exhaustive testssl.sh output. You MUST wrap vulnerabilities, weak ciphers, and bad configurations in <span class="text-red-500 font-bold">...</span>, warnings in <span class="text-yellow-400">...</span>, and secure/strong configurations in <span class="text-hacker-green">...</span>. Do not include markdown formatting like \`\`\`, just the raw HTML text.`;
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      setOutput(response.text || 'No output');
    } catch (e: any) {
      setOutput(`Error running simulated testssl.sh: ${e.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="flex flex-col h-[500px] lg:col-span-2">
      <div className="p-4 border-b border-hacker-border flex items-center gap-2 bg-black/30">
        <Shield className="w-4 h-4 text-hacker-green" />
        <h3 className="font-mono text-sm font-semibold text-white uppercase tracking-wider">TestSSL.sh Console</h3>
      </div>
      <div className="p-4 border-b border-hacker-border bg-black/50">
        <form onSubmit={runTestSSL} className="flex gap-2">
          <span className="text-hacker-green font-mono py-2">Target:</span>
          <input
            type="text"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="flex-1 bg-transparent border-none text-gray-300 font-mono focus:outline-none focus:ring-0 sm:text-sm"
            spellCheck={false}
          />
          <button type="submit" disabled={loading} className="px-3 py-1 bg-hacker-border hover:bg-gray-700 text-white font-mono text-xs rounded transition-colors disabled:opacity-50">
            Analyze
          </button>
        </form>
      </div>
      <div className="flex-1 p-4 bg-black overflow-y-auto">
        <pre 
          className="font-mono text-xs text-gray-400 whitespace-pre-wrap break-all"
          dangerouslySetInnerHTML={{ __html: output }}
        />
      </div>
    </Card>
  );
}

function SubdomainDiscovery() {
  const [domain, setDomain] = useState('');
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [subdomains, setSubdomains] = useState<string[]>([]);

  const handleDiscover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domain) return;
    setIsDiscovering(true);
    setSubdomains([]);
    
    try {
      const res = await fetch('/api/subdomains', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain }),
      });
      const data = await res.json();
      if (res.ok) {
        setTimeout(() => {
          setSubdomains(data);
          setIsDiscovering(false);
        }, 1500);
      } else {
        setIsDiscovering(false);
      }
    } catch (e) {
      setIsDiscovering(false);
    }
  };

  return (
    <Card>
      <div className="p-6">
        <h2 className="text-lg font-mono font-semibold text-white mb-4 flex items-center gap-2">
          <Globe className="w-5 h-5 text-hacker-green" />
          Automated Subdomain Discovery
        </h2>
        <p className="text-sm text-gray-400 mb-6">Enumerate subdomains using passive OSINT sources.</p>
        
        <form onSubmit={handleDiscover} className="flex gap-3 mb-8">
          <input
            type="text"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="target.com"
            className="block w-full px-3 py-2 border border-hacker-border rounded-md bg-black text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-hacker-green font-mono sm:text-sm"
          />
          <button
            type="submit"
            disabled={isDiscovering || !domain}
            className="px-4 py-2 border border-hacker-green text-hacker-green rounded-md hover:bg-hacker-green/10 font-mono text-sm disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {isDiscovering ? 'Enumerating...' : 'Discover'}
          </button>
        </form>

        {isDiscovering && (
          <div className="space-y-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-8 bg-hacker-border/50 rounded animate-pulse"></div>
            ))}
          </div>
        )}

        {subdomains.length > 0 && (
          <div className="bg-black border border-hacker-border rounded-md overflow-hidden">
            <div className="bg-hacker-border/30 px-4 py-2 text-xs font-mono text-gray-400 border-b border-hacker-border flex justify-between">
              <span>Discovered Hosts</span>
              <span className="text-hacker-green">{subdomains.length} found</span>
            </div>
            <ul className="divide-y divide-hacker-border max-h-64 overflow-y-auto">
              {subdomains.map((sub, i) => (
                <li key={i} className="px-4 py-2 font-mono text-sm text-gray-300 hover:bg-white/5 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-hacker-green"></span>
                  {sub}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </Card>
  );
}

function NmapConsole() {
  const [command, setCommand] = useState('nmap -sV -p- target.com');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);

  const runNmap = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setOutput(`Starting Nmap 7.93 ( https://nmap.org ) at ${new Date().toUTCString()}\n...`);
    try {
      const apiKey = process.env.GEMINI_API_KEY as string;
      if (!apiKey) throw new Error("GEMINI_API_KEY is not set in environment variables.");
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Simulate the raw terminal output of the following nmap command on a typical web server: ${command}. Make it look exactly like real nmap output. You MUST wrap open ports, vulnerabilities, or critical findings in <span class="text-red-500 font-bold">...</span>, warnings in <span class="text-yellow-400">...</span>, and safe/standard info in <span class="text-hacker-green">...</span>. Do not include markdown formatting like \`\`\`, just the raw HTML text.`;
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      setOutput(response.text || 'No output');
    } catch (e: any) {
      setOutput(`Error running simulated nmap: ${e.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="flex flex-col h-[500px]">
      <div className="p-4 border-b border-hacker-border flex items-center gap-2 bg-black/30">
        <Terminal className="w-4 h-4 text-hacker-green" />
        <h3 className="font-mono text-sm font-semibold text-white uppercase tracking-wider">Nmap Console</h3>
      </div>
      <div className="p-4 border-b border-hacker-border bg-black/50">
        <form onSubmit={runNmap} className="flex gap-2">
          <span className="text-hacker-green font-mono py-2">root@vapt:~#</span>
          <input
            type="text"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            className="flex-1 bg-transparent border-none text-gray-300 font-mono focus:outline-none focus:ring-0 sm:text-sm"
            spellCheck={false}
          />
          <button type="submit" disabled={loading} className="px-3 py-1 bg-hacker-border hover:bg-gray-700 text-white font-mono text-xs rounded transition-colors disabled:opacity-50">
            Run
          </button>
        </form>
      </div>
      <div className="flex-1 p-4 bg-black overflow-y-auto">
        <pre 
          className="font-mono text-xs text-gray-400 whitespace-pre-wrap break-all"
          dangerouslySetInnerHTML={{ __html: output }}
        />
      </div>
    </Card>
  );
}

function DirbusterConsole() {
  const [target, setTarget] = useState('target.com');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);

  const runDirbuster = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setOutput(`Starting DirBuster / Gobuster simulation on ${target}\n...`);
    try {
      const apiKey = process.env.GEMINI_API_KEY as string;
      if (!apiKey) throw new Error("GEMINI_API_KEY is not set in environment variables.");
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Simulate a dirbuster/gobuster terminal output for ${target}. Include common directories (200 OK, 301 Redirect, 403 Forbidden), some LFI/RFI vulnerable endpoints (e.g., /includes/view.php?file=), and admin panels. Make it look exactly like real gobuster output. You MUST wrap 200 OK in <span class="text-hacker-green">...</span>, 403 Forbidden/301 Redirect in <span class="text-yellow-400">...</span>, and LFI/RFI/Admin endpoints in <span class="text-red-500 font-bold">...</span>. Do not include markdown formatting like \`\`\`, just the raw HTML text.`;
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      setOutput(response.text || 'No output');
    } catch (e: any) {
      setOutput(`Error running simulated dirbuster: ${e.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="flex flex-col h-[500px]">
      <div className="p-4 border-b border-hacker-border flex items-center gap-2 bg-black/30">
        <Search className="w-4 h-4 text-hacker-green" />
        <h3 className="font-mono text-sm font-semibold text-white uppercase tracking-wider">Dirbuster Console</h3>
      </div>
      <div className="p-4 border-b border-hacker-border bg-black/50">
        <form onSubmit={runDirbuster} className="flex gap-2">
          <span className="text-hacker-green font-mono py-2">Target:</span>
          <input
            type="text"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="flex-1 bg-transparent border-none text-gray-300 font-mono focus:outline-none focus:ring-0 sm:text-sm"
            spellCheck={false}
          />
          <button type="submit" disabled={loading} className="px-3 py-1 bg-hacker-border hover:bg-gray-700 text-white font-mono text-xs rounded transition-colors disabled:opacity-50">
            Fuzz
          </button>
        </form>
      </div>
      <div className="flex-1 p-4 bg-black overflow-y-auto">
        <pre 
          className="font-mono text-xs text-gray-400 whitespace-pre-wrap break-all"
          dangerouslySetInnerHTML={{ __html: output }}
        />
      </div>
    </Card>
  );
}

function PayloadGenerator() {
  const [activeSubTab, setActiveSubTab] = useState<'encode' | 'generate'>('generate');

  return (
    <Card>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-mono font-semibold text-white flex items-center gap-2">
            <Code className="w-5 h-5 text-hacker-green" />
            Payload Studio
          </h2>
          <div className="flex gap-2 p-1 bg-black rounded-md border border-hacker-border">
            <button onClick={() => setActiveSubTab('generate')} className={cn("px-3 py-1 text-xs font-mono rounded transition-colors", activeSubTab === 'generate' ? "bg-hacker-border text-white" : "text-gray-500 hover:text-gray-300")}>AI Generator</button>
            <button onClick={() => setActiveSubTab('encode')} className={cn("px-3 py-1 text-xs font-mono rounded transition-colors", activeSubTab === 'encode' ? "bg-hacker-border text-white" : "text-gray-500 hover:text-gray-300")}>Encoder/Decoder</button>
          </div>
        </div>
        
        {activeSubTab === 'generate' ? <AIPayloadGenerator /> : <EncoderDecoder />}
      </div>
    </Card>
  );
}

function AIPayloadGenerator() {
  const [prompt, setPrompt] = useState('Generate a polyglot XSS payload that bypasses basic WAFs');
  const [output, setOutput] = useState<{payload: string, description: string} | null>(null);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const apiKey = process.env.GEMINI_API_KEY as string;
      if (!apiKey) throw new Error("GEMINI_API_KEY is not set in environment variables.");
      const ai = new GoogleGenAI({ apiKey });
      const aiPrompt = `You are an expert penetration tester. Generate a payload for: ${prompt}. Return ONLY a JSON object with this schema: { "payload": "the actual payload string", "description": "brief explanation of how it works" }`;
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: aiPrompt,
        config: { responseMimeType: "application/json" }
      });
      const result = JSON.parse(response.text || '{}');
      setOutput(result);
    } catch (e: any) {
      setOutput({ payload: 'Error', description: `Failed to generate payload: ${e.message || 'Unknown error'}` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="flex-1 p-3 bg-black border border-hacker-border rounded-md text-gray-300 font-mono text-sm focus:outline-none focus:border-hacker-green"
          placeholder="Describe the payload you need..."
        />
        <button 
          onClick={generate}
          disabled={loading}
          className="px-6 py-3 bg-hacker-green hover:bg-hacker-green-dark text-black font-mono font-bold text-sm rounded-md transition-colors disabled:opacity-50"
        >
          {loading ? 'Generating...' : 'Generate'}
        </button>
      </div>
      
      {output && (
        <div className="space-y-4 mt-6">
          <div>
            <div className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-2">Generated Payload</div>
            <div className="p-4 bg-black border border-hacker-border rounded-md relative group">
              <code className="text-hacker-green font-mono text-sm break-all">{output.payload}</code>
              <button 
                onClick={() => navigator.clipboard.writeText(output.payload)}
                className="absolute top-2 right-2 p-1.5 bg-hacker-border rounded text-gray-400 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                title="Copy to clipboard"
              >
                Copy
              </button>
            </div>
          </div>
          <div>
            <div className="text-xs font-mono text-gray-500 uppercase tracking-wider mb-2">Description</div>
            <div className="p-4 bg-black/50 border border-hacker-border rounded-md">
              <p className="text-gray-400 text-sm font-mono">{output.description}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EncoderDecoder() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [format, setFormat] = useState<'base64' | 'url' | 'hex' | 'jwt'>('base64');

  const processPayload = () => {
    try {
      let result = '';
      if (mode === 'encode') {
        if (format === 'base64') result = btoa(input);
        if (format === 'url') result = encodeURIComponent(input);
        if (format === 'hex') result = Array.from(input).map((c: string) => c.charCodeAt(0).toString(16).padStart(2, '0')).join('');
        if (format === 'jwt') {
          const parsed = JSON.parse(input);
          const b64uEncode = (str: string) => btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
          const headerStr = b64uEncode(JSON.stringify(parsed.header || {}));
          const payloadStr = b64uEncode(JSON.stringify(parsed.payload || {}));
          const signature = parsed.signature || '';
          result = `${headerStr}.${payloadStr}.${signature}`;
        }
      } else {
        if (format === 'base64') result = atob(input);
        if (format === 'url') result = decodeURIComponent(input);
        if (format === 'hex') {
          const hexes = input.match(/.{1,2}/g) || [];
          result = hexes.map(h => String.fromCharCode(parseInt(h, 16))).join('');
        }
        if (format === 'jwt') {
          const parts = input.split('.');
          if (parts.length !== 3) throw new Error('Invalid JWT format');
          const b64uDecode = (str: string) => atob(str.replace(/-/g, '+').replace(/_/g, '/'));
          const header = JSON.parse(b64uDecode(parts[0]));
          const payload = JSON.parse(b64uDecode(parts[1]));
          result = JSON.stringify({ header, payload, signature: parts[2] }, null, 2);
        }
      }
      setOutput(result);
    } catch (e) {
      setOutput('Error processing payload. Invalid input for selected format.');
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-4">
        <div className="flex gap-2 p-1 bg-black rounded-md border border-hacker-border w-fit">
          <button onClick={() => setMode('encode')} className={cn("px-3 py-1 text-xs font-mono rounded", mode === 'encode' ? "bg-hacker-border text-white" : "text-gray-500 hover:text-gray-300")}>Encode</button>
          <button onClick={() => setMode('decode')} className={cn("px-3 py-1 text-xs font-mono rounded", mode === 'decode' ? "bg-hacker-border text-white" : "text-gray-500 hover:text-gray-300")}>Decode</button>
        </div>

        <div className="flex gap-2">
          {['base64', 'url', 'hex', 'jwt'].map(f => (
            <button 
              key={f} 
              onClick={() => setFormat(f as any)}
              className={cn("px-3 py-1.5 text-xs font-mono rounded border transition-colors", format === f ? "border-hacker-green text-hacker-green bg-hacker-green/10" : "border-hacker-border text-gray-400 hover:border-gray-500")}
            >
              {f.toUpperCase()}
            </button>
          ))}
        </div>

        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={format === 'jwt' ? (mode === 'encode' ? '{"header": {"alg":"HS256"}, "payload": {"sub":"123"}, "signature": "..."}' : 'eyJhbGci...') : `Enter text to ${mode}... (e.g., <script>alert(1)</script>)`}
          className="w-full h-[600px] p-3 bg-black border border-hacker-border rounded-md text-gray-300 font-mono text-sm focus:outline-none focus:border-hacker-green resize-none"
        />
        
        <button 
          onClick={processPayload}
          className="w-full py-2 bg-hacker-border hover:bg-gray-700 text-white font-mono text-sm rounded-md transition-colors"
        >
          Execute
        </button>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-mono text-gray-500 uppercase tracking-wider">Output</div>
        <textarea
          value={output}
          readOnly
          className="w-full h-[692px] p-3 bg-black border border-hacker-border rounded-md text-hacker-green font-mono text-sm focus:outline-none resize-none"
        />
      </div>
    </div>
  );
}

export default App;
