import React from 'react';
import { BookOpen, Key, Upload, Globe, MessageSquare } from 'lucide-react';
import { TokenConfig } from '../types';
import TokenConfigPanel from './TokenConfig';

interface HomeProps {
  setActiveTab: (tab: any) => void;
  tokenConfig: TokenConfig;
  setTokenConfig: (newConfig: TokenConfig) => void;
  validateToken: () => Promise<boolean>;
  isValidating: boolean;
  isValid: boolean | null;
}

export default function Home({ setActiveTab, tokenConfig, setTokenConfig, validateToken, isValidating, isValid }: HomeProps) {
  return (
    <div className="space-y-8 animate-fade-in font-sans">
      <div className="bg-white border-2 border-slate-200 rounded-2xl p-8 shadow-sm space-y-4">
        <h2 className="font-sans font-black text-slate-900 text-2xl tracking-tight uppercase">Welcome to PaperPusher</h2>
        <p className="text-sm text-slate-600 leading-relaxed font-semibold">
          PaperPusher is an automated full-stack platform designed to simplify your research dissemination. 
          Upload your PDF research papers, and our Gemini-powered engine will automatically extract 
          metadata and distribute your work across Zenodo, Figshare, GitHub, Blogger, Substack, LinkedIn, Facebook, X (Twitter), ResearchGate, Academia.edu, Medium, ORCID, Bluesky, Mastodon, and Reddit in one click.
        </p>
      </div>

      <TokenConfigPanel 
        config={tokenConfig}
        onChange={setTokenConfig}
        onValidate={validateToken}
        isValidating={isValidating}
        isValid={isValid}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-indigo-50 border-2 border-indigo-100 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-sans font-black text-indigo-950 text-base flex items-center gap-2">
            <BookOpen className="w-5 h-5" /> Getting Started
          </h3>
          <p className="text-xs text-indigo-900 leading-relaxed">
            Configure your API tokens in the API Settings panel above.
            Once configured, simply upload your PDF in the Uploader tab to start distributing your research.
          </p>
        </div>

        <div className="bg-emerald-50 border-2 border-emerald-100 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-sans font-black text-emerald-950 text-base flex items-center gap-2">
            <MessageSquare className="w-5 h-5" /> Frequently Asked Questions
          </h3>
          <ul className="text-xs text-emerald-900 leading-relaxed space-y-2 list-disc pl-4">
            <li>Does this create a new repo for each paper? Yes, every paper triggers a new dedicated repository.</li>
            <li>Can I edit metadata after publishing? Yes, Zenodo and other platforms allow post-publication edits.</li>
            <li>Are my documents stored on PaperPusher? No, we act as a secure processor; no files are kept.</li>
            <li>What platforms are supported? Zenodo, Figshare, GitHub, Blogger, Substack, LinkedIn, Facebook, X (Twitter), ResearchGate, Academia.edu, Medium, ORCID, Bluesky, Mastodon, and Reddit.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
