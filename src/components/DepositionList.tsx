import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, RefreshCw, AlertCircle, Eye, Trash2, Globe, FileText, 
  User, CheckCircle2, ShieldAlert, AlertTriangle, ArrowRight, X, Upload 
} from 'lucide-react';
import { ZenodoDeposition, TokenConfig } from '../types';

interface DepositionListProps {
  tokenConfig: TokenConfig;
  refreshTrigger: number;
}

export default function DepositionList({ tokenConfig, refreshTrigger }: DepositionListProps) {
  const [depositions, setDepositions] = useState<ZenodoDeposition[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Selected Deposition Details State
  const [selectedDep, setSelectedDep] = useState<ZenodoDeposition | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  
  // Modals / Dialog states
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isPublishConfirmOpen, setIsPublishConfirmOpen] = useState(false);
  const [publishAgreement, setPublishAgreement] = useState(false);
  const [isActionPending, setIsActionPending] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // File Upload State inside Selected Deposition
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const detailFileInputRef = useRef<HTMLInputElement>(null);

  const activeToken = tokenConfig.productionToken;

  useEffect(() => {
    if (activeToken) {
      fetchDepositions();
    } else {
      setDepositions([]);
      setError('Please configure and save your Zenodo API access token in Settings first.');
    }
  }, [tokenConfig.activeEnv, activeToken, refreshTrigger]);

  const fetchDepositions = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/zenodo/depositions?env=${tokenConfig.activeEnv}&token=${activeToken}`);
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to list depositions from Zenodo.');
      }
      const data = await res.json();
      setDepositions(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch deposits.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadDepositionDetails = async (id: number) => {
    setIsDetailLoading(true);
    setActionError(null);
    setUploadError(null);
    try {
      const res = await fetch(`/api/zenodo/depositions/${id}?env=${tokenConfig.activeEnv}&token=${activeToken}`);
      if (!res.ok) {
        throw new Error('Failed to fetch detailed deposition data.');
      }
      const data = await res.json();
      setSelectedDep(data);
    } catch (err: any) {
      setActionError(err.message || 'Failed to view details.');
    } finally {
      setIsDetailLoading(false);
    }
  };

  // Delete Draft
  const handleDeleteDraft = async () => {
    if (!selectedDep) return;
    setIsActionPending(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/zenodo/depositions/${selectedDep.id}?env=${tokenConfig.activeEnv}&token=${activeToken}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to delete deposition draft.');
      }
      
      // Close detail view and refresh list
      setSelectedDep(null);
      setIsDeleteConfirmOpen(false);
      fetchDepositions();
    } catch (err: any) {
      setActionError(err.message || 'Delete operation failed.');
    } finally {
      setIsActionPending(false);
    }
  };

  // Publish Draft (Permanent/Irreversible!)
  const handlePublishDeposition = async () => {
    if (!selectedDep || !publishAgreement) return;
    setIsActionPending(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/zenodo/depositions/${selectedDep.id}/actions/publish`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          env: tokenConfig.activeEnv,
          token: activeToken,
        }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to publish deposition. Ensure files are uploaded.');
      }

      const publishedDep = await res.json();
      setSelectedDep(publishedDep);
      setIsPublishConfirmOpen(false);
      setPublishAgreement(false);
      fetchDepositions();
    } catch (err: any) {
      setActionError(err.message || 'Publishing operation failed.');
    } finally {
      setIsActionPending(false);
    }
  };

  // Upload Additional Files to Existing Draft
  const handleDetailFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile || !selectedDep) return;

    setIsUploadingFile(true);
    setUploadError(null);

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const result = reader.result as string;
        const base64 = result.split(',')[1];

        const uploadRes = await fetch(`/api/zenodo/depositions/${selectedDep.id}/files`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            env: tokenConfig.activeEnv,
            token: activeToken,
            bucketUrl: selectedDep.links?.bucket,
            fileName: selectedFile.name,
            fileBase64: base64,
          }),
        });

        if (!uploadRes.ok) {
          const errData = await uploadRes.json();
          throw new Error(errData.error || 'Failed to upload additional file.');
        }

        // Reload deposition details to update file list
        await loadDepositionDetails(selectedDep.id);
      } catch (err: any) {
        setUploadError(err.message || 'Failed to upload additional file.');
      } finally {
        setIsUploadingFile(false);
      }
    };
    reader.readAsDataURL(selectedFile);
  };

  // Filter depositions by title
  const filteredDepositions = depositions.filter(dep => 
    dep.id.toString().includes(searchTerm) ||
    dep.metadata?.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6" id="deposition-list-section">
      {/* Search and Refresh Header - Styled as a Bento Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border-2 border-slate-200 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
          <input
            type="text"
            placeholder="Search by Title or Deposition ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-xs pl-9 pr-4 py-3 bg-slate-50 border-2 border-slate-200/75 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500 transition-all font-semibold text-slate-800"
          />
        </div>
        <button
          type="button"
          id="refresh-list-btn"
          onClick={fetchDepositions}
          disabled={isLoading || !activeToken}
          className="px-5 py-3 bg-white hover:bg-slate-50 disabled:bg-slate-50 disabled:text-slate-400 border-2 border-slate-200 text-slate-700 text-xs font-bold rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* Main Table view */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border-2 border-slate-200 p-12 text-center flex flex-col items-center justify-center min-h-[300px]" id="list-loader">
          <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mb-4" />
          <p className="text-sm text-slate-500 font-bold">Fetching records from Zenodo...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border-2 border-red-100 rounded-2xl p-5 text-xs text-red-800 flex gap-3" id="list-error">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
          <div>
            <span className="font-bold">Error Loading Deposits:</span> {error}
            <p className="mt-1 opacity-90">Verify your Personal Access Token scopes (write/actions) and that you are checking the correct environment (Sandbox vs. Production).</p>
          </div>
        </div>
      ) : filteredDepositions.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-slate-200 p-12 text-center shadow-sm" id="list-empty">
          <FileText className="w-14 h-14 text-slate-300 mx-auto mb-4" />
          <h4 className="font-sans font-extrabold text-slate-800 text-base">No Depositions Found</h4>
          <p className="text-xs text-slate-400 mt-1.5 max-w-sm mx-auto leading-relaxed">
            {searchTerm 
              ? "We couldn't find any depositions matching your search criteria." 
              : "You haven't uploaded any research papers using this token yet. Create your first deposition above!"}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border-2 border-slate-200 shadow-sm overflow-hidden" id="list-table">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-sans">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">
                  <th className="py-4 px-5">Deposition ID</th>
                  <th className="py-4 px-5">Title & Creators</th>
                  <th className="py-4 px-5">Type</th>
                  <th className="py-4 px-5">Status</th>
                  <th className="py-4 px-5">DOI</th>
                  <th className="py-4 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredDepositions.map(dep => {
                  const isDraft = dep.submitted === false || dep.state === 'unsubmitted';
                  return (
                    <tr key={dep.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-5 font-mono font-black text-slate-500">{dep.id}</td>
                      <td className="py-4 px-5 max-w-sm">
                        <div className="font-bold text-slate-900 truncate" title={dep.metadata?.title}>
                          {dep.metadata?.title || <span className="italic text-slate-400 font-normal">Untitled deposition</span>}
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-1 truncate font-medium">
                          <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>
                            {dep.metadata?.creators?.map(c => c.name).join('; ') || 'No creators listed'}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-5 font-bold text-slate-600 uppercase text-[10px] tracking-wider">
                        {dep.metadata?.upload_type}
                        {dep.metadata?.publication_type && (
                          <span className="text-[9px] text-slate-400 font-bold block lowercase italic mt-0.5">
                            ({dep.metadata?.publication_type})
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-5">
                        {isDraft ? (
                          <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200">
                            Draft
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Published
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-5 font-mono text-[10px] text-slate-500 font-semibold">
                        {dep.metadata?.doi || (
                          <span className="text-slate-400 italic font-normal">Mints on Publish</span>
                        )}
                      </td>
                      <td className="py-4 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => loadDepositionDetails(dep.id)}
                          className="px-3.5 py-2 text-xs text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 font-extrabold border-2 border-transparent hover:border-indigo-100 rounded-xl transition-all flex items-center gap-1 ml-auto cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Selected Deposition Detail Drawer/Modal */}
      {selectedDep && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex justify-end z-50 animate-fade-in" id="detail-drawer">
          <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col animate-slide-in overflow-hidden border-l-2 border-slate-200">
            {/* Drawer Header */}
            <div className="p-6 border-b border-slate-100 bg-slate-50/80 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono font-black bg-slate-200 text-slate-700 px-2.5 py-1 rounded-md">
                  DEPOSITION ID: {selectedDep.id}
                </span>
                <h3 className="font-sans font-black text-slate-900 text-lg mt-2 truncate max-w-lg" title={selectedDep.metadata?.title}>
                  {selectedDep.metadata?.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDep(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 p-6 space-y-6 overflow-y-auto">
              {actionError && (
                <div className="p-4 bg-red-50 border-2 border-red-100 rounded-2xl text-xs text-red-800 flex gap-2 animate-fade-in">
                  <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                  <div>
                    <span className="font-bold">Operation failed:</span> {actionError}
                  </div>
                </div>
              )}

              {/* Status Header Block */}
              <div className="bg-slate-50 p-4.5 rounded-2xl border-2 border-slate-200/80 flex items-center justify-between shadow-sm">
                <div>
                  <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Record State</div>
                  <div className="mt-1.5 flex items-center gap-2">
                    {selectedDep.submitted === false ? (
                      <>
                        <span className="px-2.5 py-1 text-[10px] font-black bg-amber-50 text-amber-700 border border-amber-250 rounded-lg">
                          Draft / Unsubmitted
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium">Safe to edit or discard</span>
                      </>
                    ) : (
                      <>
                        <span className="px-2.5 py-1 text-[10px] font-black bg-emerald-50 text-emerald-700 border border-emerald-250 rounded-lg">
                          Published
                        </span>
                        <span className="text-[11px] text-slate-500 font-medium">Permanent DOI Minted</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Target Env</div>
                  <span className="px-2.5 py-1 text-[10px] font-bold rounded-lg block mt-1.5 text-center bg-amber-50 border border-amber-150 text-amber-800">
                    Production
                  </span>
                </div>
              </div>

              {/* Creators */}
              <div className="space-y-2">
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Creators / Authors</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedDep.metadata?.creators?.map((c, i) => (
                    <span key={i} className="px-3 py-2 bg-indigo-50/50 border-2 border-indigo-100/60 rounded-xl text-xs font-bold text-indigo-900 flex flex-col">
                      <span>{c.name}</span>
                      {c.affiliation && (
                        <span className="text-[10px] text-indigo-600 font-normal mt-0.5">{c.affiliation}</span>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              {/* Description Abstract */}
              <div className="space-y-2">
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Description / Abstract</h4>
                <div 
                  className="p-4 bg-slate-50 rounded-2xl border-2 border-slate-200/80 text-xs text-slate-600 leading-relaxed max-h-[150px] overflow-y-auto whitespace-pre-wrap font-medium"
                  dangerouslySetInnerHTML={{ __html: selectedDep.metadata?.description || '' }}
                />
              </div>

              {/* Metadata Details Grid - Framed as mini bento components */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
                <div className="bg-slate-50/50 border-2 border-slate-200 p-4 rounded-2xl">
                  <h5 className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Upload Type</h5>
                  <span className="text-xs font-bold text-slate-800 uppercase mt-1 block">
                    {selectedDep.metadata?.upload_type}
                    {selectedDep.metadata?.publication_type && ` (${selectedDep.metadata.publication_type})`}
                  </span>
                </div>
                <div className="bg-slate-50/50 border-2 border-slate-200 p-4 rounded-2xl">
                  <h5 className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Publication Date</h5>
                  <span className="text-xs font-bold text-slate-800 mt-1 block">
                    {selectedDep.metadata?.publication_date || 'None'}
                  </span>
                </div>
                <div className="bg-slate-50/50 border-2 border-slate-200 p-4 rounded-2xl">
                  <h5 className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Access Rights</h5>
                  <span className="text-xs font-bold text-slate-800 capitalize mt-1 block">
                    {selectedDep.metadata?.access_right || 'open'}
                  </span>
                </div>
                <div className="bg-slate-50/50 border-2 border-slate-200 p-4 rounded-2xl">
                  <h5 className="text-[9px] font-black text-slate-400 uppercase tracking-widest">License</h5>
                  <span className="text-xs font-bold text-slate-800 mt-1 block truncate" title={selectedDep.metadata?.license}>
                    {selectedDep.metadata?.license || 'CC-BY-4.0'}
                  </span>
                </div>
              </div>

              {/* Advanced Metadata displays */}
              {selectedDep && (
                ((selectedDep.metadata?.alternate_identifiers && selectedDep.metadata.alternate_identifiers.length > 0) ||
                 (selectedDep.metadata?.contributors && selectedDep.metadata.contributors.length > 0) ||
                 (selectedDep.metadata?.references && selectedDep.metadata.references.length > 0) ||
                 selectedDep.metadata?.language ||
                 selectedDep.metadata?.notes ||
                 selectedDep.metadata?.journal_title ||
                 selectedDep.metadata?.conference_title) ? (
                  <div className="pt-4 border-t border-slate-100 space-y-4 font-sans">
                    <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-indigo-500" />
                      Advanced Academic Metadata
                    </h4>

                    <div className="grid grid-cols-1 gap-4">
                      {/* Alternate Identifiers / Author URLs */}
                      {selectedDep.metadata?.alternate_identifiers && selectedDep.metadata.alternate_identifiers.length > 0 && (
                        <div className="bg-slate-50/50 border border-slate-150 p-4 rounded-2xl space-y-2">
                          <h5 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Alternate Identifiers & Author URLs</h5>
                          <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-1">
                            {selectedDep.metadata.alternate_identifiers.map((item, idx) => (
                              <div key={idx} className="flex items-center gap-2 p-2 bg-white border border-slate-200 rounded-xl text-xs">
                                <span className="font-mono text-[9px] uppercase font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded shrink-0">
                                  {item.scheme}
                                </span>
                                <a
                                  href={item.identifier.startsWith('http') ? item.identifier : `https://${item.identifier}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-indigo-600 hover:text-indigo-800 font-medium truncate hover:underline"
                                  title={item.identifier}
                                >
                                  {item.identifier}
                                </a>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Contributors */}
                      {selectedDep.metadata?.contributors && selectedDep.metadata.contributors.length > 0 && (
                        <div className="bg-slate-50/50 border border-slate-150 p-4 rounded-2xl space-y-2">
                          <h5 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Contributors</h5>
                          <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-1">
                            {selectedDep.metadata.contributors.map((contrib, idx) => (
                              <div key={idx} className="p-2.5 bg-white border border-slate-200 rounded-xl text-xs">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-slate-800">{contrib.name}</span>
                                  <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-extrabold uppercase tracking-wide">
                                    {contrib.type}
                                  </span>
                                </div>
                                {(contrib.affiliation || contrib.orcid) && (
                                  <div className="text-[10px] text-slate-500 mt-0.5 font-medium">
                                    {contrib.affiliation || ''} {contrib.orcid ? `(ORCID: ${contrib.orcid})` : ''}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Bibliography References */}
                      {selectedDep.metadata?.references && selectedDep.metadata.references.length > 0 && (
                        <div className="bg-slate-50/50 border border-slate-150 p-4 rounded-2xl space-y-2">
                          <h5 className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Bibliography References</h5>
                          <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1">
                            {selectedDep.metadata.references.map((ref, idx) => (
                              <div key={idx} className="p-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-600 font-medium leading-relaxed">
                                <span className="font-bold text-slate-400 mr-1">[{idx + 1}]</span>
                                {ref}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Language & Notes */}
                      {(selectedDep.metadata?.language || selectedDep.metadata?.notes) && (
                        <div className="bg-slate-50/50 border border-slate-150 p-4 rounded-2xl space-y-3">
                          {selectedDep.metadata.language && (
                            <div className="flex items-center gap-2 text-xs">
                              <span className="font-bold text-slate-500">Language:</span>
                              <span className="font-mono bg-indigo-50 border border-indigo-150 text-indigo-700 px-1.5 py-0.5 rounded text-[10px] font-bold">
                                {selectedDep.metadata.language}
                              </span>
                            </div>
                          )}
                          {selectedDep.metadata.notes && (
                            <div className="space-y-1">
                              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wide block">Funding Details / Notes:</span>
                              <p className="text-[11px] text-slate-600 bg-white p-2.5 border border-slate-150 rounded-xl whitespace-pre-wrap leading-relaxed font-medium">
                                {selectedDep.metadata.notes}
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Journal Details */}
                      {selectedDep.metadata?.journal_title && (
                        <div className="bg-indigo-50/20 border border-indigo-100 p-4 rounded-2xl space-y-2">
                          <h5 className="text-[10px] font-extrabold text-indigo-950 uppercase tracking-wider">Journal Venue</h5>
                          <div className="grid grid-cols-2 gap-2.5 text-xs">
                            <div className="col-span-2 bg-white p-2.5 border border-indigo-50/50 rounded-xl">
                              <span className="text-slate-400 font-bold text-[9px] block uppercase">Journal Title</span>
                              <span className="font-bold text-indigo-950">{selectedDep.metadata.journal_title}</span>
                            </div>
                            <div className="bg-white p-2.5 border border-indigo-50/50 rounded-xl">
                              <span className="text-slate-400 font-bold text-[9px] block uppercase">Pages</span>
                              <span className="font-mono font-bold text-indigo-950">{selectedDep.metadata.journal_pages || 'N/A'}</span>
                            </div>
                            <div className="bg-white p-2.5 border border-indigo-50/50 rounded-xl">
                              <span className="text-slate-400 font-bold text-[9px] block uppercase">Volume</span>
                              <span className="font-mono font-bold text-indigo-950">{selectedDep.metadata.journal_volume || 'N/A'}</span>
                            </div>
                            <div className="bg-white p-2.5 border border-indigo-50/50 rounded-xl">
                              <span className="text-slate-400 font-bold text-[9px] block uppercase">Issue / Number</span>
                              <span className="font-mono font-bold text-indigo-950">{selectedDep.metadata.journal_issue || 'N/A'}</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Conference Details */}
                      {selectedDep.metadata?.conference_title && (
                        <div className="bg-indigo-50/20 border border-indigo-100 p-4 rounded-2xl space-y-2">
                          <h5 className="text-[10px] font-extrabold text-indigo-950 uppercase tracking-wider">Conference Event</h5>
                          <div className="grid grid-cols-2 gap-2.5 text-xs">
                            <div className="col-span-2 bg-white p-2.5 border border-indigo-50/50 rounded-xl">
                              <span className="text-slate-400 font-bold text-[9px] block uppercase">Conference Title</span>
                              <span className="font-bold text-indigo-950">{selectedDep.metadata.conference_title}</span>
                            </div>
                            <div className="bg-white p-2.5 border border-indigo-50/50 rounded-xl">
                              <span className="text-slate-400 font-bold text-[9px] block uppercase">Acronym</span>
                              <span className="font-bold text-indigo-950">{selectedDep.metadata.conference_acronym || 'N/A'}</span>
                            </div>
                            <div className="bg-white p-2.5 border border-indigo-50/50 rounded-xl">
                              <span className="text-slate-400 font-bold text-[9px] block uppercase">Dates</span>
                              <span className="font-bold text-indigo-950">{selectedDep.metadata.conference_dates || 'N/A'}</span>
                            </div>
                            <div className="col-span-2 bg-white p-2.5 border border-indigo-50/50 rounded-xl">
                              <span className="text-slate-400 font-bold text-[9px] block uppercase">Place / Location</span>
                              <span className="font-bold text-indigo-950">{selectedDep.metadata.conference_place || 'N/A'}</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : null
              )}

              {/* Files Uploaded section */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Deposited Files</h4>
                  
                  {selectedDep.submitted === false && (
                    <>
                      <input
                        type="file"
                        ref={detailFileInputRef}
                        onChange={handleDetailFileChange}
                        accept="application/pdf"
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => detailFileInputRef.current?.click()}
                        disabled={isUploadingFile}
                        className="text-xs text-indigo-600 font-extrabold hover:text-indigo-800 flex items-center gap-1 cursor-pointer bg-indigo-50 border border-indigo-150 px-2.5 py-1.5 rounded-lg hover:bg-indigo-100/50 transition-colors"
                      >
                        {isUploadingFile ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        Upload Additional File
                      </button>
                    </>
                  )}
                </div>

                {uploadError && (
                  <div className="p-3 bg-rose-50 border-2 border-rose-100 rounded-xl text-xs text-rose-700 font-bold animate-fade-in">
                    {uploadError}
                  </div>
                )}

                <div className="space-y-2">
                  {!selectedDep.files || selectedDep.files.length === 0 ? (
                    <p className="text-xs text-slate-400 italic bg-slate-50 p-4 rounded-2xl border-2 border-dashed border-slate-200 text-center font-medium">
                      No files have been added to this deposition yet.
                    </p>
                  ) : (
                    selectedDep.files.map((file, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-slate-50 border-2 border-slate-200/85 rounded-2xl text-xs font-mono">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-indigo-500 shrink-0" />
                          <span className="font-bold text-slate-800 truncate max-w-sm" title={file.key || file.filename}>
                            {file.key || file.filename}
                          </span>
                        </div>
                        <div className="text-slate-400 text-[11px] font-bold">
                          {(((file.size || file.filesize || 0) / (1024 * 1024))).toFixed(2)} MB
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Drawer Actions Footer */}
            <div className="p-6 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between gap-4">
              {selectedDep.submitted === false ? (
                <>
                  <button
                    type="button"
                    onClick={() => setIsDeleteConfirmOpen(true)}
                    className="px-4.5 py-2.5 border-2 border-red-200 hover:border-red-400 hover:bg-red-50 text-red-600 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    Discard Draft
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPublishConfirmOpen(true)}
                    disabled={!selectedDep.files || selectedDep.files.length === 0}
                    className={`px-5 py-3 text-white text-xs font-black rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer ${
                      !selectedDep.files || selectedDep.files.length === 0
                        ? 'bg-slate-300 border-2 border-slate-350 cursor-not-allowed text-slate-500 shadow-none'
                        : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100 hover:shadow-lg'
                    }`}
                  >
                    <Globe className="w-4 h-4" />
                    Publish to Zenodo
                  </button>
                </>
              ) : (
                <div className="text-xs font-bold text-emerald-850 flex items-center gap-2 bg-emerald-50 p-4 rounded-xl border-2 border-emerald-150 w-full animate-fade-in">
                  <CheckCircle2 className="w-5 h-5 text-emerald-650 shrink-0" />
                  <span>This deposition is published and permanently locked on Zenodo. DOI is {selectedDep.metadata?.doi || 'active'}.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Discard/Delete Draft Dialog */}
      {isDeleteConfirmOpen && selectedDep && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-55">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5 text-red-600">
              <Trash2 className="w-6 h-6" />
              <h4 className="font-sans font-bold text-slate-800 text-lg">Discard Deposition Draft?</h4>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Are you sure you want to discard and delete draft deposition <span className="font-mono font-bold text-slate-700">#{selectedDep.id}</span>? This action deletes the draft from Zenodo's servers and is completely irreversible.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={isActionPending}
                onClick={() => setIsDeleteConfirmOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isActionPending}
                onClick={handleDeleteDraft}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                {isActionPending ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                Confirm Discard
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Irreversible Publish Dialog */}
      {isPublishConfirmOpen && selectedDep && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-55">
          <div className="bg-white rounded-2xl p-6 border border-red-200 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5 text-amber-600">
              <ShieldAlert className="w-8 h-8" />
              <h4 className="font-sans font-bold text-slate-800 text-lg">WARNING: Publishing is Permanent!</h4>
            </div>
            
            <div className="bg-amber-50 rounded-xl p-4 border border-amber-100 text-xs text-amber-900 leading-relaxed space-y-2">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                Please Read Carefully
              </div>
              <p>
                Publishing this record is <span className="font-bold underline">irreversible</span> and complies with standard scientific repositories policies:
              </p>
              <ul className="list-disc list-inside space-y-1 ml-1 font-medium text-[11px]">
                <li>A permanent Digital Object Identifier (DOI) will be minted.</li>
                <li>The metadata and uploaded PDF file(s) CANNOT be deleted.</li>
                <li>You will not be able to modify the uploaded files (only upload a new version).</li>
              </ul>
            </div>

            <div className="flex items-start gap-2 pt-1">
              <input
                type="checkbox"
                id="publish-agree-check"
                checked={publishAgreement}
                onChange={(e) => setPublishAgreement(e.target.checked)}
                className="mt-1 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              />
              <label htmlFor="publish-agree-check" className="text-xs text-slate-600 select-none cursor-pointer">
                I understand that publishing is permanent, mints a real DOI, and cannot be undone or deleted under any circumstances.
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isActionPending}
                onClick={() => {
                  setIsPublishConfirmOpen(false);
                  setPublishAgreement(false);
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isActionPending || !publishAgreement}
                onClick={handlePublishDeposition}
                className={`px-4 py-2 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                  publishAgreement 
                    ? 'bg-emerald-600 hover:bg-emerald-700' 
                    : 'bg-slate-350 cursor-not-allowed text-slate-500'
                }`}
              >
                {isActionPending ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Globe className="w-3.5 h-3.5" />
                )}
                Publish Deposition
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
