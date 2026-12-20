import React, { useState, useMemo, useEffect } from 'react';
import {
  Search, ShieldCheck, BookOpen, GitPullRequest, ClipboardCheck,
  AlertTriangle, Scale, ArrowUpRight, Star, ExternalLink,
  Link2, Check, Copy, ChevronDown, ChevronRight, Settings, X, RotateCcw
} from 'lucide-react';

// ============================================================================
// 1. CENTRAL SHAREPOINT LINKS (Paste your permanent SharePoint URLs here)
// ============================================================================

// Paste your SharePoint Site URL here (e.g., 'https://sifcaci0.sharepoint.com/sites/GREL-IntegratedManagementSystem')
// so the Search button can search content across your SitePages & Documents.
const SHAREPOINT_SITE_URL = '';

const QUICK_ACTIONS = [
  {
    id: 'qa-policy',
    title: 'IMS Policy & Manual',
    subtitle: 'Tier 1 Governance & Scope (Clauses 4–5)',
    url: ''
  },
  {
    id: 'qa-process',
    title: 'Process Ownership Map',
    subtitle: 'Process owners, mandates & SharePoint sites',
    url: ''
  },
  {
    id: 'qa-audit',
    title: 'Audit & Management Review',
    subtitle: 'Internal audit programme & Clause 9.3 minutes',
    url: ''
  },
  {
    id: 'qa-capa',
    title: 'Systemic CAPA Register',
    subtitle: 'Cross-process corrective actions (Clause 10.2)',
    url: ''
  }
];

const GOVERNANCE_SECTIONS = [
  {
    id: 'governance',
    title: 'Governance, Policy & Leadership',
    caption: 'IMS direction, policy commitments & authorities (Clauses 4 & 5)',
    standard: 'Integrated',
    icon: ShieldCheck,
    items: [
      { id: 'gov-1', title: 'GREL Integrated IMS Policy (QMS · EMS · OHS)', tag: 'Controlled Doc', url: '' },
      { id: 'gov-2', title: 'IMS Scope, Context & Interested Parties Manual', tag: 'Manual', url: '' },
      { id: 'gov-3', title: 'Roles, Responsibilities & Governance Authorities', tag: 'Register', url: '' },
      { id: 'gov-4', title: 'IMS Objectives & Executive Scorecard', tag: 'SharePoint List', url: '' }
    ]
  },
  {
    id: 'docs',
    title: 'Documented Information Control',
    caption: 'Master document register & governance procedures (Clause 7.5)',
    standard: 'ISO 9001',
    icon: BookOpen,
    items: [
      { id: 'doc-1', title: 'Master Controlled Governance Documents Library', tag: 'Library', url: '' },
      { id: 'doc-2', title: 'Document Creation, Review & Approval Procedure', tag: 'SOP', url: '' },
      { id: 'doc-3', title: 'Records Retention & Archiving Schedule', tag: 'Schedule', url: '' },
      { id: 'doc-4', title: 'Document Change Request Register', tag: 'SharePoint List', url: '' }
    ]
  },
  {
    id: 'processes',
    title: 'Governed Process Workspaces',
    caption: 'Direct links to each process SharePoint site for operational records & checklists',
    standard: 'Integrated',
    icon: GitPullRequest,
    items: [
      { id: 'prc-1', title: 'Factory & Plantation Operations SharePoint', tag: 'Process Site', url: '' },
      { id: 'prc-2', title: 'Site Health, Safety & Environment (HSE) Hub', tag: 'Process Site', url: '' },
      { id: 'prc-3', title: 'Procurement & External Providers Workspace', tag: 'Process Site', url: '' },
      { id: 'prc-4', title: 'Fleet, Assets & Preventive Maintenance Site', tag: 'Process Site', url: '' },
      { id: 'prc-5', title: 'People, Competence & Training Hub', tag: 'Process Site', url: '' },
      { id: 'prc-6', title: 'Customer & Commercial Delivery Workspace', tag: 'Process Site', url: '' }
    ]
  },
  {
    id: 'audits',
    title: 'Audits & Management Review',
    caption: 'System assurance, internal audits & executive reviews (Clause 9)',
    standard: 'Integrated',
    icon: ClipboardCheck,
    items: [
      { id: 'aud-1', title: 'Annual Internal System Audit Programme', tag: 'SharePoint List', url: '' },
      { id: 'aud-2', title: 'Executive Management Review Schedule & Minutes', tag: 'Library', url: '' },
      { id: 'aud-3', title: 'External Certification & Surveillance Audit Tracker', tag: 'SharePoint List', url: '' },
      { id: 'aud-4', title: 'System Audit Findings & Observations Register', tag: 'SharePoint List', url: '' }
    ]
  },
  {
    id: 'capas',
    title: 'Systemic Non-Conformities & CAPA',
    caption: 'Cross-process corrective actions & effectiveness review (Clause 10)',
    standard: 'Integrated',
    icon: AlertTriangle,
    items: [
      { id: 'cap-1', title: 'Systemic CAPA & Non-Conformity Register', tag: 'SharePoint List', url: '' },
      { id: 'cap-2', title: 'Corrective Action & Root Cause Governance SOP', tag: 'SOP', url: '' },
      { id: 'cap-3', title: 'Management of Change (MOC) Governance Register', tag: 'SharePoint List', url: '' }
    ]
  },
  {
    id: 'risk',
    title: 'Strategic Risk & Legal Compliance',
    caption: 'Enterprise governance risks & statutory obligations (Clause 6)',
    standard: 'ISO 14001',
    icon: Scale,
    items: [
      { id: 'rsk-1', title: 'Enterprise Strategic Risk & Opportunity Register', tag: 'SharePoint List', url: '' },
      { id: 'rsk-2', title: 'Legal & Regulatory Compliance Register', tag: 'SharePoint List', url: '' },
      { id: 'rsk-3', title: 'Semi-Annual Legal Compliance Evaluation Log', tag: 'SharePoint List', url: './Compliance_Evaluation.html' }
    ]
  }
];

const STORAGE_KEY = 'grel_ims_landing_links_v1';

// ============================================================================
// 2. REACT GOVERNANCE LANDING PAGE COMPONENT
// ============================================================================

export default function GRELIMSLanding() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [favourites, setFavourites] = useState([]);
  const [collapsed, setCollapsed] = useState({});
  const [spSiteUrl, setSpSiteUrl] = useState(() => {
    try {
      return localStorage.getItem('grel_sp_site_url') || SHAREPOINT_SITE_URL;
    } catch {
      return SHAREPOINT_SITE_URL;
    }
  });
  const [linksMap, setLinksMap] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [showLinkManager, setShowLinkManager] = useState(false);
  const [copiedConfig, setCopiedConfig] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(linksMap));
      localStorage.setItem('grel_sp_site_url', spSiteUrl);
    } catch {
      // Ignore storage restrictions inside strict iframe sandboxes
    }
  }, [linksMap, spSiteUrl]);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const toggleFav = (id) => {
    setFavourites((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleCollapse = (id) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getUrl = (id, fallback = '') => (linksMap[id] !== undefined ? linksMap[id] : fallback);

  const configuredCount = useMemo(() => {
    let count = 0;
    [...QUICK_ACTIONS, ...GOVERNANCE_SECTIONS.flatMap((s) => s.items)].forEach((x) => {
      if (getUrl(x.id, x.url).trim()) count++;
    });
    return count;
  }, [linksMap]);

  const filteredSections = useMemo(() => {
    const q = search.trim().toLowerCase();
    return GOVERNANCE_SECTIONS.map((sec) => {
      const matchingItems = sec.items.filter((item) => {
        if (filter === 'FAV' && !favourites.includes(item.id) && !favourites.includes(sec.id)) return false;
        if (filter !== 'ALL' && filter !== 'FAV' && sec.standard !== filter && sec.standard !== 'Integrated') return false;
        if (!q) return true;
        return (
          sec.title.toLowerCase().includes(q) ||
          sec.caption.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.tag.toLowerCase().includes(q)
        );
      });
      return { ...sec, items: matchingItems };
    }).filter((sec) => sec.items.length > 0);
  }, [search, filter, favourites]);

  const copyConfigSnippet = () => {
    const json = JSON.stringify(linksMap, null, 2);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(json).catch(() => {});
    }
    setCopiedConfig(true);
    notify('Link configuration JSON copied to clipboard.');
    setTimeout(() => setCopiedConfig(false), 2500);
  };

  // Launches SharePoint's native search scoped specifically to SitePages & Documents
  // (Works reliably even when hosted externally in an iframe without cross-origin API blocks)
  const handleSitePagesSearch = (e) => {
    if (e) e.preventDefault();
    const q = search.trim();
    const base = spSiteUrl.trim().replace(/\/$/, '');
    if (!base) {
      setShowLinkManager(true);
      notify('Enter your SharePoint Site URL in Configure Links to search Site Pages & Documents.');
      return;
    }
    // Opens SharePoint search scoped to SitePages and Document Libraries on your site
    const scopeFilter = encodeURIComponent(`path:"${base}/SitePages" OR path:"${base}"`);
    const searchUrl = `${base}/_layouts/15/search.aspx/siteall?q=${encodeURIComponent(q || '*')}&f=${scopeFilter}`;
    window.open(searchUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#f4f7f6] text-slate-900 font-sans antialiased">
      {/* Compact Top Bar tailored for SharePoint Embed Container */}
      <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="w-full px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-[#40B253] text-white font-black text-xl flex items-center justify-center shadow-xs">
              G
            </div>
            <div>
              <div className="font-extrabold text-slate-900 text-lg leading-tight">
                GREL <span className="text-[#40B253]">IMS</span> Portal
              </div>
              <div className="text-xs font-medium text-slate-500">
                Integrated Management System · Governance Hub
              </div>
            </div>
          </div>

          {/* Search Input + Dedicated SitePages & Document Search Button */}
          <form onSubmit={handleSitePagesSearch} className="flex-1 min-w-[260px] max-w-xl flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter hub or search SitePages & documents..."
                className="w-full pl-10 pr-3 py-2.5 text-sm font-medium bg-slate-100 border border-slate-200 rounded-xl focus:bg-white focus:border-[#40B253] outline-none transition-all"
              />
            </div>
            <button
              type="submit"
              title="Search full content of pages in SitePages & SharePoint documents"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#40B253] hover:bg-[#359a46] text-white text-sm font-bold shrink-0 shadow-xs transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>Search SitePages</span>
            </button>
          </form>

          <button
            onClick={() => setShowLinkManager(true)}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold shrink-0 transition-colors"
          >
            <Link2 className="w-4 h-4 text-[#40B253]" />
            <span>Configure Links</span>
            <span className="px-1.5 py-0.5 rounded-md bg-white/15 text-xs">
              {configuredCount}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content — Sized cleanly for SharePoint's Content Canvas */}
      <main className="w-full px-4 sm:px-6 py-5 sm:py-6 space-y-6">
        {/* Compact Governance Banner */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-2xs relative overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#40B253]" />
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#40B253]/12 text-[#1f632a] text-xs font-extrabold">
              <span className="w-2 h-2 rounded-full bg-[#40B253]" />
              One System · Clear Governance · Process Accountability
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">
              GREL Integrated Management System Hub
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              Central governance directory for GREL’s IMS Policy, Manuals, System Audits, and Management Review. Each process maintains its operational checklists and records inside its dedicated SharePoint workspace.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 shrink-0">
            {[
              { code: 'ISO 9001', label: 'Quality' },
              { code: 'ISO 14001', label: 'Environment' },
              { code: 'ISO 45001', label: 'Health & Safety' }
            ].map((std) => (
              <div
                key={std.code}
                className="px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-200 text-center"
              >
                <div className="text-sm font-extrabold text-[#1f632a]">{std.code}</div>
                <div className="text-xs font-medium text-slate-600 mt-0.5">{std.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Actions Row */}
        <section className="space-y-3">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">Quick Governance Access</h2>
            <p className="text-sm text-slate-600">Direct shortcuts to core management system lists and documents</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {QUICK_ACTIONS.map((qa) => {
              const url = getUrl(qa.id, qa.url);
              return (
                <a
                  key={qa.id}
                  href={url || '#'}
                  target={url ? '_blank' : undefined}
                  rel={url ? 'noopener noreferrer' : undefined}
                  onClick={(e) => {
                    if (!url) {
                      e.preventDefault();
                      setShowLinkManager(true);
                      notify(`Paste the SharePoint URL for "${qa.title}" in Configure Links.`);
                    }
                  }}
                  className="group bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs hover:border-[#40B253] hover:shadow-md transition-all flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[15px] font-bold text-slate-900 group-hover:text-[#1f632a] truncate">
                      {qa.title}
                    </div>
                    <div className="text-xs sm:text-[13px] text-slate-600 mt-1 line-clamp-1">{qa.subtitle}</div>
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-[#40B253]/12 text-[#1f632a] flex items-center justify-center shrink-0 group-hover:bg-[#40B253] group-hover:text-white transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        {/* Governance Directory Section */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">Management System Governance Directory</h2>
              <p className="text-sm text-slate-600">
                Browse system-level governance libraries or launch process SharePoint sites for operational checklists & records
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: 'ALL', label: 'All Topics' },
                { id: 'FAV', label: `★ Starred (${favourites.length})` },
                { id: 'ISO 9001', label: 'ISO 9001' },
                { id: 'ISO 14001', label: 'ISO 14001' },
                { id: 'ISO 45001', label: 'ISO 45001' }
              ].map((pill) => (
                <button
                  key={pill.id}
                  onClick={() => setFilter(pill.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold border transition-colors ${
                    filter === pill.id
                      ? 'bg-[#40B253] text-white border-[#40B253]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {filteredSections.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
              <div className="text-base font-bold text-slate-800">No matching governance links in the directory</div>
              <p className="text-sm text-slate-600">
                Want to search inside the content of your SharePoint <strong>SitePages</strong> and document libraries for “{search}”?
              </p>
              <div className="flex items-center justify-center gap-2.5 pt-1">
                <button
                  onClick={handleSitePagesSearch}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#40B253] hover:bg-[#359a46] text-white text-sm font-bold"
                >
                  <Search className="w-4 h-4" />
                  Search SitePages Content
                </button>
                <button
                  onClick={() => {
                    setSearch('');
                    setFilter('ALL');
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-bold"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredSections.map((sec) => {
                const Icon = sec.icon;
                const isCollapsed = Boolean(collapsed[sec.id]);
                return (
                  <article
                    key={sec.id}
                    className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col"
                  >
                    <div className="p-5 pb-3.5 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#40B253]/12 text-[#1f632a] flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-base sm:text-[17px] font-extrabold text-slate-900 leading-snug">{sec.title}</h3>
                          <p className="text-xs sm:text-[13px] text-slate-600 mt-0.5 leading-snug">{sec.caption}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleCollapse(sec.id)}
                        className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg"
                        title={isCollapsed ? 'Expand' : 'Collapse'}
                      >
                        {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>

                    {!isCollapsed && (
                      <div className="border-t border-slate-100 p-2.5 space-y-1 flex-1">
                        {sec.items.map((item) => {
                          const url = getUrl(item.id, item.url);
                          const isFav = favourites.includes(item.id);
                          return (
                            <div
                              key={item.id}
                              className="flex items-center gap-1.5 rounded-xl hover:bg-[#40B253]/8 pr-2 transition-colors group"
                            >
                              <a
                                href={url || '#'}
                                target={url ? '_blank' : undefined}
                                rel={url ? 'noopener noreferrer' : undefined}
                                onClick={(e) => {
                                  if (!url) {
                                    e.preventDefault();
                                    setShowLinkManager(true);
                                    notify(`Add the SharePoint URL for "${item.title}" in Configure Links.`);
                                  }
                                }}
                                className="flex-1 flex items-center justify-between gap-2.5 py-2.5 px-3 text-sm font-semibold text-slate-800 group-hover:text-[#1f632a]"
                              >
                                <span className="leading-snug">{item.title}</span>
                                <span className="inline-flex items-center gap-1.5 shrink-0">
                                  <span
                                    className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                                      url
                                        ? 'bg-[#40B253]/15 text-[#1f632a]'
                                        : 'bg-slate-100 text-slate-600'
                                    }`}
                                  >
                                    {item.tag}
                                  </span>
                                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#40B253]" />
                                </span>
                              </a>
                              <button
                                onClick={() => toggleFav(item.id)}
                                className={`p-1.5 rounded-md ${
                                  isFav ? 'text-amber-500' : 'text-slate-300 hover:text-slate-500'
                                }`}
                                title="Star shortcut"
                              >
                                <Star className="w-4 h-4 fill-current" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Footer */}
        <footer className="border-t border-slate-200 pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm text-slate-600">
          <div>
            <strong className="text-slate-900">GREL Integrated Management System</strong> · Quality · Environment · Health & Safety
          </div>
          <div>Operational records & checklists are maintained within each process SharePoint workspace.</div>
        </footer>
      </main>

      {/* Link Configuration Modal (For Site Admin to paste SharePoint List/Page URLs) */}
      {showLinkManager && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col border border-slate-200 shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <Settings className="w-4 h-4 text-[#40B253]" />
                  Configure SharePoint Site & List Destinations
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Set your SharePoint Site URL (for SitePages search) and paste destination URLs below.
                </p>
              </div>
              <button onClick={() => setShowLinkManager(false)} className="p-1.5 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-6 text-xs sm:text-sm">
              {/* Root SharePoint Site URL for SitePages Search */}
              <div className="p-3.5 rounded-xl bg-[#40B253]/8 border border-[#40B253]/30 space-y-2">
                <label className="block font-extrabold text-[#1f632a] uppercase tracking-wider text-xs">
                  SharePoint Site URL (Enables “Search SitePages” Button)
                </label>
                <input
                  type="url"
                  placeholder="https://tenant.sharepoint.com/sites/YourIMSSite"
                  value={spSiteUrl}
                  onChange={(e) => setSpSiteUrl(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:border-[#40B253] outline-none"
                />
              </div>

              {/* Quick Actions URLs */}
              <div className="space-y-2.5">
                <div className="font-extrabold text-slate-800 uppercase tracking-wider text-xs">
                  Quick Governance Access Cards
                </div>
                {QUICK_ACTIONS.map((qa) => (
                  <div key={qa.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <label className="sm:col-span-5 font-semibold text-slate-700">{qa.title}</label>
                    <input
                      type="url"
                      placeholder="https://sifcaci0.sharepoint.com/sites/GREL-IntegratedManagementSystem/"
                      value={linksMap[qa.id] || ''}
                      onChange={(e) => setLinksMap((prev) => ({ ...prev, [qa.id]: e.target.value }))}
                      className="sm:col-span-7 border border-slate-300 rounded-lg px-3 py-1.5 focus:border-[#40B253] outline-none"
                    />
                  </div>
                ))}
              </div>

              {/* Section Links URLs */}
              {GOVERNANCE_SECTIONS.map((sec) => (
                <div key={sec.id} className="space-y-2.5 pt-3 border-t border-slate-100">
                  <div className="font-extrabold text-[#1f632a] uppercase tracking-wider text-xs">
                    {sec.title}
                  </div>
                  {sec.items.map((item) => (
                    <div key={item.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <label className="sm:col-span-5 font-semibold text-slate-700">{item.title}</label>
                      <input
                        type="url"
                        placeholder="https://sifcaci0.sharepoint.com/sites/GREL-IntegratedManagementSystem/Lists/"
                        value={linksMap[item.id] || ''}
                        onChange={(e) => setLinksMap((prev) => ({ ...prev, [item.id]: e.target.value }))}
                        className="sm:col-span-7 border border-slate-300 rounded-lg px-3 py-1.5 focus:border-[#40B253] outline-none"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={copyConfigSnippet}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-100"
                >
                  {copiedConfig ? <Check className="w-3.5 h-3.5 text-[#40B253]" /> : <Copy className="w-3.5 h-3.5" />}
                  Copy Links JSON (for Hardcoding)
                </button>
                <button
                  onClick={() => {
                    setLinksMap({});
                    notify('Cleared all saved URLs.');
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-slate-500 hover:text-rose-600 text-xs font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>
              <button
                onClick={() => {
                  setShowLinkManager(false);
                  notify('Configuration saved in browser.');
                }}
                className="px-4 py-2 rounded-xl bg-[#40B253] hover:bg-[#359a46] text-white text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-sm font-semibold px-4 py-3 rounded-xl shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}