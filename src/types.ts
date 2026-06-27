export interface ZenodoCreator {
  name: string; // Format: "Lastname, Firstname"
  affiliation?: string;
  orcid?: string; // ORCID iD
}

export interface ZenodoContributor {
  name: string;
  affiliation?: string;
  orcid?: string;
  type: 'ContactPerson' | 'DataCollector' | 'DataCurator' | 'DataManager' | 'Distributor' | 'Editor' | 'Funder' | 'HostingInstitution' | 'ImageEditor' | 'Other' | 'Producer' | 'ProjectLeader' | 'ProjectManager' | 'ProjectMember' | 'RegistrationAgency' | 'RegistrationAuthority' | 'RelatedPerson' | 'Researcher' | 'ResearchGroup' | 'RightsHolder' | 'Sponsor' | 'Supervisor' | 'WorkPackageLeader' | string;
}

export interface ZenodoAlternateIdentifier {
  identifier: string;
  scheme: 'url' | 'doi' | 'orcid' | 'gnd' | 'ark' | 'arxiv' | 'bibcode' | 'handle' | 'isbn' | 'issn' | 'pmid' | 'purl' | 'urn' | 'wos' | string;
}

export interface ZenodoMetadata {
  title: string;
  upload_type: 'publication' | 'poster' | 'presentation' | 'dataset' | 'image' | 'video' | 'software' | 'other';
  publication_type?: 'article' | 'section' | 'book' | 'conferencepaper' | 'patent' | 'thesis' | 'technicalnote' | 'workingpaper' | 'preprint' | 'deliverable' | 'milestone' | 'proposal' | 'report' | 'other';
  description: string;
  creators: ZenodoCreator[];
  contributors?: ZenodoContributor[];
  alternate_identifiers?: ZenodoAlternateIdentifier[];
  keywords?: string[];
  publication_date?: string; // YYYY-MM-DD
  access_right?: 'open' | 'embargoed' | 'restricted' | 'closed';
  license?: string;
  doi?: string;
  language?: string; // ISO 639-2 or 639-3 three letter code, e.g. "eng"
  notes?: string;
  references?: string[];
  journal_title?: string;
  journal_volume?: string;
  journal_issue?: string;
  journal_pages?: string;
  conference_title?: string;
  conference_acronym?: string;
  conference_dates?: string;
  conference_place?: string;
}

export interface ZenodoFile {
  id?: string;
  key?: string; // filename in bucket files
  filename?: string; // filename in older api versions
  filesize?: number;
  size?: number;
  checksum?: string;
}

export interface ZenodoDeposition {
  id: number;
  conceptrecid?: string;
  created: string;
  modified: string;
  state: 'done' | 'unsubmitted' | string; // 'done' = published, 'unsubmitted' = draft
  submitted: boolean;
  links: {
    bucket?: string;
    html?: string;
    self?: string;
    publish?: string;
    discard?: string;
    files?: string;
  };
  metadata: ZenodoMetadata;
  files?: ZenodoFile[];
}

export interface TokenConfig {
  sandboxToken?: string;
  productionToken?: string;
  figshareToken?: string;
  archiveOrgToken?: string;
  githubToken?: string;
  bloggerToken?: string;
  bloggerBlogId?: string;
  substackToken?: string;
  substackPublicationId?: string;
  linkedinToken?: string;
  facebookToken?: string;
  xToken?: string;
  researchGateToken?: string;
  academiaEduToken?: string;
  mediumToken?: string;
  orcidToken?: string;
  blueskyToken?: string;
  mastodonToken?: string;
  redditToken?: string;
  redditUsername?: string;
  activeEnv?: 'sandbox' | 'production';
  geminiApiKey?: string;
}

export interface HistoryItem {
  id: string;
  depositionId: number;
  title: string;
  fileName: string;
  env: 'sandbox' | 'production';
  timestamp: string;
  status: 'draft' | 'published';
  doi?: string;
}

export interface ExtractionResult {
  title: string;
  creators: ZenodoCreator[];
  description: string;
  keywords: string[];
  publication_date: string;
  upload_type: 'publication' | 'poster' | 'presentation' | 'dataset' | 'image' | 'video' | 'software' | 'other';
  publication_type?: 'article' | 'section' | 'book' | 'conferencepaper' | 'patent' | 'thesis' | 'technicalnote' | 'workingpaper' | 'preprint' | 'deliverable' | 'milestone' | 'proposal' | 'report' | 'other';
  contributors?: ZenodoContributor[];
  alternate_identifiers?: ZenodoAlternateIdentifier[];
  language?: string;
  notes?: string;
  references?: string[];
  journal_title?: string;
  journal_volume?: string;
  journal_issue?: string;
  journal_pages?: string;
  conference_title?: string;
  conference_acronym?: string;
  conference_dates?: string;
  conference_place?: string;
}

declare global {
  interface Window {
    gapi: any;
    google: any;
  }
}
