import React, { useState } from 'react';
import { 
  BookOpen, HelpCircle, Upload, CheckCircle2, FileText, Key, Info, 
  Globe, ShieldCheck, Layers, Link, ExternalLink, Bot, Sparkles, ChevronDown, ChevronUp
} from 'lucide-react';

interface FAQItem {
  q: string;
  a: string | React.ReactNode;
}

export default function ZenodoGuide() {
  const [activeSubTab, setActiveSubTab] = useState<'app' | 'zenodo' | 'faq'>('app');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const toggleFaq = (index: number) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  const appSteps = [
    {
      title: "1. Paste API Access Token",
      desc: "Navigate to the API Settings tab. Choose 'Sandbox' (highly recommended for testing) or 'Production'. Paste your Personal Access Token, then click 'Validate Token' to verify your connection.",
      icon: <Key className="w-5 h-5 text-indigo-600" />
    },
    {
      title: "2. Upload PDF or Drop File",
      desc: "Go to the AI PDF Uploader. Drag and drop your academic paper, research report, or slide deck in PDF format. Our app will immediately trigger a background review process.",
      icon: <Upload className="w-5 h-5 text-indigo-600" />
    },
    {
      title: "3. Verify AI Extracted Metadata",
      desc: "Powered by Gemini 3.5, ZenUploader scans your document to automatically extract title, description/abstract, publication date, authors with affiliations, keywords, alternate identifiers, references, and journal/conference details.",
      icon: <Bot className="w-5 h-5 text-indigo-600" />
    },
    {
      title: "4. Create or Publish on Zenodo",
      desc: "Review and refine any of the pre-filled fields. Once satisfied, click 'Upload to Zenodo'. You can upload as a Draft (safest, allows final review on Zenodo's web portal) or Publish instantly with a DOI.",
      icon: <CheckCircle2 className="w-5 h-5 text-indigo-600" />
    }
  ];

  const zenodoFeatures = [
    {
      title: "Permanent Storage",
      desc: "All files and core metadata published on the production server are permanently preserved and cannot be deleted, ensuring long-term research reproducibility.",
      badge: "Crucial Rule"
    },
    {
      title: "Digital Object Identifiers (DOIs)",
      desc: "Once a record is published on the live production server, a standard citable DOI is minted. The files and core metadata are permanently preserved and cannot be deleted.",
      badge: "Citable"
    },
    {
      title: "CERN Infrastructure",
      desc: "Zenodo is hosted by CERN (the European Organization for Nuclear Research) as part of the OpenAIRE project. All data is backed up on secure global distributed storage architectures.",
      badge: "Infrastructure"
    },
    {
      title: "Open Access & Compliance",
      desc: "Complies with mandates of major funding bodies worldwide (e.g. European Commission, NIH, NSF). Easily add funding grants or administrative project numbers.",
      badge: "Compliance"
    }
  ];

  const faqs: FAQItem[] = [
    {
      q: "Where can I find the official ZenUploader support group?",
      a: (
        <div className="space-y-2">
          <p>You can join our community, ask questions, report bugs, share feedback, and discuss new feature suggestions in the official support group:</p>
          <p className="mt-1 font-bold">
            <a 
              href="https://groups.google.com/g/zenuploader" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="inline-flex items-center gap-1 text-indigo-600 hover:underline font-extrabold"
            >
              Google Groups - ZenUploader Community <ExternalLink className="w-4 h-4" />
            </a>
          </p>
        </div>
      )
    },
    {
      q: "Where do I find my Zenodo Personal Access Token?",
      a: (
        <div className="space-y-2">
          <p>You can generate a token in your Zenodo account settings:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Go to <a href="https://zenodo.org/account/settings/applications/tokens/new/" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline font-bold inline-flex items-center gap-0.5">zenodo.org <ExternalLink className="w-3 h-3" /></a></li>
            <li>Make sure to select the following scopes: <code className="bg-slate-100 px-1.5 py-0.5 rounded text-[11px] font-mono font-bold text-slate-800">deposit:write</code> and <code className="bg-slate-100 px-1.5 py-0.5 rounded text-[11px] font-mono font-bold text-slate-800">deposit:actions</code>.</li>
          </ul>
        </div>
      )
    },
    {
      q: "Can I edit metadata after publishing on Zenodo?",
      a: "Yes. Zenodo allows you to edit deposition metadata (such as authors, journal pages, keywords, description) even after publication. However, you cannot delete or change the uploaded files. To change the files, you must create a new version of the deposition, which will get a new DOI while linked to the same parent concept."
    },
    {
      q: "What file size limits apply to Zenodo?",
      a: "Zenodo supports files up to 50 GB per upload by default. If your research involves larger datasets, you can contact the Zenodo support team directly to request a storage quota increase."
    },
    {
      q: "Is ZenUploader storing my research documents?",
      a: "No. ZenUploader acts as a secure intermediary processor. Your uploaded PDF is analyzed server-side via the Gemini API, and files are streamed directly into your designated Zenodo account using your personal API tokens. No files are permanently saved or cached on this app's storage."
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in font-sans" id="guide-panel-container">
      {/* Sub-navigation Tabs */}
      <div className="flex border-b-2 border-slate-200 gap-1.5 bg-white p-2 rounded-2xl shadow-sm">
        <button
          type="button"
          onClick={() => setActiveSubTab('app')}
          className={`flex-1 sm:flex-initial py-2.5 px-5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'app'
              ? 'bg-slate-900 text-white'
              : 'text-slate-650 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          ZenUploader App Guide
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('zenodo')}
          className={`flex-1 sm:flex-initial py-2.5 px-5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'zenodo'
              ? 'bg-slate-900 text-white'
              : 'text-slate-650 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Globe className="w-4 h-4" />
          Zenodo Platform Guide
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('faq')}
          className={`flex-1 sm:flex-initial py-2.5 px-5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeSubTab === 'faq'
              ? 'bg-slate-900 text-white'
              : 'text-slate-650 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          FAQs & Tips
        </button>
      </div>

      {/* App Guide Section */}
      {activeSubTab === 'app' && (
        <div className="space-y-6">
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-sans font-black text-slate-900 text-base">
                  What is ZenUploader?
                </h3>
                <p className="text-xs text-slate-500 font-semibold mt-0.5">
                   An AI-accelerated smart bridge to help researchers catalog, prepare, and draft scientific uploads instantly.
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed font-semibold">
              Preparing research papers for repository deposition is historically manual and error-prone. Scholars spend hours copy-pasting titles, abstracts, keyword tags, bibliography citations, and contributor details. 
              <strong className="text-slate-900 ml-1">ZenUploader automates this</strong> by combining the state-of-the-art **Gemini 3.5 Metareader** with direct Zenodo REST endpoints.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {appSteps.map((step, idx) => (
              <div key={idx} className="bg-white border-2 border-slate-200 rounded-2xl p-5 shadow-sm space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                      {step.icon}
                    </div>
                    <h4 className="font-sans font-bold text-slate-800 text-xs uppercase tracking-wider">
                      {step.title}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Tips for better metadata extraction */}
          <div className="bg-slate-900 text-slate-300 border-2 border-slate-950 rounded-2xl p-6 space-y-4">
            <h4 className="font-sans font-black text-white text-xs uppercase tracking-wider flex items-center gap-2">
              <Info className="w-5 h-5 text-indigo-400" />
              Pro Tips for Flawless Extraction
            </h4>
            <ul className="space-y-2.5 text-xs font-semibold">
              <li className="flex items-start gap-2.5">
                <span className="text-indigo-400 mt-0.5">•</span>
                <span>Ensure the first page contains clear, standardized metadata (title, author list, affiliations, and an abstract).</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-indigo-400 mt-0.5">•</span>
                <span>Wait for the Metareader to completely finish parsing before modifying fields. The AI results will seamlessly autofill the form.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-indigo-400 mt-0.5">•</span>
                <span>Always verify structured records like <strong className="text-white">ORCID iDs</strong> or <strong className="text-white">citation lists</strong> before submitting to Zenodo.</span>
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Zenodo Platform Guide Section */}
      {activeSubTab === 'zenodo' && (
        <div className="space-y-6">
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                <Globe className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-sans font-black text-slate-900 text-base">
                  What is Zenodo?
                </h3>
                <p className="text-xs text-slate-500 font-semibold mt-0.5">
                  The world's premier open-science research repository.
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed font-semibold">
              Zenodo is an open-access general-purpose repository developed under the European OpenAIRE program and operated by CERN. It allows researchers to deposit research papers, data sets, research software, reports, and any other research-related digital artifacts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {zenodoFeatures.map((feat, idx) => (
              <div key={idx} className="bg-white border-2 border-slate-200 rounded-2xl p-5 shadow-sm space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg uppercase tracking-wider">
                    {feat.badge}
                  </span>
                </div>
                <h4 className="font-sans font-bold text-slate-800 text-sm">
                  {feat.title}
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                  {feat.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Step-by-Step PAT configuration guide */}
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <h4 className="font-sans font-black text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
              <Key className="w-5 h-5 text-indigo-600" />
              How to Acquire your Personal Access Token
            </h4>
            <div className="space-y-3.5 text-xs font-semibold text-slate-600">
              <div className="flex gap-3">
                <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-slate-800 font-black text-[10px] shrink-0">1</span>
                <div>
                  <p className="text-slate-800 font-bold">Sign up or Log in</p>
                  <p className="mt-0.5">Go to <a href="https://zenodo.org" target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline">zenodo.org</a> and log in.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-slate-800 font-black text-[10px] shrink-0">2</span>
                <div>
                  <p className="text-slate-800 font-bold">Go to Applications Settings</p>
                  <p className="mt-0.5">Click your user profile name in the upper-right dropdown, then select <strong className="text-slate-800">Settings</strong>. On the sidebar menu, click <strong className="text-slate-800">Applications</strong> and find the <strong className="text-slate-800">Personal access tokens</strong> section.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-slate-800 font-black text-[10px] shrink-0">3</span>
                <div>
                  <p className="text-slate-800 font-bold">Generate New Token</p>
                  <p className="mt-0.5">Click <strong className="text-slate-800">Generate new token</strong>. Enter a descriptive name like 'ZenUploader AI Link', select <code className="bg-slate-100 px-1 py-0.5 rounded text-[10px] font-mono font-bold text-slate-700">deposit:write</code> and <code className="bg-slate-100 px-1 py-0.5 rounded text-[10px] font-mono font-bold text-slate-700">deposit:actions</code>, then click <strong className="text-slate-800">Generate</strong>.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-slate-800 font-black text-[10px] shrink-0">4</span>
                <div>
                  <p className="text-slate-800 font-bold">Copy Token Immediately</p>
                  <p className="mt-0.5 text-rose-600 font-bold">CRITICAL: Copy your secret token code right away. Zenodo will hide it forever once you close the screen!</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Expandable FAQ Section */}
      {activeSubTab === 'faq' && (
        <div className="space-y-4">
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-5 shadow-sm">
            <h3 className="font-sans font-black text-slate-900 text-sm uppercase tracking-wide mb-1.5">
              FAQs & Troubleshooting
            </h3>
            <p className="text-xs text-slate-500 font-semibold leading-relaxed">
              Find instant solutions to the most common questions and operational issues.
            </p>
          </div>

          <div className="bg-indigo-50 border-2 border-indigo-150 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="font-sans font-extrabold text-indigo-950 text-xs sm:text-sm flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-indigo-600" />
                Need more help or have custom ideas?
              </h4>
              <p className="text-[11px] text-indigo-750 font-semibold leading-relaxed">
                Join our official support group! Ask questions directly to other researchers and the core development team.
              </p>
            </div>
            <a
              href="https://groups.google.com/g/zenuploader"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs py-2.5 px-4 rounded-xl transition-all inline-flex items-center gap-1.5 shadow-md shadow-indigo-600/15 cursor-pointer whitespace-nowrap self-start sm:self-center"
            >
              Visit Support Group
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="space-y-3" id="faq-accordions">
            {faqs.map((faq, idx) => (
              <div key={idx} className="bg-white border-2 border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-4 text-left flex justify-between items-center font-sans font-extrabold text-slate-800 text-xs sm:text-sm hover:bg-slate-55/40 cursor-pointer select-none transition-all"
                >
                  <span className="pr-4">{faq.q}</span>
                  {expandedFaq === idx ? (
                    <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                </button>
                {expandedFaq === idx && (
                  <div className="px-5 pb-5 pt-1 text-xs text-slate-650 leading-relaxed font-semibold border-t border-slate-100 bg-slate-50/30">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
