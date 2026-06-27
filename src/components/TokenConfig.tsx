import React, { useState } from 'react';
import { Key, ShieldAlert, CheckCircle, AlertTriangle, ExternalLink, RefreshCw, Sparkles, Globe } from 'lucide-react';
import { TokenConfig } from '../types';

interface TokenConfigProps {
  config: TokenConfig;
  onChange: (newConfig: TokenConfig) => void;
  onValidate: () => Promise<boolean>;
  isValidating: boolean;
  isValid: boolean | null;
}

export default function TokenConfigPanel({
  config,
  onChange,
  onValidate,
  isValidating,
  isValid,
}: TokenConfigProps) {
  const [showTokens, setShowTokens] = useState(false);

  const handleEnvChange = (env: 'sandbox' | 'production') => {
    onChange({ ...config, activeEnv: env });
  };

  const handleTokenChange = (env: 'sandbox' | 'production', val: string) => {
    onChange({
      ...config,
      [env === 'sandbox' ? 'sandboxToken' : 'productionToken']: val.trim(),
    });
  };

  const handleGeminiKeyChange = (val: string) => {
    onChange({
      ...config,
      geminiApiKey: val.trim(),
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="token-config-panel">
      {/* Bento Card 1: Token Configuration Form (col-span-7) */}
      <div className="lg:col-span-7 bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between space-y-6">
        <div className="space-y-6">
          <div className="pb-4 border-b border-slate-100">
            <h2 className="font-sans font-extrabold text-slate-900 text-lg flex items-center gap-2">
              <Key className="w-5.5 h-5.5 text-indigo-600" />
              API Access Tokens
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Configure your personal access tokens for all integrated research platforms.
            </p>
          </div>

          {/* Token Inputs */}
          <div className="space-y-4">
            {/* Zenodo Token Input */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  Zenodo Personal Access Token
                  <span className="text-[10px] text-amber-600 font-normal">(Required for deposition records)</span>
                </label>
                <a
                  href="https://zenodo.org/account/settings/applications/tokens/new/"
                  target="_blank"
                  referrerPolicy="no-referrer"
                  className="text-[11px] text-amber-700 hover:underline flex items-center gap-0.5 font-bold"
                >
                  Get Token <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <input
                type={showTokens ? 'text' : 'password'}
                id="production-token-input"
                value={config.productionToken}
                onChange={(e) => handleTokenChange('production', e.target.value)}
                placeholder="e.g. zenodo_pat_..."
                className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-colors"
              />
            </div>
            
            {/* Figshare Token Input */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  Figshare API Token
                  <span className="text-[10px] text-indigo-600 font-normal">(Required for Figshare uploads)</span>
                </label>
                <a
                  href="https://figshare.com/account/applications"
                  target="_blank"
                  referrerPolicy="no-referrer"
                  className="text-[11px] text-indigo-700 hover:underline flex items-center gap-0.5 font-bold"
                >
                  Get Token <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <input
                type={showTokens ? 'text' : 'password'}
                id="figshare-token-input"
                value={config.figshareToken}
                onChange={(e) => onChange({...config, figshareToken: e.target.value})}
                placeholder="e.g. figshare_..."
                className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Internet Archive Token Input */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  Internet Archive (S3) Access Key
                  <span className="text-[10px] text-emerald-600 font-normal">(Required for archive.org uploads)</span>
                </label>
                <a
                  href="https://archive.org/account/s3.php"
                  target="_blank"
                  referrerPolicy="no-referrer"
                  className="text-[11px] text-emerald-700 hover:underline flex items-center gap-0.5 font-bold"
                >
                  Get Keys <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <input
                type={showTokens ? 'text' : 'password'}
                id="archive-org-token-input"
                value={config.archiveOrgToken}
                onChange={(e) => onChange({...config, archiveOrgToken: e.target.value})}
                placeholder="e.g. ia_access_key..."
                className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors"
              />
            </div>

            {/* GitHub Token Input */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  GitHub Personal Access Token
                </label>
                <a
                  href="https://github.com/settings/tokens"
                  target="_blank"
                  referrerPolicy="no-referrer"
                  className="text-[11px] text-indigo-700 hover:underline flex items-center gap-0.5 font-bold"
                >
                  Get Token <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <input
                type={showTokens ? 'text' : 'password'}
                id="github-token-input"
                value={config.githubToken}
                onChange={(e) => onChange({...config, githubToken: e.target.value})}
                placeholder="e.g. ghp_..."
                className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Blogger Token and Blog ID Inputs */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  Blogger API Token & Blog ID
                </label>
                <a
                  href="https://console.cloud.google.com/apis/credentials"
                  target="_blank"
                  referrerPolicy="no-referrer"
                  className="text-[11px] text-indigo-700 hover:underline flex items-center gap-0.5 font-bold"
                >
                  Get Token <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <input
                type={showTokens ? 'text' : 'password'}
                id="blogger-token-input"
                value={config.bloggerToken}
                onChange={(e) => onChange({...config, bloggerToken: e.target.value})}
                placeholder="Blogger API Token"
                className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl mb-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              />
              <input
                type="text"
                id="blogger-blogid-input"
                value={config.bloggerBlogId}
                onChange={(e) => onChange({...config, bloggerBlogId: e.target.value})}
                placeholder="Blogger Blog ID"
                className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Substack Token and Publication ID Inputs */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  Substack API Token & Publication ID
                </label>
              </div>
              <input
                type={showTokens ? 'text' : 'password'}
                id="substack-token-input"
                value={config.substackToken}
                onChange={(e) => onChange({...config, substackToken: e.target.value})}
                placeholder="Substack API Token"
                className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl mb-2 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              />
              <input
                type="text"
                id="substack-pubid-input"
                value={config.substackPublicationId}
                onChange={(e) => onChange({...config, substackPublicationId: e.target.value})}
                placeholder="Substack Publication ID"
                className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* LinkedIn Token Input */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  LinkedIn API Token
                </label>
                <a
                  href="https://developer.linkedin.com/"
                  target="_blank"
                  referrerPolicy="no-referrer"
                  className="text-[11px] text-indigo-700 hover:underline flex items-center gap-0.5 font-bold"
                >
                  Get Token <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <input
                type={showTokens ? 'text' : 'password'}
                id="linkedin-token-input"
                value={config.linkedinToken}
                onChange={(e) => onChange({...config, linkedinToken: e.target.value})}
                placeholder="LinkedIn API Token"
                className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Facebook Token Input */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  Facebook API Token
                </label>
                <a
                  href="https://developers.facebook.com/"
                  target="_blank"
                  referrerPolicy="no-referrer"
                  className="text-[11px] text-indigo-700 hover:underline flex items-center gap-0.5 font-bold"
                >
                  Get Token <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <input
                type={showTokens ? 'text' : 'password'}
                id="facebook-token-input"
                value={config.facebookToken}
                onChange={(e) => onChange({...config, facebookToken: e.target.value})}
                placeholder="Facebook API Token"
                className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* X Token Input */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  X (Twitter) API Token
                </label>
                <a
                  href="https://developer.twitter.com/"
                  target="_blank"
                  referrerPolicy="no-referrer"
                  className="text-[11px] text-indigo-700 hover:underline flex items-center gap-0.5 font-bold"
                >
                  Get Token <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <input
                type={showTokens ? 'text' : 'password'}
                id="x-token-input"
                value={config.xToken}
                onChange={(e) => onChange({...config, xToken: e.target.value})}
                placeholder="X API Token"
                className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Additional Research Platforms Token Inputs */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">ResearchGate / Academia.edu / Medium / ORCID / Bluesky / Mastodon Tokens</label>
              <input type={showTokens ? 'text' : 'password'} value={config.researchGateToken} onChange={(e) => onChange({...config, researchGateToken: e.target.value})} placeholder="ResearchGate Token" className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl mb-2 focus:outline-none" />
              <input type={showTokens ? 'text' : 'password'} value={config.academiaEduToken} onChange={(e) => onChange({...config, academiaEduToken: e.target.value})} placeholder="Academia.edu Token" className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl mb-2 focus:outline-none" />
              <input type={showTokens ? 'text' : 'password'} value={config.mediumToken} onChange={(e) => onChange({...config, mediumToken: e.target.value})} placeholder="Medium Token" className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl mb-2 focus:outline-none" />
              <input type={showTokens ? 'text' : 'password'} value={config.orcidToken} onChange={(e) => onChange({...config, orcidToken: e.target.value})} placeholder="ORCID Token" className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl mb-2 focus:outline-none" />
              <input type={showTokens ? 'text' : 'password'} value={config.blueskyToken} onChange={(e) => onChange({...config, blueskyToken: e.target.value})} placeholder="Bluesky Token" className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl mb-2 focus:outline-none" />
              <input type={showTokens ? 'text' : 'password'} value={config.mastodonToken} onChange={(e) => onChange({...config, mastodonToken: e.target.value})} placeholder="Mastodon Token" className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl mb-2 focus:outline-none" />
              <input type={showTokens ? 'text' : 'password'} value={config.redditToken} onChange={(e) => onChange({...config, redditToken: e.target.value})} placeholder="Reddit Token" className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl mb-2 focus:outline-none" />
              <input type="text" value={config.redditUsername} onChange={(e) => onChange({...config, redditUsername: e.target.value})} placeholder="Reddit Username" className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none" />
            </div>

            {/* Gemini API Key Block */}
            <div className="pt-4 border-t border-slate-100">
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-500" />
                  Your Gemini API Key
                  <span className="text-[10px] text-indigo-600 font-extrabold uppercase">(User Accountability Mode)</span>
                </label>
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  referrerPolicy="no-referrer"
                  className="text-[11px] text-indigo-600 hover:underline flex items-center gap-0.5 font-bold"
                >
                  Get Gemini Key <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <p className="text-[11px] text-slate-500 mb-2 leading-relaxed font-semibold">
                This application enforces user accountability. You must provide your own Gemini API Key for AI metadata extraction and support chat. <span className="text-rose-600 font-bold">Admin keys are disabled.</span>
              </p>
              <input
                type={showTokens ? 'text' : 'password'}
                id="gemini-api-key-input"
                value={config.geminiApiKey || ''}
                onChange={(e) => handleGeminiKeyChange(e.target.value)}
                placeholder="e.g. AIzaSy..."
                className="w-full text-sm font-mono px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
              />
            </div>

            <div className="flex justify-between items-center pt-1">
              <button
                type="button"
                id="toggle-show-tokens"
                onClick={() => setShowTokens(!showTokens)}
                className="text-xs text-slate-500 hover:text-slate-800 transition-colors cursor-pointer font-bold"
              >
                {showTokens ? 'Hide Access Tokens' : 'Show Access Tokens'}
              </button>
            </div>
          </div>
        </div>

        {/* Validation Info & Button */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {isValidating ? (
              <span className="text-xs text-slate-500 flex items-center gap-1.5">
                <RefreshCw className="w-4 h-4 text-slate-400 animate-spin" />
                Validating connection...
              </span>
            ) : isValid === true ? (
              <span className="text-xs text-emerald-600 font-bold flex items-center gap-1.5 bg-emerald-50 px-3 py-1.5 rounded-xl border-2 border-emerald-100">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                Configuration Verified!
              </span>
            ) : isValid === false ? (
              <span className="text-xs text-rose-600 font-bold flex items-center gap-1.5 bg-rose-50 px-3 py-1.5 rounded-xl border-2 border-rose-100">
                <ShieldAlert className="w-4 h-4 text-rose-500" />
                Invalid token or connection error
              </span>
            ) : (
              <span className="text-xs text-slate-500 flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border-2 border-slate-100 font-semibold">
                <AlertTriangle className="w-4 h-4 text-slate-400" />
                Connection untested
              </span>
            )}
          </div>

          <button
            type="button"
            id="validate-token-btn"
            onClick={onValidate}
            disabled={isValidating || !config.productionToken}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-150 disabled:text-slate-400 text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-sm hover:shadow-lg cursor-pointer"
          >
            {isValidating ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            Verify Token
          </button>
        </div>
      </div>

      {/* Bento Card 2: Help & Permissions Instructions (col-span-5, Dark Slate Premium Theme) */}
      <div className="lg:col-span-5 bg-slate-900 text-slate-100 border-2 border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
        <div className="space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b border-slate-800">
            <div className="p-2 bg-indigo-950 text-indigo-400 rounded-xl">
              <ShieldAlert className="w-5.5 h-5.5" />
            </div>
            <div>
              <h4 className="font-sans font-black text-white text-sm uppercase tracking-wider">
                Permissions Required
              </h4>
              <p className="text-[10px] text-slate-400 font-medium">Configure scopes on your Zenodo account settings</p>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-xs text-slate-300 leading-relaxed font-medium">
              To successfully create draft records and upload source documents from this application, your Personal Access Tokens must possess the following authorized scopes:
            </p>

            <ul className="space-y-3 font-medium text-xs">
              <li className="flex items-start gap-2 bg-slate-800/40 p-3 rounded-xl border border-slate-800/50">
                <span className="font-mono text-indigo-400 font-bold bg-indigo-950/80 px-1.5 py-0.5 rounded border border-indigo-900/30 shrink-0">deposit:write</span>
                <span className="text-slate-400 text-[11px] leading-relaxed">
                  Grants read and write access to create new depositions and upload PDF source documents.
                </span>
              </li>
              <li className="flex items-start gap-2 bg-slate-800/40 p-3 rounded-xl border border-slate-800/50">
                <span className="font-mono text-indigo-400 font-bold bg-indigo-950/80 px-1.5 py-0.5 rounded border border-indigo-900/30 shrink-0">deposit:actions</span>
                <span className="text-slate-400 text-[11px] leading-relaxed">
                  Grants permission to trigger administrative workflows (like publishing drafts).
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800 text-[10px] text-slate-500 leading-relaxed font-medium space-y-2">
          <p>
            <span className="font-bold text-slate-400">Security Check:</span> Access tokens remain strictly client-side in your local browser storage (<code className="bg-slate-800 text-slate-400 px-1 rounded font-mono">localStorage</code>) and are only proxied to bypass CORS preflights.
          </p>
        </div>
      </div>
    </div>
  );
}
