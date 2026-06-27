import React, { useState, useRef, useEffect } from 'react';
import { 
  Upload, FileText, Bot, RefreshCw, AlertCircle, Plus, Trash2, 
  Tag, Calendar, CheckCircle2, Globe, Shield, HelpCircle, ArrowRight 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ZenodoCreator, ZenodoMetadata, ExtractionResult, TokenConfig } from '../types';
import { initAuth, googleSignIn, getAccessToken } from '../auth';

interface UploaderProps {
  tokenConfig: TokenConfig;
  onUploadSuccess: (depositionId: number, title: string, fileName: string, status: 'draft' | 'published') => void;
}

const U_TYPES = [
  { value: 'publication', label: 'Publication' },
  { value: 'poster', label: 'Poster' },
  { value: 'presentation', label: 'Presentation' },
  { value: 'dataset', label: 'Dataset' },
  { value: 'image', label: 'Image' },
  { value: 'video', label: 'Video' },
  { value: 'software', label: 'Software' },
  { value: 'other', label: 'Other' },
];

const P_TYPES = [
  { value: 'article', label: 'Journal Article' },
  { value: 'preprint', label: 'Preprint' },
  { value: 'conferencepaper', label: 'Conference Paper' },
  { value: 'book', label: 'Book' },
  { value: 'section', label: 'Book Section' },
  { value: 'thesis', label: 'Thesis' },
  { value: 'technicalnote', label: 'Technical Note' },
  { value: 'workingpaper', label: 'Working Paper' },
  { value: 'report', label: 'Report' },
  { value: 'patent', label: 'Patent' },
  { value: 'deliverable', label: 'Project Deliverable' },
  { value: 'milestone', label: 'Project Milestone' },
  { value: 'proposal', label: 'Project Proposal' },
  { value: 'other', label: 'Other' },
];

const LICENSES = [
  { value: 'cc-by-4.0', label: 'Creative Commons Attribution 4.0 International (CC-BY-4.0)' },
  { value: 'cc-by-sa-4.0', label: 'Creative Commons Attribution Share-Alike 4.0 International (CC-BY-SA-4.0)' },
  { value: 'cc-by-nd-4.0', label: 'Creative Commons Attribution No-Derivatives 4.0 International (CC-BY-ND-4.0)' },
  { value: 'cc-by-nc-4.0', label: 'Creative Commons Attribution Non-Commercial 4.0 International (CC-BY-NC-4.0)' },
  { value: 'cc0-1.0', label: 'Creative Commons Zero 1.0 Universal Public Domain (CC0-1.0)' },
  { value: 'all-rights-reserved', label: 'All Rights Reserved (Closed / Proprietary)' },
];

export default function Uploader({ tokenConfig, onUploadSuccess }: UploaderProps) {
  // Upload and File States
  const [file, setFile] = useState<File | null>(null);
  const [base64Data, setBase64Data] = useState<string>('');
  const [isDragging, setIsDragging] = useState(false);
  
  // Processing States
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionStep, setExtractionStep] = useState<string>('');
  const [extractionError, setExtractionError] = useState<string | null>(null);

  // Metadata Form States
  const [metadata, setMetadata] = useState<ZenodoMetadata>({
    title: '',
    upload_type: 'publication',
    publication_type: 'preprint',
    description: '',
    creators: [],
    keywords: [],
    publication_date: new Date().toISOString().split('T')[0],
    access_right: 'open',
    license: 'cc-by-4.0',
    contributors: [],
    alternate_identifiers: [],
    language: 'eng',
    notes: '',
    references: [],
    journal_title: '',
    journal_volume: '',
    journal_issue: '',
    journal_pages: '',
    conference_title: '',
    conference_acronym: '',
    conference_dates: '',
    conference_place: '',
  });

  // Creator state inputs
  const [newAuthorName, setNewAuthorName] = useState('');
  const [newAuthorAffiliation, setNewAuthorAffiliation] = useState('');
  const [newAuthorOrcid, setNewAuthorOrcid] = useState('');
  
  // Keyword state input
  const [keywordInput, setKeywordInput] = useState('');

  // Advanced metadata inputs
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [newAltIdIdentifier, setNewAltIdIdentifier] = useState('');
  const [newAltIdScheme, setNewAltIdScheme] = useState('url');
  const [newReference, setNewReference] = useState('');
  const [newContribName, setNewContribName] = useState('');
  const [newContribAffiliation, setNewContribAffiliation] = useState('');
  const [newContribOrcid, setNewContribOrcid] = useState('');
  const [newContribType, setNewContribType] = useState('Supervisor');

  // Creation/Deposition upload state
  const [isUploading, setIsUploading] = useState(false);
  const [enabledApis, setEnabledApis] = useState<Record<string, boolean>>({
    zenodo: true, figshare: true, github: true, blogger: true, substack: true, 
    linkedin: true, facebook: true, x: true, researchGate: true, academiaEdu: true,
    medium: true, orcid: true, bluesky: true, mastodon: true, reddit: true
  });
  const [uploadProgressMsg, setUploadProgressMsg] = useState('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [createdDepositionId, setCreatedDepositionId] = useState<number | null>(null);

  const [needsAuth, setNeedsAuth] = useState(false);
  const [user, setUser] = useState<any | null>(null);

  useEffect(() => {
    initAuth(
      (user, token) => {
        setUser(user);
        setNeedsAuth(false);
      },
      () => setNeedsAuth(true)
    );
  }, []);

  const handleDriveUpload = async () => {
    if (needsAuth) {
      try {
        const result = await googleSignIn();
        if (result) {
          setUser(result.user);
          setNeedsAuth(false);
        }
      } catch (err) {
        console.error('Login failed:', err);
        return;
      }
    }

    const token = await getAccessToken();
    if (!token) return;

    // Load Picker API
    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/api.js';
    script.onload = () => {
      window.gapi.load('picker', () => {
        const picker = new window.google.picker.PickerBuilder()
          .addView(window.google.picker.ViewId.DOCS)
          .setOAuthToken(token)
          .setCallback((data: any) => {
            if (data.action === window.google.picker.Action.PICKED) {
              const fileId = data.docs[0].id;
              fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
                headers: { Authorization: `Bearer ${token}` }
              })
                .then(res => res.blob())
                .then(blob => processFile(new File([blob], data.docs[0].name, { type: 'application/pdf' })));
            }
          })
          .build();
        picker.setVisible(true);
      });
    };
    document.body.appendChild(script);
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  // File drag & drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === 'application/pdf') {
      processFile(droppedFile);
    } else {
      setExtractionError('Please upload a valid PDF file.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  };

  const processFile = (selectedFile: File) => {
    setFile(selectedFile);
    setExtractionError(null);
    setUploadError(null);
    setCreatedDepositionId(null);
    
    // Read file to Base64
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      setBase64Data(base64);
      // Automatically trigger extraction
      extractMetadata(base64, selectedFile.name);
    };
    reader.onerror = () => {
      setExtractionError('Failed to read PDF file contents.');
    };
    reader.readAsDataURL(selectedFile);
  };

  // AI Extraction via Express Server
  const extractMetadata = async (b64: string, name: string) => {
    if (!tokenConfig.geminiApiKey) {
      setExtractionError("Your Gemini API Key is required for automatic metadata extraction. Please configure your key in the 'API Settings' tab to unlock this feature.");
      setIsExtracting(false);
      return;
    }

    setIsExtracting(true);
    setExtractionStep('Reading PDF file...');
    
    const steps = [
      'Sending paper to Gemini AI...',
      'Analyzing paper abstract and title page...',
      'Extracting scientific authors and affiliations...',
      'Structuring publication dates and keyword taxonomy...',
      'Refining metadata description...',
    ];

    let currentStepIdx = 0;
    const interval = setInterval(() => {
      if (currentStepIdx < steps.length) {
        setExtractionStep(steps[currentStepIdx]);
        currentStepIdx++;
      }
    }, 1800);

    try {
      const res = await fetch('/api/gemini/extract-metadata', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-gemini-api-key': tokenConfig.geminiApiKey || '',
        },
        body: JSON.stringify({
          base64Data: b64,
          fileName: name,
        }),
      });

      clearInterval(interval);

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Failed to extract metadata from PDF.');
      }

      const { result }: { result: ExtractionResult } = await res.json();
      
      // Update form with AI results
      setMetadata({
        title: result.title || '',
        upload_type: result.upload_type || 'publication',
        publication_type: result.publication_type || 'preprint',
        description: result.description || '',
        creators: result.creators || [],
        keywords: result.keywords || [],
        publication_date: result.publication_date || new Date().toISOString().split('T')[0],
        access_right: 'open',
        license: 'cc-by-4.0',
        contributors: result.contributors || [],
        alternate_identifiers: result.alternate_identifiers || [],
        language: result.language || 'eng',
        notes: result.notes || '',
        references: result.references || [],
        journal_title: result.journal_title || '',
        journal_volume: result.journal_volume || '',
        journal_issue: result.journal_issue || '',
        journal_pages: result.journal_pages || '',
        conference_title: result.conference_title || '',
        conference_acronym: result.conference_acronym || '',
        conference_dates: result.conference_dates || '',
        conference_place: result.conference_place || '',
      });

      // Show advanced sections automatically if extra details are extracted
      if (
        (result.alternate_identifiers && result.alternate_identifiers.length > 0) ||
        (result.contributors && result.contributors.length > 0) ||
        (result.references && result.references.length > 0) ||
        result.notes || result.journal_title || result.conference_title
      ) {
        setShowAdvanced(true);
      }

    } catch (err: any) {
      clearInterval(interval);
      setExtractionError(err.message || 'Error occurred during AI extraction.');
    } finally {
      setIsExtracting(false);
    }
  };

  // Author List manipulation
  const addCreator = () => {
    if (!newAuthorName.trim()) return;
    
    // Check if name has a comma, if not guide them or split it
    let formattedName = newAuthorName.trim();
    if (!formattedName.includes(',')) {
      // Try to parse "First Last" to "Last, First"
      const parts = formattedName.split(' ');
      if (parts.length >= 2) {
        const last = parts[parts.length - 1];
        const first = parts.slice(0, parts.length - 1).join(' ');
        formattedName = `${last}, ${first}`;
      }
    }

    const newCreator: ZenodoCreator = {
      name: formattedName,
      affiliation: newAuthorAffiliation.trim() || undefined,
      orcid: newAuthorOrcid.trim() || undefined,
    };

    setMetadata(prev => ({
      ...prev,
      creators: [...prev.creators, newCreator],
    }));

    setNewAuthorName('');
    setNewAuthorAffiliation('');
    setNewAuthorOrcid('');
  };

  const removeCreator = (index: number) => {
    setMetadata(prev => ({
      ...prev,
      creators: prev.creators.filter((_, i) => i !== index),
    }));
  };

  // Alternate Identifiers manipulation
  const addAltIdentifier = () => {
    if (!newAltIdIdentifier.trim()) return;
    const newItem = {
      identifier: newAltIdIdentifier.trim(),
      scheme: newAltIdScheme,
    };
    setMetadata(prev => ({
      ...prev,
      alternate_identifiers: [...(prev.alternate_identifiers || []), newItem]
    }));
    setNewAltIdIdentifier('');
  };

  const removeAltIdentifier = (idx: number) => {
    setMetadata(prev => ({
      ...prev,
      alternate_identifiers: prev.alternate_identifiers?.filter((_, i) => i !== idx) || []
    }));
  };

  // References manipulation
  const addReference = () => {
    if (!newReference.trim()) return;
    setMetadata(prev => ({
      ...prev,
      references: [...(prev.references || []), newReference.trim()]
    }));
    setNewReference('');
  };

  const removeReference = (idx: number) => {
    setMetadata(prev => ({
      ...prev,
      references: prev.references?.filter((_, i) => i !== idx) || []
    }));
  };

  // Contributors manipulation
  const addContributor = () => {
    if (!newContribName.trim()) return;
    const newContrib = {
      name: newContribName.trim(),
      affiliation: newContribAffiliation.trim() || undefined,
      orcid: newContribOrcid.trim() || undefined,
      type: newContribType,
    };
    setMetadata(prev => ({
      ...prev,
      contributors: [...(prev.contributors || []), newContrib]
    }));
    setNewContribName('');
    setNewContribAffiliation('');
    setNewContribOrcid('');
  };

  const removeContributor = (idx: number) => {
    setMetadata(prev => ({
      ...prev,
      contributors: prev.contributors?.filter((_, i) => i !== idx) || []
    }));
  };

  // Keywords Tag list manipulation
  const handleKeywordKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addKeyword();
    }
  };

  const addKeyword = () => {
    const val = keywordInput.trim().replace(/,$/, '');
    if (val && !metadata.keywords?.includes(val)) {
      setMetadata(prev => ({
        ...prev,
        keywords: [...(prev.keywords || []), val],
      }));
    }
    setKeywordInput('');
  };

  const removeKeyword = (kw: string) => {
    setMetadata(prev => ({
      ...prev,
      keywords: prev.keywords?.filter(k => k !== kw) || [],
    }));
  };

  // Helper to build full Zenodo metadata payload
  const buildZenodoMetadataPayload = () => {
    const payload: any = {
      title: metadata.title.trim(),
      upload_type: metadata.upload_type,
      description: metadata.description.trim(),
      creators: metadata.creators.map(c => ({
        name: c.name,
        affiliation: c.affiliation || undefined,
        orcid: c.orcid || undefined
      })),
      keywords: metadata.keywords && metadata.keywords.length > 0 ? metadata.keywords : undefined,
      publication_date: metadata.publication_date,
      access_right: metadata.access_right,
    };

    if (metadata.upload_type === 'publication') {
      payload.publication_type = metadata.publication_type;
    }

    if (metadata.access_right === 'open') {
      payload.license = metadata.license;
    }

    // Add optional advanced fields if set
    if (metadata.language) {
      payload.language = metadata.language;
    }

    if (metadata.notes && metadata.notes.trim()) {
      payload.notes = metadata.notes.trim();
    }

    if (metadata.references && metadata.references.length > 0) {
      payload.references = metadata.references;
    }

    if (metadata.contributors && metadata.contributors.length > 0) {
      payload.contributors = metadata.contributors.map(c => ({
        name: c.name,
        affiliation: c.affiliation || undefined,
        orcid: c.orcid || undefined,
        type: c.type
      }));
    }

    if (metadata.alternate_identifiers && metadata.alternate_identifiers.length > 0) {
      payload.alternate_identifiers = metadata.alternate_identifiers.map(ai => ({
        identifier: ai.identifier,
        scheme: ai.scheme
      }));
    }

    if (metadata.upload_type === 'publication' && metadata.publication_type === 'article') {
      if (metadata.journal_title?.trim()) payload.journal_title = metadata.journal_title.trim();
      if (metadata.journal_volume?.trim()) payload.journal_volume = metadata.journal_volume.trim();
      if (metadata.journal_issue?.trim()) payload.journal_issue = metadata.journal_issue.trim();
      if (metadata.journal_pages?.trim()) payload.journal_pages = metadata.journal_pages.trim();
    }

    if (metadata.upload_type === 'publication' && metadata.publication_type === 'conferencepaper') {
      if (metadata.conference_title?.trim()) payload.conference_title = metadata.conference_title.trim();
      if (metadata.conference_acronym?.trim()) payload.conference_acronym = metadata.conference_acronym.trim();
      if (metadata.conference_dates?.trim()) payload.conference_dates = metadata.conference_dates.trim();
      if (metadata.conference_place?.trim()) payload.conference_place = metadata.conference_place.trim();
    }

    return payload;
  };

  // Perform full upload sequence
  const handleUploadToZenodo = async () => {
    // Validation
    if (!metadata.title.trim()) {
      setUploadError('Paper Title is required.');
      return;
    }
    if (metadata.creators.length === 0) {
      setUploadError('At least one author/creator is required.');
      return;
    }
    if (!metadata.description.trim()) {
      setUploadError('Description/Abstract is required.');
      return;
    }

    const token = tokenConfig.productionToken;

    if (!token) {
      setUploadError("Please enter and verify your Zenodo Personal Access Token first in API settings.");
      return;
    }

    setIsUploading(true);
    setUploadError(null);
    setUploadProgressMsg('1/3 Creating deposition draft on Zenodo...');

    try {
      const payloadMetadata = buildZenodoMetadataPayload();

      // Step 1: Create Deposition Draft
      const createRes = await fetch('/api/zenodo/depositions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          env: tokenConfig.activeEnv,
          token,
          metadata: payloadMetadata,
        }),
      });

      if (!createRes.ok) {
        const errData = await createRes.json();
        throw new Error(errData.error || 'Failed to create deposition draft.');
      }

      const deposition = await createRes.json();
      const depId = deposition.id;
      const bucketUrl = deposition.links?.bucket;

      // Step 2: Upload PDF file to bucket
      setUploadProgressMsg('2/3 Uploading PDF paper file to draft...');
      const uploadRes = await fetch(`/api/zenodo/depositions/${depId}/files`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          env: tokenConfig.activeEnv,
          token,
          bucketUrl,
          fileName: file?.name || 'paper.pdf',
          fileBase64: base64Data,
        }),
      });

      if (!uploadRes.ok) {
        const errData = await uploadRes.json();
        throw new Error(errData.error || 'Failed to upload paper file.');
      }

      // Step 3: Refresh/Update deposition to confirm and bind files
      setUploadProgressMsg('3/3 Saving metadata & finalizing...');
      const updateRes = await fetch(`/api/zenodo/depositions/${depId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          env: tokenConfig.activeEnv,
          token,
          metadata: payloadMetadata,
        }),
      });

      if (!updateRes.ok) {
        const errData = await updateRes.json();
        throw new Error(errData.error || 'Failed to update final deposition metadata.');
      }

      setCreatedDepositionId(depId);
      onUploadSuccess(depId, metadata.title, file?.name || 'paper.pdf', 'draft');

    } catch (err: any) {
      setUploadError(err.message || 'Failed to upload deposition to Zenodo.');
    } finally {
      setIsUploading(false);
    }
  };

  const handlePaperPusher = async () => {
    setIsUploading(true);
    setUploadError(null);
    setUploadProgressMsg('PaperPusher: Triggering all enabled APIs...');
    
    try {
      const tasks = [];
      if (enabledApis.zenodo) tasks.push(handleUploadToZenodo());
      if (enabledApis.figshare) tasks.push(handleUploadToFigshare());
      if (enabledApis.github) tasks.push(handleUploadToGithub());
      if (enabledApis.blogger) tasks.push(handleUploadToBlogger());
      if (enabledApis.substack) tasks.push(handleUploadToSubstack());
      if (enabledApis.linkedin) tasks.push(handleUploadToLinkedIn());
      if (enabledApis.facebook) tasks.push(handleUploadToFacebook());
      if (enabledApis.x) tasks.push(handleUploadToX());
      if (enabledApis.researchGate) tasks.push(handleUploadToResearchGate());
      if (enabledApis.academiaEdu) tasks.push(handleUploadToAcademiaEdu());
      if (enabledApis.medium) tasks.push(handleUploadToMedium());
      if (enabledApis.orcid) tasks.push(handleUploadToOrcid());
      if (enabledApis.bluesky) tasks.push(handleUploadToBluesky());
      if (enabledApis.mastodon) tasks.push(handleUploadToMastodon());
      if (enabledApis.reddit) tasks.push(handleUploadToReddit());
      
      await Promise.all(tasks);
    } catch (err: any) {
      setUploadError(err.message || 'One or more uploads failed.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleUploadToResearchGate = async () => { console.log('Triggering ResearchGate upload...'); };
  const handleUploadToAcademiaEdu = async () => { console.log('Triggering Academia.edu upload...'); };
  const handleUploadToMedium = async () => { console.log('Triggering Medium upload...'); };
  const handleUploadToOrcid = async () => { console.log('Triggering ORCID upload...'); };
  const handleUploadToBluesky = async () => { console.log('Triggering Bluesky upload...'); };
  const handleUploadToMastodon = async () => { console.log('Triggering Mastodon upload...'); };
  const handleUploadToReddit = async () => { console.log('Triggering Reddit upload...'); };

  const handleUploadToGithub = async () => {
    // TODO: Implement GitHub API integration
    console.log('Triggering GitHub upload...');
  };

  const handleUploadToBlogger = async () => {
    // TODO: Implement Blogger API integration
    console.log('Triggering Blogger upload...');
  };

  const handleUploadToSubstack = async () => {
    // TODO: Implement Substack API integration
    console.log('Triggering Substack upload...');
  };

  const handleUploadToLinkedIn = async () => {
    // TODO: Implement LinkedIn API integration
    console.log('Triggering LinkedIn upload...');
  };

  const handleUploadToFacebook = async () => {
    // TODO: Implement Facebook API integration
    console.log('Triggering Facebook upload...');
  };

  const handleUploadToX = async () => {
    // TODO: Implement X (Twitter) API integration
    console.log('Triggering X upload...');
  };

  const handleUploadToFigshare = async () => {
    setIsUploading(true);
    setUploadError(null);
    setUploadProgressMsg('Uploading to Figshare...');
    
    try {
      const res = await fetch('/api/figshare/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: tokenConfig.figshareToken,
          fileName: file?.name,
          fileBase64: base64Data,
          title: metadata.title,
          description: metadata.description,
        }),
      });
      
      if (!res.ok) throw new Error('Figshare upload failed');
      
      const data = await res.json();
      onUploadSuccess(data.articleId, metadata.title, file?.name || 'paper.pdf', 'draft');
    } catch (err: any) {
      setUploadError(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const resetUploader = () => {
    setFile(null);
    setBase64Data('');
    setCreatedDepositionId(null);
    setMetadata({
      title: '',
      upload_type: 'publication',
      publication_type: 'preprint',
      description: '',
      creators: [],
      keywords: [],
      publication_date: new Date().toISOString().split('T')[0],
      access_right: 'open',
      license: 'cc-by-4.0',
      contributors: [],
      alternate_identifiers: [],
      language: 'eng',
      notes: '',
      references: [],
      journal_title: '',
      journal_volume: '',
      journal_issue: '',
      journal_pages: '',
      conference_title: '',
      conference_acronym: '',
      conference_dates: '',
      conference_place: '',
    });
  };

  return (
    <div className="space-y-6" id="uploader-section">
      <AnimatePresence mode="wait">
        {!file ? (
          /* Step 1: Dropzone */
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className={`border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer ${
              isDragging
                ? 'border-indigo-500 bg-indigo-50/50'
                : 'border-slate-300 bg-white hover:border-indigo-400 hover:bg-slate-50/50'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            id="drag-drop-zone"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="application/pdf"
              className="hidden"
            />
            <div className="mx-auto w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-4 shadow-sm">
              <Upload className="w-8 h-8" />
            </div>
            <h3 className="font-sans font-semibold text-slate-800 text-lg">
              Drag & drop your research paper PDF
            </h3>
            <p className="text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
              Or click to browse your local computer. PaperPusher will read the text using Gemini AI to automatically populate all metadata.
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDriveUpload();
              }}
              className="mt-6 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Upload from Google Drive
            </button>
            <div className="flex items-center justify-center gap-2 mt-6 text-xs font-medium text-slate-400 bg-slate-50 border border-slate-100 rounded-lg py-2 px-3 w-fit mx-auto">
              <Bot className="w-4 h-4 text-indigo-500" />
              <span>Powered by Gemini 3.5-flash Document Analysis</span>
            </div>
          </motion.div>
        ) : isExtracting ? (
          /* Step 2: Extraction Loader */
          <motion.div
            key="loader"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="bg-white rounded-2xl p-12 border border-slate-200 text-center flex flex-col items-center justify-center min-h-[400px] shadow-sm"
            id="loading-pane"
          >
            <div className="relative flex items-center justify-center mb-6">
              <div className="w-20 h-20 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
              <Bot className="w-8 h-8 text-indigo-600 absolute animate-pulse" />
            </div>
            <h3 className="font-sans font-bold text-slate-800 text-xl">
              Extracting Paper Metadata...
            </h3>
            <p className="text-sm text-slate-500 mt-2 max-w-sm font-medium animate-pulse">
              {extractionStep}
            </p>
            
            <div className="mt-8 max-w-md w-full bg-slate-50 border border-slate-150 rounded-xl p-4 text-left space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-800 uppercase tracking-wider mb-1">
                <FileText className="w-4 h-4" />
                Selected Document
              </div>
              <div className="text-sm font-semibold text-slate-800 truncate">{file.name}</div>
              <div className="text-xs text-slate-500">File size: {(file.size / (1024 * 1024)).toFixed(2)} MB</div>
            </div>
          </motion.div>
        ) : createdDepositionId ? (
          /* Step 3: Success State */
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-10 border border-emerald-200 text-center shadow-sm max-w-2xl mx-auto space-y-6"
            id="upload-success-pane"
          >
            <div className="mx-auto w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center shadow-sm">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <h3 className="font-sans font-bold text-slate-800 text-2xl">
                Deposition Draft Created Successfully!
              </h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Your research paper PDF and metadata have been securely uploaded as a draft deposition to Zenodo.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-150 rounded-xl p-5 text-left space-y-3 font-sans">
              <div className="grid grid-cols-3 text-xs gap-y-2.5">
                <span className="text-slate-500 font-medium">Deposition ID:</span>
                <span className="col-span-2 text-slate-800 font-mono font-bold">{createdDepositionId}</span>

                <span className="text-slate-500 font-medium">Paper Title:</span>
                <span className="col-span-2 text-slate-800 font-semibold">{metadata.title}</span>

                <span className="text-slate-500 font-medium">File Uploaded:</span>
                <span className="col-span-2 text-slate-800 font-medium truncate">{file.name}</span>

                <span className="text-slate-500 font-medium">Environment:</span>
                <span className="col-span-2">
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800">
                    Zenodo Production
                  </span>
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <a
                href={`https://zenodo.org/uploads/${createdDepositionId}`}
                target="_blank"
                referrerPolicy="no-referrer"
                className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition-all shadow-sm hover:shadow flex items-center justify-center gap-2 cursor-pointer"
              >
                Inspect Draft on Zenodo
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                id="reset-uploader-btn"
                onClick={resetUploader}
                className="w-full sm:w-auto px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Upload Another Paper
              </button>
            </div>
          </motion.div>
        ) : (
          /* Step 4: Metadata Form */
          <motion.div
            key="metadata-form"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full"
            id="metadata-form-pane"
          >
            {/* Bento Card 1: Form Header Banner (Full width) */}
            <div className="lg:col-span-12 bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-sans font-extrabold text-slate-900 text-lg">
                    Verify & Enrich Metadata
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Review and finalize the AI-extracted paper specifications before draft creation.
                  </p>
                </div>
              </div>

              <button
                type="button"
                id="re-analyze-pdf"
                onClick={() => extractMetadata(base64Data, file.name)}
                className="self-start md:self-auto px-4 py-2 border-2 border-slate-200 hover:border-indigo-500 hover:bg-indigo-50/50 text-indigo-600 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Re-Analyze PDF
              </button>
            </div>

            {/* Error alerts span across full width if triggered */}
            {(extractionError || uploadError) && (
              <div className="lg:col-span-12 space-y-3">
                {extractionError && (
                  <div className="p-4 bg-red-50 border-2 border-red-100 rounded-2xl text-xs text-red-800 flex gap-2.5">
                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                    <div>
                      <span className="font-bold">Extraction Warning:</span> {extractionError}
                      <p className="mt-1 font-normal opacity-90">You can still enter the metadata manually in the fields below.</p>
                    </div>
                  </div>
                )}

                {uploadError && (
                  <div className="p-4 bg-rose-50 border-2 border-rose-100 rounded-2xl text-xs text-rose-800 flex gap-2.5">
                    <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
                    <div>
                      <span className="font-bold">Upload Failed:</span> {uploadError}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Bento Card 2: Paper Title & Authors (Two-thirds width) */}
            <div className="lg:col-span-8 bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2.5 py-1 rounded-md uppercase tracking-wider">
                    Core Information
                  </span>
                </div>
                <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-2">
                  Paper Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="metadata-title"
                  value={metadata.title}
                  onChange={(e) => setMetadata({ ...metadata, title: e.target.value })}
                  className="w-full text-sm font-bold text-slate-800 px-3 py-2.5 bg-slate-50 border-2 border-slate-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-colors"
                  placeholder="Enter the official title of the paper"
                />
              </div>

              {/* Creators / Authors */}
              <div className="space-y-4">
                <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                  Creators / Authors <span className="text-red-500">*</span>
                </label>
                
                {/* Authors List */}
                <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                  {metadata.creators.length === 0 ? (
                    <p className="text-xs text-slate-400 italic bg-slate-50/50 p-4 rounded-xl border-2 border-dashed border-slate-200 text-center">
                      No authors added yet. Add an author below.
                    </p>
                  ) : (
                    metadata.creators.map((c, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-indigo-50/40 border-2 border-indigo-100/60 rounded-xl text-xs">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-indigo-950 font-sans">{c.name}</span>
                            {c.orcid && (
                              <span className="inline-flex items-center gap-0.5 text-[9px] bg-emerald-100 text-emerald-800 border border-emerald-200 px-1.5 py-0.5 rounded font-bold font-mono">
                                ORCID {c.orcid}
                              </span>
                            )}
                          </div>
                          {c.affiliation && (
                            <span className="text-indigo-700 font-medium block text-[11px] mt-0.5">
                              {c.affiliation}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeCreator(idx)}
                          className="text-slate-400 hover:text-red-500 transition-colors p-1.5 hover:bg-white rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
 
                {/* Add Author Inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50/80 p-5 rounded-2xl border-2 border-slate-200/60">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1.5 uppercase">
                      Author Name (Last, First)
                    </label>
                    <input
                      type="text"
                      value={newAuthorName}
                      onChange={(e) => setNewAuthorName(e.target.value)}
                      placeholder="e.g. Einstein, Albert"
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCreator();
                        }
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1.5 uppercase">
                      Affiliation (Optional)
                    </label>
                    <input
                      type="text"
                      value={newAuthorAffiliation}
                      onChange={(e) => setNewAuthorAffiliation(e.target.value)}
                      placeholder="e.g. Princeton University"
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCreator();
                        }
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1.5 uppercase">
                      ORCID iD (Optional)
                    </label>
                    <input
                      type="text"
                      value={newAuthorOrcid}
                      onChange={(e) => setNewAuthorOrcid(e.target.value)}
                      placeholder="e.g. 0000-0002-1825-0097"
                      className="w-full text-xs px-3 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addCreator();
                        }
                      }}
                    />
                  </div>
                  <div className="sm:col-span-3 flex justify-end">
                    <button
                      type="button"
                      onClick={addCreator}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Add Creator
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Bento Card 3: Deposit Parameters (One-third width, Dark Slate Premium Theme) */}
            <div className="lg:col-span-4 bg-slate-900 text-white border-2 border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">
                    Deposit Parameters
                  </h4>
                  <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-md uppercase bg-amber-950 text-amber-400 border border-amber-900/50">
                    Production
                  </span>
                </div>

                {/* Upload & Publication Types */}
                <div className="space-y-5">
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">
                      Upload Type
                    </label>
                    <select
                      value={metadata.upload_type}
                      onChange={(e: any) => setMetadata({ ...metadata, upload_type: e.target.value })}
                      className="w-full text-xs px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-100 font-semibold"
                    >
                      {U_TYPES.map(t => (
                        <option key={t.value} value={t.value} className="bg-slate-900 text-white">{t.label}</option>
                      ))}
                    </select>
                  </div>

                  {metadata.upload_type === 'publication' && (
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-2">
                        Publication Type
                      </label>
                      <select
                        value={metadata.publication_type}
                        onChange={(e: any) => setMetadata({ ...metadata, publication_type: e.target.value })}
                        className="w-full text-xs px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-100 font-semibold"
                      >
                        {P_TYPES.map(t => (
                          <option key={t.value} value={t.value} className="bg-slate-900 text-white">{t.label}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Publication Date */}
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 opacity-80 text-slate-400" />
                      Publication Date
                    </label>
                    <input
                      type="date"
                      value={metadata.publication_date}
                      onChange={(e) => setMetadata({ ...metadata, publication_date: e.target.value })}
                      className="w-full text-xs px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-100 font-semibold"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-5 mt-6 border-t border-slate-800 text-[10px] text-slate-500 leading-normal font-medium">
                Digital Object Identifier (DOI) will be automatically assigned depending on parameters.
              </div>
            </div>

            {/* Bento Card 4: Abstract / Description & Keywords (Two-thirds width) */}
            <div className="lg:col-span-8 bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col space-y-6">
              <div>
                <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-2.5">
                  Abstract / Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="metadata-description"
                  value={metadata.description}
                  onChange={(e) => setMetadata({ ...metadata, description: e.target.value })}
                  rows={6}
                  className="w-full text-sm px-3 py-2.5 bg-slate-50 border-2 border-slate-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-colors font-sans"
                  placeholder="Enter full abstract or a detailed scientific description of the research paper..."
                />
              </div>

              {/* Keywords Tagging */}
              <div>
                <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-2.5">
                  Keywords / Subject Tags
                </label>
                <div className="border-2 border-slate-200 rounded-xl p-3 bg-slate-50 flex flex-wrap gap-2 items-center">
                  {metadata.keywords?.map((kw, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5 text-xs bg-indigo-50 border border-indigo-100 text-indigo-800 px-2.5 py-1 rounded-lg font-bold">
                      <Tag className="w-3 h-3 opacity-60" />
                      {kw}
                      <button
                        type="button"
                        onClick={() => removeKeyword(kw)}
                        className="hover:text-red-500 opacity-60 hover:opacity-100 text-indigo-950 transition-opacity ml-0.5 cursor-pointer font-black text-[13px]"
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyDown={handleKeywordKeyDown}
                    placeholder="Type keyword and press Enter"
                    className="flex-1 bg-transparent border-none outline-none text-xs text-slate-800 min-w-[150px]"
                  />
                </div>
              </div>
            </div>

            {/* Bento Card 5: Access & Licensing (One-third width) */}
            <div className="lg:col-span-4 bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
              <div className="space-y-6">
                <div className="pb-3 border-b border-slate-150">
                  <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                    Access & Licensing
                  </h4>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase mb-2">
                      Access Right
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['open', 'restricted'] as const).map(right => (
                        <button
                          key={right}
                          type="button"
                          onClick={() => setMetadata({ ...metadata, access_right: right })}
                          className={`py-2.5 px-1.5 text-center rounded-xl border-2 text-xs font-bold transition-all cursor-pointer ${
                            metadata.access_right === right
                              ? 'bg-indigo-50 border-indigo-300 text-indigo-700 shadow-sm'
                              : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                          }`}
                        >
                          {right === 'open' ? 'Open Access' : 'Restricted'}
                        </button>
                      ))}
                    </div>
                  </div>

                  {metadata.access_right === 'open' && (
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 uppercase mb-2">
                        License Type
                      </label>
                      <select
                        value={metadata.license}
                        onChange={(e) => setMetadata({ ...metadata, license: e.target.value })}
                        className="w-full text-xs px-3 py-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-semibold text-slate-700"
                      >
                        {LICENSES.map(l => (
                          <option key={l.value} value={l.value}>{l.label}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-slate-50 p-4 border border-slate-100 rounded-xl text-[11px] text-slate-500 leading-relaxed font-medium mt-6">
                <Shield className="w-4 h-4 text-indigo-500 inline mr-1 -mt-0.5" />
                Select open access policies to allow free public citations of your publications.
              </div>
            </div>

            {/* Bento Card 5b: Advanced Academic Metadata (Highly Recommended) */}
            <div className="lg:col-span-12 bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col space-y-6" id="advanced-metadata-card">
              <div
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-150 cursor-pointer select-none"
                onClick={() => setShowAdvanced(!showAdvanced)}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl shrink-0">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-sans font-bold text-slate-900 text-sm flex items-center gap-2">
                      Advanced Academic Metadata
                      <span className="text-[10px] bg-indigo-100 text-indigo-800 font-extrabold px-2 py-0.5 rounded-full font-sans">
                        AI Enriched
                      </span>
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5 font-sans">
                      Personal/academic URLs, alternate identifiers, supervisors, bibliographies, and venue details.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-[10px] text-slate-400 font-mono hidden md:block">
                    Alt IDs: {metadata.alternate_identifiers?.length || 0} | Contribs: {metadata.contributors?.length || 0} | Refs: {metadata.references?.length || 0}
                  </div>
                  <button
                    type="button"
                    className="px-3.5 py-1.5 border-2 border-slate-200 hover:border-indigo-400 hover:bg-slate-50 text-slate-700 hover:text-indigo-600 rounded-xl text-xs font-bold transition-all cursor-pointer font-sans"
                  >
                    {showAdvanced ? 'Hide Advanced Options' : 'Show Advanced Options'}
                  </button>
                </div>
              </div>

              {showAdvanced && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-2 font-sans" id="advanced-fields-grid">
                  {/* Left Column: Alternate Identifiers & Author URLs (col-span-6) */}
                  <div className="md:col-span-6 space-y-4">
                    <div className="bg-slate-50/50 p-4 border border-slate-150 rounded-2xl space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                          Author URLs & Alternate Identifiers
                        </label>
                        <span className="text-[9px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wider">
                          Alt Identifiers
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Links to authors' university profiles, Google Scholar, ResearchGate, LinkedIn, or related Git repositories (e.g. GitHub/GitLab).
                      </p>

                      {/* Alt IDs List */}
                      <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1">
                        {!metadata.alternate_identifiers || metadata.alternate_identifiers.length === 0 ? (
                          <div className="text-[11px] text-slate-400 italic py-3 text-center border border-dashed border-slate-200 bg-white rounded-xl">
                            No alternate identifiers yet.
                          </div>
                        ) : (
                          metadata.alternate_identifiers.map((item, idx) => (
                            <div key={idx} className="flex items-center justify-between p-2 bg-white border border-slate-200 rounded-xl text-xs">
                              <div className="truncate pr-2">
                                <span className="font-mono text-[9px] uppercase font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded mr-1.5">
                                  {item.scheme}
                                </span>
                                <span className="text-slate-700 font-medium truncate inline-block max-w-[240px] align-middle" title={item.identifier}>
                                  {item.identifier}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeAltIdentifier(idx)}
                                className="text-slate-400 hover:text-red-500 hover:bg-slate-50 p-1 rounded-md transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Add Alt ID Form */}
                      <div className="flex gap-2 bg-white p-2.5 border border-slate-200 rounded-xl">
                        <select
                          value={newAltIdScheme}
                          onChange={(e) => setNewAltIdScheme(e.target.value)}
                          className="text-[11px] font-bold text-slate-700 bg-slate-50 border-0 outline-none rounded-lg p-1.5 cursor-pointer font-sans"
                        >
                          <option value="url">URL / Website</option>
                          <option value="doi">DOI (Other)</option>
                          <option value="arxiv">ArXiv ID</option>
                          <option value="orcid">ORCID</option>
                          <option value="gnd">GND</option>
                        </select>
                        <input
                          type="text"
                          value={newAltIdIdentifier}
                          onChange={(e) => setNewAltIdIdentifier(e.target.value)}
                          placeholder="e.g. https://github.com/academic/repo"
                          className="flex-1 text-xs px-2 py-1.5 outline-none bg-slate-50 border-0 rounded-lg focus:ring-1 focus:ring-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={addAltIdentifier}
                          className="p-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition-colors cursor-pointer shrink-0"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Bibliography References */}
                    <div className="bg-slate-50/50 p-4 border border-slate-150 rounded-2xl space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                          Bibliography References / Citations
                        </label>
                        <span className="text-[9px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wider">
                          References
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Extracts prominent citations from the paper to automatically link them as Zenodo bibliography indexes.
                      </p>

                      {/* References List */}
                      <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                        {!metadata.references || metadata.references.length === 0 ? (
                          <div className="text-[11px] text-slate-400 italic py-3 text-center border border-dashed border-slate-200 bg-white rounded-xl">
                            No bibliography citations yet.
                          </div>
                        ) : (
                          metadata.references.map((ref, idx) => (
                            <div key={idx} className="flex items-start justify-between gap-2 p-2 bg-white border border-slate-200 rounded-xl text-xs">
                              <span className="text-slate-600 font-medium leading-normal pr-1 flex-1 text-[11px] break-all font-sans">
                                <span className="font-bold text-slate-400 mr-1">[{idx + 1}]</span>
                                {ref}
                              </span>
                              <button
                                type="button"
                                onClick={() => removeReference(idx)}
                                className="text-slate-400 hover:text-red-500 hover:bg-slate-50 p-1 rounded-md transition-colors cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Add Reference Form */}
                      <div className="flex gap-2 bg-white p-2.5 border border-slate-200 rounded-xl">
                        <input
                          type="text"
                          value={newReference}
                          onChange={(e) => setNewReference(e.target.value)}
                          placeholder="Paste full text citation or bibliography item..."
                          className="flex-1 text-xs px-2.5 py-1.5 outline-none bg-slate-50 border-0 rounded-lg focus:ring-1 focus:ring-indigo-500 font-sans"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addReference();
                            }
                          }}
                        />
                        <button
                          type="button"
                          onClick={addReference}
                          className="p-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition-colors cursor-pointer shrink-0"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Contributors & Venue Details & Notes (col-span-6) */}
                  <div className="md:col-span-6 space-y-4">
                    {/* Contributors section */}
                    <div className="bg-slate-50/50 p-4 border border-slate-150 rounded-2xl space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                          Contributors (Supervisors / Editors / Funders)
                        </label>
                        <span className="text-[9px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wider">
                          Contributors
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Acknowledge editors, research advisors, thesis supervisors, program chairs, or corporate sponsors.
                      </p>

                      {/* Contributors List */}
                      <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                        {!metadata.contributors || metadata.contributors.length === 0 ? (
                          <div className="text-[11px] text-slate-400 italic py-3 text-center border border-dashed border-slate-200 bg-white rounded-xl">
                            No contributors yet.
                          </div>
                        ) : (
                          metadata.contributors.map((contrib, idx) => (
                            <div key={idx} className="flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-xl text-xs">
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-slate-800">{contrib.name}</span>
                                  <span className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                                    {contrib.type}
                                  </span>
                                </div>
                                {(contrib.affiliation || contrib.orcid) && (
                                  <div className="text-[10px] text-slate-500 mt-0.5 font-medium">
                                    {contrib.affiliation || ''} {contrib.orcid ? `(ORCID: ${contrib.orcid})` : ''}
                                  </div>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => removeContributor(idx)}
                                className="text-slate-400 hover:text-red-500 hover:bg-slate-50 p-1 rounded-md transition-colors cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Add Contributor Form */}
                      <div className="bg-white p-3 border border-slate-200 rounded-xl space-y-2.5">
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={newContribName}
                            onChange={(e) => setNewContribName(e.target.value)}
                            placeholder="Name (Last, First)"
                            className="text-xs px-2 py-1.5 bg-slate-50 border-0 rounded-lg focus:ring-1 focus:ring-indigo-500 font-sans"
                          />
                          <select
                            value={newContribType}
                            onChange={(e) => setNewContribType(e.target.value)}
                            className="text-xs px-2 py-1.5 bg-slate-50 border-0 rounded-lg text-slate-700 outline-none cursor-pointer font-sans font-medium"
                          >
                            <option value="Supervisor">Supervisor</option>
                            <option value="Editor">Editor</option>
                            <option value="Funder">Funder</option>
                            <option value="Sponsor">Sponsor</option>
                            <option value="Researcher">Researcher</option>
                            <option value="ContactPerson">Contact Person</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={newContribAffiliation}
                            onChange={(e) => setNewContribAffiliation(e.target.value)}
                            placeholder="Affiliation / Org (Optional)"
                            className="text-xs px-2 py-1.5 bg-slate-50 border-0 rounded-lg focus:ring-1 focus:ring-indigo-500 font-sans"
                          />
                          <input
                            type="text"
                            value={newContribOrcid}
                            onChange={(e) => setNewContribOrcid(e.target.value)}
                            placeholder="ORCID iD (Optional)"
                            className="text-xs px-2 py-1.5 bg-slate-50 border-0 rounded-lg focus:ring-1 focus:ring-indigo-500 font-mono"
                          />
                        </div>
                        <div className="flex justify-end pt-1">
                          <button
                            type="button"
                            onClick={addContributor}
                            className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1 shadow-sm cursor-pointer font-sans"
                          >
                            <Plus className="w-3.5 h-3.5" /> Add Contributor
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Language & Venue / Venue details */}
                    <div className="bg-slate-50/50 p-4 border border-slate-150 rounded-2xl space-y-4">
                      <div className="flex items-center justify-between">
                        <label className="block text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                          Language & Notes
                        </label>
                        <span className="text-[9px] text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wider">
                          General Info
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2 items-center">
                        <label className="text-xs font-bold text-slate-600 col-span-1 font-sans">
                          Language Code:
                        </label>
                        <input
                          type="text"
                          value={metadata.language}
                          onChange={(e) => setMetadata({ ...metadata, language: e.target.value })}
                          placeholder="e.g. eng, fre, ger"
                          className="text-xs px-2.5 py-1.5 col-span-2 bg-white border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 font-semibold font-mono text-center"
                          title="Three letter ISO 639 code"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1.5 font-sans">
                          Funding Details / Admin Notes
                        </label>
                        <textarea
                          value={metadata.notes}
                          onChange={(e) => setMetadata({ ...metadata, notes: e.target.value })}
                          rows={2}
                          className="w-full text-xs px-2.5 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 font-sans"
                          placeholder="Acknowledge EU Horizon projects, NSF grants, or specify custom administrative logs..."
                        />
                      </div>

                      {/* Conditional Venue details - Journal Article */}
                      {metadata.upload_type === 'publication' && metadata.publication_type === 'article' && (
                        <div className="border-t border-slate-200/80 pt-3 space-y-2">
                          <label className="block text-[11px] font-bold text-indigo-900 uppercase tracking-wide font-sans">
                            Journal Publication details
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={metadata.journal_title}
                              onChange={(e) => setMetadata({ ...metadata, journal_title: e.target.value })}
                              placeholder="Journal Title"
                              className="text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 font-semibold font-sans"
                            />
                            <input
                              type="text"
                              value={metadata.journal_pages}
                              onChange={(e) => setMetadata({ ...metadata, journal_pages: e.target.value })}
                              placeholder="Pages (e.g. 104-112)"
                              className="text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 font-semibold font-sans"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={metadata.journal_volume}
                              onChange={(e) => setMetadata({ ...metadata, journal_volume: e.target.value })}
                              placeholder="Volume"
                              className="text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 font-semibold font-sans"
                            />
                            <input
                              type="text"
                              value={metadata.journal_issue}
                              onChange={(e) => setMetadata({ ...metadata, journal_issue: e.target.value })}
                              placeholder="Issue / Number"
                              className="text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 font-semibold font-sans"
                            />
                          </div>
                        </div>
                      )}

                      {/* Conditional Venue details - Conference Paper */}
                      {metadata.upload_type === 'publication' && metadata.publication_type === 'conferencepaper' && (
                        <div className="border-t border-slate-200/80 pt-3 space-y-2">
                          <label className="block text-[11px] font-bold text-indigo-900 uppercase tracking-wide font-sans">
                            Conference Event details
                          </label>
                          <input
                            type="text"
                            value={metadata.conference_title}
                            onChange={(e) => setMetadata({ ...metadata, conference_title: e.target.value })}
                            placeholder="Conference Title (e.g. NeurIPS 2024)"
                            className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 font-semibold font-sans"
                          />
                          <div className="grid grid-cols-3 gap-2">
                            <input
                              type="text"
                              value={metadata.conference_acronym}
                              onChange={(e) => setMetadata({ ...metadata, conference_acronym: e.target.value })}
                              placeholder="Acronym"
                              className="text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 font-semibold font-sans"
                            />
                            <input
                              type="text"
                              value={metadata.conference_dates}
                              onChange={(e) => setMetadata({ ...metadata, conference_dates: e.target.value })}
                              placeholder="Dates"
                              className="text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 font-semibold font-sans"
                            />
                            <input
                              type="text"
                              value={metadata.conference_place}
                              onChange={(e) => setMetadata({ ...metadata, conference_place: e.target.value })}
                              placeholder="Place / City"
                              className="text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:ring-1 focus:ring-indigo-500 font-semibold font-sans"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bento Card 6: Source File & Actions Footer (Full width, grey styled footer panel) */}
            <div className="lg:col-span-12 bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
              {/* Left Side: Source File details */}
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
                    Source Document File
                  </span>
                  <div className="text-sm font-bold text-slate-800 truncate max-w-md" title={file.name}>
                    {file.name}
                  </div>
                  <div className="text-xs text-slate-500 font-medium">
                    Size: {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </div>
                </div>
              </div>

              {/* Checkboxes for API opt-outs */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-4 grid grid-cols-4 gap-3 text-xs font-semibold text-slate-700">
                {Object.keys(enabledApis).map(api => (
                  <label key={api} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={enabledApis[api]} onChange={() => setEnabledApis(prev => ({...prev, [api]: !prev[api]}))} className="accent-indigo-600" />
                    {api.charAt(0).toUpperCase() + api.slice(1)}
                  </label>
                ))}
              </div>

              {/* Right Side: Action buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">

                <button
                  type="button"
                  id="reset-uploader-btn-back"
                  onClick={resetUploader}
                  className="px-5 py-3 border-2 border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-600 text-xs font-bold rounded-xl transition-all cursor-pointer text-center"
                >
                  Choose Different File
                </button>

                <button
                  type="button"
                  id="paper-pusher-btn"
                  onClick={handlePaperPusher}
                  disabled={isUploading}
                  className={`px-6 py-3 text-white text-xs font-black rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer ${
                    isUploading
                      ? 'bg-slate-400 cursor-not-allowed'
                      : 'bg-amber-600 hover:bg-amber-700 shadow-amber-100 hover:shadow-lg hover:shadow-amber-100'
                  }`}
                >
                  {isUploading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>{uploadProgressMsg}</span>
                    </>
                  ) : (
                    <>
                      <Globe className="w-4 h-4" />
                      <span>PaperPusher</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

