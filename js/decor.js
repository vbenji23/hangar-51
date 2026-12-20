// Hangar 51 — décor : icônes des salles, façade, quai de chargement
(() => {
  const s = (inner, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${inner}</svg>`;
  const ICONS = {
    serveurs: s('<rect x="5" y="2.5" width="14" height="19" rx="1.5"/><path d="M5 8.5h14M5 14.5h14"/><circle class="blink b1" cx="8" cy="5.5" r=".9" fill="currentColor"/><circle class="blink b2" cx="8" cy="11.5" r=".9" fill="currentColor"/><circle class="blink b3" cx="8" cy="17.5" r=".9" fill="currentColor"/><path d="M11 5.5h5M11 11.5h5M11 17.5h5"/>'),
    chimie: s('<path d="M9 2.5h6M10 2.5v6.5l-5.2 9.2A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-2.8L14 9V2.5"/><path d="M7.4 15h9.2"/><circle class="bubble" cx="11" cy="17.5" r=".8"/><circle class="bubble d2" cx="14" cy="18.5" r=".6"/>'),
    retro: s('<rect x="7" y="7" width="10" height="10" rx="1"/><path d="M10 7V4M14 7V4M10 20v-3M14 20v-3M7 10H4M7 14H4M20 10h-3M20 14h-3"/><path d="M10 10h4v4h-4z"/>'),
    crypto: s('<rect x="3" y="3.5" width="18" height="17" rx="2"/><circle cx="12" cy="12" r="4.2"/><path class="spin" d="M12 7.8v1.6M12 14.6v1.6M7.8 12h1.6M14.6 12h1.6"/><path d="M5.5 20.5v1.5M18.5 20.5v1.5"/>'),
    web: s('<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M2.5 8.5h19"/><circle cx="5.3" cy="6.3" r=".5" fill="currentColor"/><circle cx="7.3" cy="6.3" r=".5" fill="currentColor"/><path d="M9.5 12l-2.5 2.5 2.5 2.5M14.5 12l2.5 2.5-2.5 2.5M12.8 11.5l-1.6 6"/>'),
    osint: s('<rect x="2.5" y="3.5" width="19" height="15" rx="1"/><path d="M6 21l2-2.5M18 21l-2-2.5"/><circle cx="7" cy="8" r="1.2" fill="currentColor"/><circle cx="16.5" cy="7" r="1.2" fill="currentColor"/><circle cx="12" cy="14" r="1.2" fill="currentColor"/><path class="thread" d="M7 8l5 6 4.5-7" stroke-dasharray="2 1.5"/>'),
    soc: s('<rect x="2" y="4" width="12" height="9" rx="1"/><rect x="10" y="9" width="12" height="9" rx="1"/><path d="M6 20h4M16 21v-3"/><path class="alert" d="M16 11.5l2 3.5h-4z" fill="currentColor"/>'),
    devsecops: s('<rect x="2.5" y="7" width="19" height="10" rx="1"/><path d="M6 7v10M9.5 7v10M13 7v10M16.5 7v10"/><path d="M2 20.5h20M5 20.5v-3.5M19 20.5v-3.5"/><path d="M12 2.5l3 1.5v2a3 3 0 0 1-3 3 3 3 0 0 1-3-3V4z"/>'),
    courrier: s('<rect x="2.5" y="5" width="19" height="14" rx="1.5"/><path d="M3 6l9 7 9-7"/><path d="M15.5 16.5c1.5 0 2-1 2-2v-1.5" /><circle cx="17.5" cy="12.3" r=".5" fill="currentColor"/>'),
    windows: s('<rect x="2.5" y="3.5" width="19" height="13" rx="1.5"/><path d="M8 20.5h8M12 16.5v4"/><path d="M6 8l2.5 2L6 12"/><path class="cursor" d="M10 12h4"/>'),
    vuln: s('<path d="M12 2.5l7.5 3v6c0 4.6-3.2 8.4-7.5 10-4.3-1.6-7.5-5.4-7.5-10v-6z"/><path d="M12 7l-1.3 4 2.6 1.6L12 17"/>'),
    detection: s('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle class="pulse" cx="12" cy="12" r="1.3" fill="currentColor"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3"/>'),
    certificats: s('<rect x="2.5" y="3.5" width="19" height="13" rx="1"/><path d="M6 7.5h9M6 10.5h6"/><circle cx="16.5" cy="13.5" r="2.5"/><path d="M15 15.6l-1 5 2.5-1.3 2.5 1.3-1-5"/>'),
    stegano: s('<rect x="2.5" y="4" width="19" height="16" rx="1.5"/><path d="M2.5 16l5-5 4 4 3-3 4.5 4.5"/><path d="M14.5 8.5c1-1.2 2.2-1.8 3.5-1.8"/><circle cx="8" cy="8.5" r="1.4"/>'),
    journal: s('<path d="M5 3.5h11.5a2 2 0 0 1 2 2V21H7a2 2 0 0 1-2-2z"/><path d="M5 17.5a2 2 0 0 1 2-2h11.5M9 7.5h6M9 10.5h4"/><path d="M15 3.5v6l1.5-1 1.5 1v-6"/>'),
    atlas: s('<circle cx="12" cy="12" r="3"/><ellipse class="orbit" cx="12" cy="12" rx="9.5" ry="4" transform="rotate(-25 12 12)"/><circle cx="20" cy="8" r="1" fill="currentColor"/>'),
    reseau: s('<rect x="2.5" y="9" width="19" height="7" rx="1"/><path d="M5.5 12.5h1.5M9 12.5h1.5M12.5 12.5h1.5"/><circle class="blink b1" cx="17" cy="12.5" r=".8" fill="currentColor"/><circle class="blink b3" cx="19" cy="12.5" r=".8" fill="currentColor"/><path d="M6 9V5.5a2 2 0 0 1 2-2h2M18 16v2.5a2 2 0 0 1-2 2h-3"/>'),
    linux: s('<rect x="2.5" y="3.5" width="19" height="15" rx="1.5"/><path d="M6 8l3 2.5L6 13"/><path class="cursor" d="M11 13h6"/><path d="M8 21h8"/>'),
    cloud: s('<path d="M7 18.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.6A3.8 3.8 0 0 1 17.5 18.5z"/><rect x="10" y="12.5" width="5" height="4" rx=".7"/><path d="M11 12.5v-1.3a1.5 1.5 0 0 1 3 0v1.3"/>'),
    forensic: s('<path d="M5 2.5h9l4 4v14H5z"/><path d="M14 2.5v4h4M8 10h6M8 13h3"/><circle cx="14.5" cy="15.5" r="3"/><path d="M16.7 17.7l3 3"/>'),
    hasard: s('<rect x="3" y="3" width="13" height="13" rx="2.5"/><circle cx="6.8" cy="6.8" r="1" fill="currentColor"/><circle cx="9.5" cy="9.5" r="1" fill="currentColor"/><circle cx="12.2" cy="12.2" r="1" fill="currentColor"/><path d="M16 9.5h2.5a2.5 2.5 0 0 1 2.5 2.5v6.5a2.5 2.5 0 0 1-2.5 2.5H12a2.5 2.5 0 0 1-2.5-2.5V16"/><circle cx="17.5" cy="17.5" r="1" fill="currentColor"/>'),
    deps: s('<path d="M12 2.5l8 4v9l-8 4-8-4v-9z"/><path d="M4 6.5l8 4 8-4M12 10.5v9"/><path d="M8 4.5l8 4"/>'),
    api: s('<path d="M7 7l-4.5 5L7 17M17 7l4.5 5L17 17"/><circle cx="9" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="15" cy="12" r="1" fill="currentColor"/>'),
    vieprivee: s('<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 20L20 4"/>'),
    crise: s('<path d="M7 18v-6a5 5 0 0 1 10 0v6"/><path d="M5 18h14v3H5z"/><path class="alert" d="M12 9.5v4" /><path d="M12 2v2M4.2 5.2l1.4 1.4M19.8 5.2l-1.4 1.4M2 12h2M20 12h2"/>'),
    ecole: s('<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/><path d="M22 9v6"/>'),
    missions: s('<path d="M3 6.5V20l6-2.5 6 2.5 6-2.5V4l-6 2.5L9 4z"/><path d="M9 4v13.5M15 6.5V20"/><circle class="pulse" cx="17.8" cy="11" r="1.2" fill="currentColor"/>'),
    trophees: s('<path d="M7 3.5h10v5a5 5 0 0 1-10 0z"/><path d="M7 5.5H4v1.5a3 3 0 0 0 3 3M17 5.5h3v1.5a3 3 0 0 1-3 3"/><path d="M12 13.5V17M8 21h8M9 17h6v4H9z"/>'),
    classement: s('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4"/>'),
    serre: s('<path d="M3 20h18M5 20V10l7-6 7 6v10"/><path d="M12 20v-6M12 14c-3 0-4-2-4-4 2 0 4 1 4 4zM12 15c3 0 4-2 4-4-2 0-4 1-4 4z"/>'),
    reconnaissance: s('<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="6" r="2.5"/><path d="M7 7l3 3M17 7l-3 3"/><rect x="9" y="9" width="6" height="5" rx="1.5"/><circle cx="12" cy="17.5" r="2"/><path d="M12 14v1.5"/>'),
    fabrication: s('<path d="M14 4l6 6-3 3-6-6z"/><path d="M11 7L3 15l3 3 8-8"/><path d="M3 21h18"/>'),
    secret: s('<rect x="5" y="10" width="14" height="11" rx="1.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15" r="1.5"/><path d="M12 16.5V18"/>'),
    threatintel: s('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>'),
    malware: s('<ellipse cx="12" cy="13" rx="5" ry="6"/><path d="M12 7V4M9 4.5l1.5 2.5M15 4.5L13.5 7M7 11H3M7 15l-3 2M17 11h4M17 15l3 2M12 10v8"/>'),
    pcaplab: s('<path d="M3 6h18M3 10h18M3 14h18M3 18h18"/><circle class="blink b1" cx="7" cy="10" r="1.2" fill="currentColor"/><path d="M14 18l3-4 2 2"/>'),
    dfir: s('<circle cx="10" cy="10" r="6"/><path d="M14.5 14.5L21 21"/><path d="M7 10h6M10 7v6"/>'),
    cloudlab: s('<path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.6A3.8 3.8 0 0 1 17.5 18z"/><path d="M12 10v4l2 1"/>'),
    adlab: s('<rect x="9" y="2.5" width="6" height="5" rx="1"/><rect x="2.5" y="16" width="6" height="5" rx="1"/><rect x="15.5" y="16" width="6" height="5" rx="1"/><path d="M12 7.5v4M5.5 16v-4.5h13V16"/>'),
    bunker: s('<path d="M3 21V9l9-6 9 6v12z"/><circle cx="12" cy="14" r="4"/><path d="M12 10v8M8 14h8"/>'),
    coeur: s('<rect x="9" y="3" width="6" height="18" rx="3"/><circle class="pulse" cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M4 6v12M20 6v12M6.5 8v8M17.5 8v8"/>'),
    abandonne: s('<rect x="3" y="4" width="13" height="10" rx="1.5"/><path d="M6 8l2 2-2 2M10 12h3"/><path d="M7 14v3h5v-3M17 6l4 4M21 6l-4 4"/>'),
    commandement: s('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/><circle class="pulse" cx="16" cy="8" r="1.4" fill="currentColor"/>'),
    cameras: s('<rect x="3" y="7" width="13" height="9" rx="2"/><path d="M16 10l5-3v9l-5-3"/><circle class="blink b1" cx="6.5" cy="10" r="1" fill="currentColor"/>'),
    interphone: s('<path d="M4 10v4h3l5 4V6L7 10z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>'),
    ascenseur: s('<rect x="5" y="2.5" width="14" height="19" rx="1.5"/><path d="M12 2.5v19M8.5 9l1.5-2 1.5 2M12.5 15l1.5 2 1.5-2"/>'),
    terminal: s('<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M6 9l3 3-3 3"/><path class="cursor" d="M11 15h6"/>'),
    maintenance: s('<path d="M14.5 6a4 4 0 0 0-5 5L3 17.5 6.5 21l6.5-6.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z"/>'),
    electricite: s('<path d="M13 2L5 13h6l-1 9 8-11h-6z"/>'),
    meteo: s('<circle cx="8" cy="8" r="3"/><path d="M8 2v1.5M2 8h1.5M3.8 3.8l1 1M12.2 3.8l-1 1"/><path d="M9 19a3.5 3.5 0 0 1 0-7 5 5 0 0 1 9.5 1.5A3 3 0 0 1 18 19z"/>'),
    'bureau-atlas': s('<circle cx="12" cy="9" r="5"/><circle cx="10" cy="8.5" r=".8" fill="currentColor"/><circle cx="14" cy="8.5" r=".8" fill="currentColor"/><path d="M4 21h16M6 21v-5h12v5"/>'),
    'equipe-hangar': s('<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2.5 20c0-4 2.5-6 5.5-6s5.5 2 5.5 6M10.5 20c0-4 2.5-6 5.5-6s5.5 2 5.5 6"/>'),
    inconnu: s('<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/>'),
    histoire: s('<path d="M4 4h5v16H4zM10 4h4v16h-4zM15 5l4-1 3 15-4 1z"/>'),
    supervision: s('<rect x="2.5" y="3.5" width="19" height="13" rx="1.5"/><path d="M5 12l3-3 3 2 4-5 4 3M8 20h8M12 16.5V20"/>'),
    'serveurs-gestion': s('<rect x="4" y="3" width="16" height="5" rx="1"/><rect x="4" y="9.5" width="16" height="5" rx="1"/><rect x="4" y="16" width="16" height="5" rx="1"/><circle class="blink b1" cx="7" cy="5.5" r=".9" fill="currentColor"/><circle cx="7" cy="12" r=".9" fill="currentColor"/><circle class="blink b2" cx="7" cy="18.5" r=".9" fill="currentColor"/>'),
    refroidissement: s('<path d="M12 2v20M3.5 7l17 10M3.5 17l17-10M9 4l3 2 3-2M9 20l3-2 3 2"/>'),
    centrale: s('<path d="M3 21V11l5 3V11l5 3V6l8 4v11z"/><path d="M7 21v-3M12 21v-3M17 21v-3"/>'),
    entrepot: s('<path d="M3 9l9-5 9 5v12H3z"/><rect x="7" y="13" width="4" height="4"/><rect x="13" y="13" width="4" height="4"/>'),
    'acces-centre': s('<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M7 18c1-3 3-4 5-4s4 1 5 4"/>'),
    briefing: s('<rect x="3" y="3" width="18" height="12" rx="1.5"/><path d="M7 8h6M7 11h10M9 19h6M12 15v4"/>'),
    incidents: s('<path d="M12 3l9.5 17h-19z"/><path d="M12 9v5"/><circle cx="12" cy="17" r=".9" fill="currentColor"/>'),
    planification: s('<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M6 9h4M6 13h7M6 17h3M15 8l3 3-3 3"/>'),
    personnel: s('<circle cx="12" cy="7" r="3.5"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/><path d="M17 4l2 2 3-3"/>'),
    projets: s('<rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="11" rx="1"/><rect x="17" y="4" width="4" height="7" rx="1"/>'),
    'cv-cyber': s('<rect x="5" y="2.5" width="14" height="19" rx="1.5"/><circle cx="12" cy="8" r="2.5"/><path d="M8.5 14h7M8.5 17h5"/>'),
    'rapport-pentest': s('<path d="M6 2.5h9l4 4v15H6z"/><path d="M15 2.5v4h4"/><path d="M9 12h7M9 15h7M9 18h4"/><circle cx="17.5" cy="18" r="2.5"/>'),
    cve: s('<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 9h18M7 13h3M7 16h5M14 13h3M14 16h3"/>'),
    cvss: s('<path d="M4 18a8 8 0 0 1 16 0"/><path d="M12 18l4-6"/><circle cx="12" cy="18" r="1.3"/><path d="M6 14l1 .6M18 14l-1 .6M12 10v1"/>'),
    'yara-gen': s('<path d="M12 2.5l8 4v5c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10v-5z"/><path d="M9 10l1.5 1.5L9 13M12 14h3"/>'),
    'mitre-navigator': s('<rect x="3" y="3" width="18" height="18" rx="1.5"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/><rect x="9" y="9" width="6" height="6" fill="currentColor" opacity=".35"/>'),
    'sigma-gen': s('<path d="M18 5H7l6 7-6 7h11"/>'),
    logs: s('<path d="M5 3h14v18H5z"/><path d="M8 7h8M8 10h8M8 13h5"/><circle cx="15" cy="16" r="2.5"/><path d="M17 18l2 2"/>'),
    preuves: s('<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/><path d="M15 6.5l-6 3"/>'),
    'pca-pra': s('<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v4h-4"/><path d="M12 8v4l3 2"/>'),
    conformite: s('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
    diagramme: s('<rect x="9" y="2.5" width="6" height="5" rx="1"/><rect x="2.5" y="16.5" width="6" height="5" rx="1"/><rect x="15.5" y="16.5" width="6" height="5" rx="1"/><path d="M12 7.5v4M5.5 16.5v-5h13v5"/>'),
    coffre: s('<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15" r="1.6"/><path d="M12 16.6V18"/>'),
    comparateur: s('<rect x="3" y="4" width="7" height="16" rx="1"/><rect x="14" y="4" width="7" height="16" rx="1"/><path d="M5.5 8h2M5.5 11h2M16.5 8h2M16.5 11h2M16.5 14h2"/><path d="M5.5 14h2" stroke-dasharray="1 1.5"/>'),
    procedures: s('<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 3v2h6V3"/><path d="M8.5 10l1 1 2-2M8.5 15l1 1 2-2M13 10.5h3M13 15.5h3"/>'),
    portfolio: s('<rect x="3" y="7" width="18" height="13" rx="1.5"/><path d="M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2M3 12h18"/><path d="M11 12v2h2v-2"/>'),
    saisons: s('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'),
    h51os: s('<rect x="2.5" y="4" width="19" height="13" rx="1.5"/><path d="M8 21h8M12 17v4"/><path d="M6 8l2.5 2L6 12M10.5 12h4"/>'),
    'reseau-hangar': s('<rect x="9.5" y="2.5" width="5" height="4" rx="1"/><rect x="2.5" y="17.5" width="5" height="4" rx="1"/><rect x="9.5" y="17.5" width="5" height="4" rx="1"/><rect x="16.5" y="17.5" width="5" height="4" rx="1"/><path d="M12 6.5v4M5 17.5v-3.5h14v3.5M12 14v3.5"/><circle cx="12" cy="12" r="1.6"/>'),
    naval: s('<path d="M3 15h18l-2.5 5h-13z"/><path d="M6 15V9h12v6M12 9V4M9 6h6"/><path d="M2 21c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 4-1"/>'),
    satellite: s('<rect x="9" y="9" width="6" height="6" rx="1" transform="rotate(45 12 12)"/><path d="M4 4l4 4M16 16l4 4M2.5 8.5l6-6M15.5 21.5l6-6"/><path d="M17 3a4 4 0 0 1 4 4"/>'),
    'coffre-fort': s('<rect x="3" y="4" width="18" height="15" rx="2"/><circle cx="12" cy="11.5" r="3.5"/><path d="M12 8v1M12 14v1M8.5 11.5h1M14.5 11.5h1M6 19v2M18 19v2"/>'),
    robotique: s('<rect x="5" y="7" width="14" height="11" rx="2"/><circle cx="9.5" cy="12" r="1.5"/><circle cx="14.5" cy="12" r="1.5"/><path d="M12 7V3.5M10 15.5h4M2.5 11v4M21.5 11v4"/>'),
    renseignement: s('<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="7" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8.3 7l7.3.6M7.2 8.2l3.7 7.6M16.8 9.3l-3.6 6.5"/>'),
    secours: s('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 7v10M7 12h10"/>'),
    'atlas-radar': s('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l6-6"/><circle cx="15.5" cy="9" r="1" fill="currentColor"/>'),
    'atlas-predict': s('<path d="M3 17l5-5 4 3 8-8"/><path d="M15 7h5v5"/><path d="M3 21h18" stroke-dasharray="2 2"/>'),
    'atlas-translator': s('<path d="M4 5h8M8 3v2M5.5 5c.5 3 3 5.5 6 6.5M10.5 5c-.5 3-3 6-6 7"/><path d="M12 21l4.5-10 4.5 10M13.5 17.5h6"/>'),
    'atlas-voice': s('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/>'),
    'atlas-memory': s('<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V4.5A1 1 0 0 0 9 4zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>'),
    'atlas-lab': s('<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7.5 15h9"/>'),
    'atlas-agents': s('<circle cx="12" cy="6" r="2.5"/><circle cx="5" cy="15" r="2.5"/><circle cx="19" cy="15" r="2.5"/><path d="M12 8.5v3M10 13l-3 1M14 13l3 1"/><circle cx="12" cy="12.5" r="1.3" fill="currentColor"/>'),
    'atlas-autopilot': s('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>'),
    agenda: s('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.5" fill="currentColor"/>'),
    messagerie: s('<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'),
    'journal-meteo': s('<path d="M7 15a4 4 0 1 1 1-7.9A5 5 0 0 1 17.5 9 3.5 3.5 0 0 1 17 16H7"/><path d="M4 21h16M8 21v-2M12 21v-3M16 21v-1"/>'),
    annonces: s('<rect x="3" y="4" width="18" height="14" rx="1.5"/><path d="M7 8h4v4H7zM14 8h3M14 11h3M7 15h10"/><circle cx="12" cy="4" r="1" fill="currentColor"/>'),
    detente: s('<path d="M4 18v-5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5M2 18h20M6 18v2M18 18v2"/><path d="M8 10V7a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3"/>'),
    photomaton: s('<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l1.5-3h5L16 7"/>'),
    personnalisation: s('<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2 0-1.5-1.5-1.5-1.5-3S14 14 15 14h2a4 4 0 0 0 4-4c0-4-4-7-9-7z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10" cy="7" r="1.2" fill="currentColor"/><circle cx="15" cy="7.5" r="1.2" fill="currentColor"/>'),
    'livre-or': s('<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19v16H5.5A1.5 1.5 0 0 0 4 20.5z"/><path d="M4 20.5A1.5 1.5 0 0 0 5.5 22H19v-3M9 8h6M9 11h4"/>'),
    'centre-courrier': s('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/><circle cx="19" cy="5" r="2.5" fill="currentColor"/>'),
    chronique: s('<path d="M4 4h13v16H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v10a2 2 0 0 1-2 2M7 8h7M7 11h7M7 14h4"/>'),
    defis: s('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><path d="M19 5l-5 5"/>'),
    'passe-saison': s('<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v8a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2z"/><path d="M9 6v12" stroke-dasharray="2 2"/><path d="M14 10l1 2 2 .3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.4 2-.3z"/>'),
    'arbre-techno': s('<circle cx="12" cy="4.5" r="2"/><circle cx="6" cy="12" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="6" cy="19.5" r="2"/><circle cx="18" cy="19.5" r="2"/><path d="M12 6.5v2.5M12 9H6v1M12 9h6v1M6 14v3.5M18 14v3.5"/>'),
    certifications: s('<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M7 8h7M7 11h4"/><circle cx="17" cy="15" r="3"/><path d="M15.5 17.5L15 21l2-1 2 1-.5-3.5"/>'),
    'collection-logiciels': s('<rect x="3" y="4" width="6" height="16" rx="1"/><rect x="9" y="4" width="6" height="16" rx="1"/><path d="M16 5.5l4-1 3 15-4 1z" transform="translate(-2 0)"/><path d="M5 8h2M11 8h2"/>'),
    'hall-of-fame': s('<path d="M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-6 10 6z"/>'),
    records: s('<path d="M3 20h18"/><path d="M5 16l4-4 4 3 6-7"/><path d="M15 8h4v4"/>'),
    'grades-secrets': s('<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2 2M18 5l2 2"/>'),
    'mode-expert': s('<path d="M12 2l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-1.5z"/><path d="M12 10v3"/>'),
    'monde-connecte': s('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/><circle cx="6" cy="7" r="1.3" fill="currentColor"/><circle cx="18" cy="16" r="1.3" fill="currentColor"/>'),
    ecosysteme: s('<path d="M12 21c-5-3-8-7-8-11a8 8 0 0 1 16 0c0 4-3 8-8 11z"/><path d="M12 7v8M8 11h8"/>'),
    multivers: s('<ellipse cx="12" cy="12" rx="9" ry="4"/><ellipse cx="12" cy="12" rx="4" ry="9"/><circle cx="12" cy="12" r="2" fill="currentColor"/>'),
    'sous-station': s('<path d="M13 2L6 13h5l-1 9 7-11h-5z"/><path d="M3 21h18"/>'),
    'traitement-eaux': s('<path d="M12 3s-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11z"/><path d="M9 14a3 3 0 0 0 3 3"/>'),
    ventilation: s('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><path d="M12 10.5C11 7 8 6 7 8s2 4 5 2.5M13.5 12c3.5-1 4.5-4 2.5-5s-4 2-2.5 5M12 13.5c1 3.5 4 4.5 5 2.5s-2-4-5-2.5M10.5 12c-3.5 1-4.5 4-2.5 5s4-2 2.5-5"/>'),
    'centrale-secours': s('<rect x="3" y="7" width="15" height="11" rx="2"/><path d="M18 10h3v5h-3M9 9l-2 4h4l-2 4"/>'),
    'recup-composants': s('<path d="M7 19H4l3-5M17 19h3l-3-5M12 4l-3 5h6z"/><path d="M8 9l-3 5M16 9l3 5M7 19h10"/>'),
    tunnel: s('<path d="M3 20V11a9 9 0 0 1 18 0v9"/><path d="M7 20v-8a5 5 0 0 1 10 0v8M3 20h18"/>'),
    'anti-incendie': s('<path d="M9 7h5v13H9z"/><path d="M10 7V4h3v3M14 9h3l2-2"/><path d="M11.5 12v4"/>'),
    'machinerie-ascenseurs': s('<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M12 3v18M8.5 9l1.5-2 1.5 2M12.5 15l1.5 2 1.5-2"/>'),
    'quantique': s('<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>'),
    'calcul-scientifique': s('<rect x="3" y="3" width="7" height="18" rx="1"/><rect x="14" y="3" width="7" height="18" rx="1"/><path d="M5 7h3M5 11h3M16 7h3M16 11h3"/>'),
    'nanotech': s('<path d="M12 2l8 5v10l-8 5-8-5V7z"/><circle cx="12" cy="12" r="3"/>'),
    'microscopie': s('<path d="M6 21h12M9 17h6M10 3h4v8h-4z"/><path d="M12 11v6M15 7a5 5 0 0 1 3 9"/>'),
    'climat': s('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
    'robotique-medicale': s('<path d="M4 20h8M8 20v-6l6-6 4 4"/><circle cx="8" cy="14" r="2"/><path d="M18 12l2-2M17 5h4M19 3v4"/>'),
    'materiaux': s('<path d="M3 17l9 4 9-4M3 12l9 4 9-4M3 7l9 4 9-4-9-4z"/>'),
    'biotech': s('<path d="M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12s10 6 10 6M8 7h8M8 17h8"/>'),
    'energie-labo': s('<circle cx="7" cy="7" r="3"/><path d="M7 1v2M1 7h2M13 7h-2M3 3l1.5 1.5M17 21V9M17 9l-4 3M17 9l4 3M14 21h6"/>'),
    'observatoire': s('<path d="M4 20a8 8 0 0 1 16 0z"/><path d="M12 12l6-8M15 8l2 1"/><path d="M2 20h20"/>'),
    'biometrie': s('<path d="M12 3a8 8 0 0 0-8 8v3M20 11a8 8 0 0 0-3-6M8 21a10 10 0 0 0 1-6v-4a3 3 0 0 1 6 0v2M12 11v4a12 12 0 0 1-2 6M16 15a14 14 0 0 1-1 5"/>'),
    'badges-centre': s('<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M8 17h8M10 3v2h4V3"/>'),
    'perimetre': s('<path d="M3 21V9M9 21V9M15 21V9M21 21V9M2 12h20M2 17h20M3 9l1-3 1 3M9 9l1-3 1 3"/>'),
    'nac': s('<rect x="3" y="14" width="18" height="6" rx="1"/><path d="M7 17h.01M11 17h.01M12 14V9M8 5l4 4 4-4"/>'),
    'poste-visiteurs': s('<circle cx="9" cy="7" r="3"/><path d="M3 21v-2a6 6 0 0 1 12 0v2M17 8h4M19 6v4"/>'),
    'centrale-alarmes': s('<path d="M6 17V11a6 6 0 0 1 12 0v6M4 17h16v3H4zM12 2v2M4 6l1.5 1.5M20 6l-1.5 1.5"/>'),
    'incidents-physiques': s('<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17h.01"/>'),
    'confinement': s('<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M8 4v16M12 4v16M16 4v16M4 12h16"/>'),
    'verif-equipements': s('<circle cx="10" cy="10" r="6"/><path d="M14.5 14.5L21 21M7.5 10l2 2 3.5-4"/>'),
    'protection-donnees': s('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 11v6c0 1.7 3.6 3 8 3"/><path d="M18 15l3 1v2c0 1.5-1.5 2.5-3 3-1.5-.5-3-1.5-3-3v-2z"/>'),
    'virtualisation': s('<rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="7" width="4" height="4"/><rect x="13" y="7" width="4" height="4"/><rect x="7" y="13" width="4" height="4"/><rect x="13" y="13" width="4" height="4"/>'),
    'ferme-gpu': s('<rect x="2" y="7" width="20" height="10" rx="1"/><circle cx="8" cy="12" r="2.5"/><circle cx="16" cy="12" r="2.5"/><path d="M5 17v3M9 17v3M13 17v3"/>'),
    'bandotheque': s('<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="8" cy="12" r="2.5"/><circle cx="16" cy="12" r="2.5"/><path d="M8 14.5h8"/>'),
    'sauvegarde-hors-ligne': s('<rect x="4" y="10" width="16" height="11" rx="1"/><path d="M8 10V7a4 4 0 0 1 8 0v3M2 4l20 0" stroke-dasharray="2 2"/><path d="M12 14v3"/>'),
    'replication': s('<rect x="2" y="4" width="8" height="16" rx="1"/><rect x="14" y="4" width="8" height="16" rx="1"/><path d="M10 9h4l-1.5-1.5M14 15h-4l1.5 1.5"/>'),
    'conteneurs': s('<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>'),
    'embarque': s('<rect x="6" y="6" width="12" height="12" rx="1"/><rect x="9" y="9" width="6" height="6"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>'),
    'compatibilite': s('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>'),
    'compilation': s('<path d="M8 6l-6 6 6 6M16 6l6 6-6 6M14 4l-4 16"/>'),
    'distribues': s('<circle cx="12" cy="4" r="2"/><circle cx="20" cy="11" r="2"/><circle cx="17" cy="20" r="2"/><circle cx="7" cy="20" r="2"/><circle cx="4" cy="11" r="2"/><path d="M12 6l7 4M19 13l-1.5 5M15 20H9M6.5 18L5 13M5 9l6-4"/>'),
    'mobile-forensics': s('<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/><circle cx="12" cy="10" r="3"/><path d="M14 12l2.5 2.5"/>'),
    'ics-scada': s('<path d="M3 21V10l5 3V10l5 3V6h4v15z"/><path d="M17 6V3h2v3"/><path d="M7 17h2M12 17h2"/>'),
    'pki': s('<rect x="4" y="3" width="16" height="13" rx="1"/><path d="M8 7h8M8 10h5"/><circle cx="12" cy="18" r="3"/><path d="M10.5 20.5L10 23l2-1 2 1-.5-2.5"/>'),
    'code-security': s('<path d="M8 8l-4 4 4 4M16 8l4 4-4 4"/><path d="M12 5l1.5 1v3c0 1.5-1 2.5-1.5 3-.5-.5-1.5-1.5-1.5-3V6z"/>'),
    'iam-academy': s('<circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 9-5"/><circle cx="17" cy="15" r="2.5"/><path d="M17 17.5V22M17 20h2"/>'),
    'supply-chain': s('<rect x="2" y="9" width="6" height="6" rx="1"/><rect x="9" y="9" width="6" height="6" rx="1"/><rect x="16" y="9" width="6" height="6" rx="1"/><path d="M8 12h1M15 12h1"/>'),
    'terminal-challenge': s('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 9l3 3-3 3M11 15h6"/>'),
    'code-breaker': s('<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><path d="M9 15h.01M12 15h.01M15 15h.01"/>'),
    'escape-room-cyber': s('<path d="M4 21V4a1 1 0 0 1 1-1h9v18"/><path d="M14 3l6 2v16l-6-0"/><circle cx="11" cy="12" r="1"/>'),
    'cyber-arcade': s('<path d="M6 12h4M8 10v4"/><circle cx="15" cy="11" r="1"/><circle cx="18" cy="13" r="1"/><path d="M17 6H7a5 5 0 0 0-5 5v1a5 5 0 0 0 9 3h2a5 5 0 0 0 9-3v-1a5 5 0 0 0-5-5z"/>'),
    'memory-forensics': s('<rect x="3" y="6" width="18" height="12" rx="1"/><path d="M7 6v12M11 6v12M15 6v12M3 21h18M6 18v3M18 18v3"/>'),
    'duel-atlas': s('<path d="M4 20L14 10M14 10l2-6 4 4-6 2M20 20L10 10M10 10L8 4 4 8l6 2"/>'),
    'carte-monde': s('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>'),
    'arbre-competences': s('<path d="M12 22v-8M12 14l-5-5M12 14l5-5M12 10V4"/><circle cx="7" cy="8" r="2"/><circle cx="17" cy="8" r="2"/><circle cx="12" cy="3" r="2"/>'),
    'musee-decouvertes': s('<path d="M3 10l9-6 9 6M5 10v9M9 10v9M15 10v9M19 10v9M2 21h20"/>'),
    'passages-caches': s('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>'),
    'cycle-vie': s('<path d="M6 2h12M6 22h12M7 2c0 6 10 6 10 10S7 16 7 22M17 2c0 6-10 6-10 10s10 4 10 10"/>'),
    'jumeau-numerique': s('<rect x="2" y="6" width="9" height="12" rx="1"/><rect x="13" y="6" width="9" height="12" rx="1" stroke-dasharray="2 2"/><path d="M5 10h3M5 13h3M16 10h3M16 13h3"/>'),
    'radio-longue-portee': s('<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M7 9l10-6"/><circle cx="8" cy="15" r="3"/><path d="M14 13h4M14 17h4"/>'),
    'com-cryptees': s('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><path d="M9 16h6"/>'),
    'transmission-satellite': s('<path d="M4 20a8 8 0 0 1 8-8"/><path d="M4 20l5-5"/><rect x="14" y="3" width="4" height="7" transform="rotate(45 16 6.5)"/><path d="M13 11l-2 2M19 5l2-2"/>'),
    'antennes': s('<path d="M12 22V9M8 22h8M5 4a10 10 0 0 0 0 10M19 4a10 10 0 0 1 0 10M8 6a6 6 0 0 0 0 6M16 6a6 6 0 0 1 0 6"/><circle cx="12" cy="9" r="1.5"/>'),
    'studio-diffusion': s('<rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8"/>'),
    'traduction-auto': s('<path d="M3 5h10M8 3v2M5 5c1 4 4 7 7 8M11 5c-1 4-4 7-7 8"/><path d="M13 21l4-10 4 10M14.5 18h5"/>'),
    'telecom': s('<path d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>'),
    'reception-signaux': s('<path d="M2 20h20"/><path d="M4 20V14M7 20V9M10 20V12M13 20V5M16 20V11M19 20V15"/>'),
    'com-urgence': s('<path d="M12 2l9 16H3z"/><path d="M12 9v4M12 16h.01"/><path d="M3 22h18"/>'),
    'centre-messagerie': s('<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 7l10 6 10-6"/><path d="M16 17l2 2 4-4"/>'),
    'amphitheatre': s('<path d="M3 20h18M5 20v-4h14v4M7 16v-3h10v3M9 13v-3h6v3"/><rect x="9" y="3" width="6" height="4" rx="1"/>'),
    'examen': s('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v2h6V3M8 10l2 2 4-4M8 16h8"/>'),
    'formation-analystes': s('<circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1"/><rect x="15" y="9" width="7" height="6" rx="1"/><path d="M18 15v3"/>'),
    'simulation-entreprise': s('<path d="M3 21V8l6-4v17M9 21V10l6-3v14M15 21V12l6-2v11"/><path d="M2 21h20"/>'),
    'certification': s('<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M7 8h10M7 11h6"/><circle cx="16" cy="17" r="3"/><path d="M14.5 19.5L14 22l2-1 2 1-.5-2.5"/>'),
    'formation-reseau': s('<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5M5 17v-5h14v5"/>'),
    'linux-pedago': s('<path d="M12 3c-3 0-4 3-4 6 0 2-3 5-3 8 0 2 3 4 7 4s7-2 7-4c0-3-3-6-3-8 0-3-1-6-4-6z"/><circle cx="10.5" cy="8" r=".8"/><circle cx="13.5" cy="8" r=".8"/><path d="M11 11h2"/>'),
    'apprentissage-code': s('<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 9l-3 2 3 2M16 9l3 2-3 2M13 8l-2 6M8 21h8"/>'),
    'conferences': s('<rect x="3" y="3" width="18" height="11" rx="1"/><path d="M12 14v4M8 21l4-3 4 3"/><path d="M7 10l3-3 2 2 4-4"/>'),
    'evaluation-competences': s('<path d="M12 3l8 5v8l-8 5-8-5V8z"/><path d="M12 8l4 2.5v3L12 16l-3-2v-4z"/>'),
    'inventaire-it': s('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 3v3h8V3M8 11h8M8 15h5"/><path d="M16 15l1 1 2-2"/>'),
    'reparation-electronique': s('<rect x="3" y="7" width="10" height="14" rx="1"/><path d="M6 11h4M8 9v4M6 17h4"/><path d="M15 3l6 6-3 3-6-6zM13 9l-2 2"/>'),
    'stockage-pieces': s('<path d="M3 4h18M3 12h18M3 20h18M3 4v16M21 4v16"/><rect x="6" y="6" width="4" height="4"/><rect x="13" y="14" width="5" height="4"/>'),
    'commandes': s('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>'),
    'depot-materiel': s('<path d="M3 10l9-6 9 6v10H3z"/><rect x="8" y="13" width="8" height="7"/><path d="M8 16h8"/>'),
    'fabrication-circuits': s('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 7h4v4H7zM15 7v4M15 15H9M11 11l4 4"/><circle cx="15" cy="7" r="1"/><circle cx="7" cy="15" r="1"/>'),
    'calibrage': s('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>'),
    'controle-qualite': s('<circle cx="10" cy="10" r="6"/><path d="M14.5 14.5L21 21M7 10l2 2 4-4"/>'),
    'transport-interne': s('<path d="M3 6h11v9H3zM14 9h4l3 3v3h-7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>'),
    'maintenance-drones': s('<circle cx="5" cy="5" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M7 7l2 2M17 7l-2 2M7 17l2-2M17 17l-2-2"/>'),
    'archives-interdites': s('<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9h18M10 13h4"/><path d="M6 15h12" stroke-width="3"/>'),
    'chambre-forte': s('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M12 12l2-2"/>'),
    'labo-abandonne': s('<path d="M9 3h6M10 3v6L5 19a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-10V3"/><path d="M4 4l16 16"/>'),
    'station-souterraine': s('<path d="M4 20V10a8 8 0 0 1 16 0v10"/><path d="M4 20h16M8 20v-6h8v6M9 17h.01M15 17h.01"/>'),
    'prototypes-confidentiels': s('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h8v8H8z" stroke-dasharray="2 2"/><path d="M12 2v2M12 20v2"/>'),
    'recherche-classifiee': s('<path d="M12 2l8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z"/><path d="M8 11h8M8 14h5"/>'),
    'confinement-atlas': s('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M12 3v18M17 3v18"/><circle cx="12" cy="12" r="3" fill="currentColor"/>'),
    'projets-annules': s('<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M7 7l10 10M17 7L7 17"/>'),
    'niveau-inaccessible': s('<rect x="6" y="2" width="12" height="20" rx="1"/><path d="M12 2v20M9 8l-1 1 1 1M15 14l1 1-1 1"/>'),
    'installation-0': s('<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="6"/>'),
    'restaurant': s('<path d="M7 2v8a3 3 0 0 0 3 3v9M10 2v6M4 2v6a3 3 0 0 0 3 3M17 2c-2 2-3 5-3 9h3v11"/>'),
    'cafeteria-auto': s('<rect x="5" y="2" width="14" height="20" rx="2"/><rect x="8" y="5" width="8" height="6" rx="1"/><path d="M9 15h2M14 15h1M8 19h8"/>'),
    'salle-repos': s('<path d="M3 18v-6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v6M3 18h18M5 18v2M19 18v2M7 9V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2"/>'),
    'infirmerie': s('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 7v10M7 12h10"/>'),
    'vestiaires': s('<rect x="3" y="3" width="8" height="18" rx="1"/><rect x="13" y="3" width="8" height="18" rx="1"/><path d="M6 7h2M16 7h2M9 13v2M19 13v2"/>'),
    'salle-sport': s('<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>'),
    'bibliotheque': s('<path d="M4 20V4h4v16M8 20V6h4v14M12 20l3-15 4 1-3 15z"/><path d="M3 20h18"/>'),
    'coworking': s('<rect x="3" y="4" width="18" height="11" rx="1"/><path d="M8 20h8M12 15v5"/><circle cx="7" cy="9" r="1.5"/><circle cx="17" cy="9" r="1.5"/>'),
    'jardin-interieur': s('<path d="M12 22V10M12 10c0-4 3-7 7-7 0 4-3 7-7 7zM12 14c0-3-2-6-6-6 0 3 2 6 6 6z"/><path d="M6 22h12"/>'),
    'dortoir': s('<path d="M3 20V8M3 13h18v7M21 13v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="10.5" r="2"/><path d="M17 3h3l-3 3h3"/>'),
    'holo': s('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>'),
    'realite-augmentee': s('<path d="M2 10h20v5a3 3 0 0 1-3 3h-3l-2-3h-4l-2 3H5a3 3 0 0 1-3-3z"/><circle cx="7" cy="13" r="1.5"/><circle cx="17" cy="13" r="1.5"/>'),
    'ville-numerique': s('<path d="M3 21V11h5v10M8 21V5h6v16M14 21V9h7v12M2 21h20"/><path d="M10 8h2M10 12h2M17 12h2"/>'),
    'gestion-ia': s('<rect x="5" y="5" width="14" height="14" rx="3"/><circle cx="10" cy="11" r="1"/><circle cx="14" cy="11" r="1"/><path d="M10 15h4M12 2v3M12 19v3M2 12h3M19 12h3"/>'),
    'labo-jumeaux': s('<path d="M3 17l5-6 4 4 4-6 5 5"/><path d="M3 13l5-6 4 4 4-6 5 5" stroke-dasharray="2 2"/>'),
    'simulation-temporelle': s('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/><path d="M3 4v4h4"/>'),
    'robots-autonomes': s('<rect x="6" y="8" width="12" height="10" rx="2"/><circle cx="10" cy="13" r="1"/><circle cx="14" cy="13" r="1"/><path d="M12 4v4M9 21v-3M15 21v-3"/><circle cx="12" cy="3" r="1"/>'),
    'surveillance-orbitale': s('<circle cx="12" cy="12" r="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-25 12 12)"/><circle cx="20" cy="8" r="1.5"/>'),
    'calcul-atlas': s('<circle cx="5" cy="7" r="2"/><circle cx="5" cy="17" r="2"/><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="19" cy="12" r="2"/><path d="M7 7l3-1M7 7l3 4M7 17l3-4M7 17l3 1M14 5l3 6M14 12h3M14 19l3-6"/>'),
    'noyau-central': s('<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="10" stroke-dasharray="3 3"/>'),
    'hangar-aero': s('<path d="M2 20V11a10 7 0 0 1 20 0v9"/><path d="M2 20h20"/><path d="M8 16h8M12 13v6"/>'),
    'atelier-spatial': s('<rect x="9" y="9" width="6" height="6" rx="1"/><path d="M3 10h6v4H3zM15 10h6v4h-6zM12 9V5M12 15v3"/><circle cx="12" cy="4" r="1"/>'),
    'station-orbitale': s('<circle cx="12" cy="12" r="9"/><path d="M3 12c3-3 6 3 9 0s6 3 9 0"/><circle cx="17" cy="9" r="1.6"/>'),
    'simulateur-vol': s('<circle cx="12" cy="12" r="9"/><path d="M3 13h18"/><path d="M7 12h3l2 2 2-2h3"/>'),
    'tour-controle': s('<path d="M9 22l1-12h4l1 12M7 10h10l-1-4H8z"/><path d="M12 6V3M8 22h8"/>'),
    'meteo-aero': s('<path d="M7 17a4 4 0 0 1 .5-8 5 5 0 0 1 9.5 1.5A3.5 3.5 0 0 1 17 17z"/><path d="M3 21l6-2 2 2 4-3"/>'),
    'labo-propulsion': s('<path d="M12 2c3 3 4 7 4 11H8c0-4 1-8 4-11z"/><path d="M8 13l-2 3h4M16 13l2 3h-4M10 18c0 2 1 3 2 4 1-1 2-2 2-4"/>'),
    'atelier-navigation': s('<circle cx="12" cy="12" r="9"/><path d="M15 9l-2 4-4 2 2-4z"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/>'),
    'cartographie-orbitale': s('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>'),
    'controle-missions': s('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 12l3-3 2 2 4-4"/>'),
    'salle-strategie': s('<path d="M8 21h8M9 18h6l-1-6 2-3-2-2h-4L8 9l2 3z"/><circle cx="12" cy="4" r="2"/>'),
    'bunker-commandement': s('<path d="M2 20h20M4 20v-6a8 8 0 0 1 16 0v6"/><path d="M10 20v-4h4v4M12 6V3"/>'),
    'renseignement-strategique': s('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5M8 11h6M11 8v6"/>'),
    'cartes-tactiques': s('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M8 10l3 3 5-5"/>'),
    'coordination-equipes': s('<circle cx="7" cy="8" r="3"/><circle cx="17" cy="8" r="3"/><path d="M2 20c0-3 2-5 5-5s5 2 5 5M12 20c0-3 2-5 5-5s5 2 5 5"/>'),
    'pc-mobile': s('<rect x="2" y="8" width="13" height="9" rx="1"/><path d="M15 11h4l3 3v3h-7z"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 8V4M6 3q2-2 4 0"/>'),
    'preparation-missions': s('<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V2h6v2M9 10l2 2 4-4M9 16h6"/>'),
    'gestion-ressources': s('<circle cx="12" cy="12" r="9"/><path d="M12 12V3M12 12l7 5"/>'),
    'debriefing': s('<path d="M4 5h16v10H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'),
    'simulation-geopolitique': s('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
    'reacteur-fusion': s('<ellipse cx="12" cy="12" rx="10" ry="4.5"/><ellipse cx="12" cy="12" rx="5" ry="2"/><path d="M12 3v3M12 18v3"/>'),
    'chambre-cerveau': s('<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a2 2 0 0 0-3-1zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>'),
    'base-sous-marine': s('<path d="M2 6c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 6 0"/><path d="M5 20v-5a7 4 0 0 1 14 0v5zM12 11V8"/>'),
    'centre-orbital': s('<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4"/><circle cx="20" cy="10" r="1.5"/><circle cx="5" cy="15" r="1.5"/>'),
    'labo-cryo': s('<path d="M12 2v20M4 7l16 10M20 7L4 17"/><path d="M9 3l3 2 3-2M9 21l3-2 3 2"/>'),
    'gare-souterraine': s('<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M8 21l2-4M16 21l-2-4"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/>'),
    'atlas-vision': s('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    'atlas-architect': s('<path d="M3 21h18M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6M9 10h6"/>'),
    'atlas-director': s('<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M7 14h4"/>'),
    'atlas-security': s('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
    'atlas-historian': s('<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 8h8M8 12h6"/>'),
    'atlas-personality': s('<circle cx="12" cy="12" r="9"/><path d="M8 14q4 4 8 0M9 9h.01M15 9h.01"/>'),
    'atlas-emergency': s('<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>'),
    'atlas-worldbuilder': s('<circle cx="12" cy="12" r="9"/><path d="M5 9c3 1 4-2 7-1s2 4 5 3M7 17c2-2 4 0 6-1"/>'),
    'atlas-companion': s('<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2"/><path d="M3 20c0-3 3-5 6-5s6 2 6 5M15 15c3 0 6 1 6 4"/>'),
    'atlas-secrets': s('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l2 2M15 8l2 2"/>'),
    'salle-holo-360': s('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M2 12a10 4 0 0 0 20 0"/>'),
    'simulateur-vr': s('<rect x="2" y="7" width="20" height="10" rx="3"/><circle cx="8" cy="12" r="2"/><circle cx="16" cy="12" r="2"/><path d="M10 12h4"/>'),
    'planetarium': s('<path d="M3 18a9 9 0 0 1 18 0z"/><path d="M8 10l.01 0M13 8l.01 0M16 12l.01 0M3 21h18"/>'),
    'table-commandement': s('<rect x="2" y="9" width="20" height="9" rx="2"/><path d="M6 13h3M11 13h2M15 13h3M6 21l2-3M18 21l-2-3"/>'),
    'musee-futur': s('<path d="M3 21h18M5 21V10M19 21V10M9 21V10M15 21V10M2 10l10-6 10 6z"/>'),
    'ascenseur-mysterieux': s('<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M12 3v18M9 9l-1.5 2h3zM15 11l-1.5 2h3z" transform=""/>'),
    finances: s('<circle cx="12" cy="12" r="9"/><path d="M15 8.5a3.5 3.5 0 1 0 0 7M7.5 11h6M7.5 13.5h6"/>'),
    motdujour: s('<rect x="2.5" y="8" width="5" height="6" rx="1"/><rect x="9.5" y="8" width="5" height="6" rx="1"/><rect x="16.5" y="8" width="5" height="6" rx="1"/><path d="M4 17h2M11 17h2M18 17h2"/>'),
    recyclage: s('<path d="M7 7l3-4 3 4M10 3v7M17 11l3 4-4 1M20 15l-6-2M7 17H3l2-4M3 17l6 0"/><path d="M9 21h6"/>'),
    boiteauxlettres: s('<path d="M4 11a5 5 0 0 1 10 0v8H4z"/><path d="M14 11h6v8h-6M9 19v3M17 6v5M17 6h3v2h-3"/>'),
    quiz: s('<rect x="4" y="3" width="16" height="14" rx="2"/><path d="M9.5 8a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V13"/><circle cx="12" cy="15" r=".6" fill="currentColor"/><path d="M8 21h8M12 17v4"/>'),
    brassage: s('<rect x="2.5" y="4" width="19" height="5" rx="1"/><rect x="2.5" y="15" width="19" height="5" rx="1"/><path d="M6 9c0 3 6 3 6 6M12 9c0 3-6 3-6 6M18 9v6"/>'),
    pneumatique: s('<rect x="8" y="3" width="8" height="18" rx="4"/><path d="M8 9h8M8 15h8"/><circle cx="12" cy="12" r="1"/>'),
    conduits: s('<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M6 9h12M6 12h12M6 15h12"/>'),
    calendrier: s('<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M3 9h18v-3H3zM12 6v14"/><path d="M12 6c-2-4-6-3-5 0M12 6c2-4 6-3 5 0"/>'),
    boutique: s('<path d="M4 8h16l-1.5 12h-13z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'),
    securite: s('<path d="M3 7h12l-2 5H3z"/><path d="M15 9l5-2v6l-5-2M8 12v4H5M5 14v5"/>'),
    reparation: s('<rect x="3" y="5" width="18" height="11" rx="1.5"/><path d="M2 19h20"/><path d="M14 8l-4 4M10 8l1.5 1.5"/>'),
    atelier: s('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>'),
    directeur: s('<rect x="5" y="3" width="14" height="18" rx="1"/><circle cx="15.5" cy="12" r="1"/><path d="M9 7h6"/><path d="M3 21h18"/>'),
    quetes: s('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/><path d="M19 5l-5 5M17 3v4h4"/>'),
    badge: s('<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M10 3h4v4h-4z"/><circle cx="9.5" cy="12.5" r="2"/><path d="M6.5 17.5c.6-1.6 1.6-2.3 3-2.3s2.4.7 3 2.3M14.5 11h3M14.5 14h3"/>'),
    datacenter: s('<rect x="4" y="3" width="7" height="18" rx="1"/><rect x="13" y="3" width="7" height="18" rx="1"/><path d="M6 7h3M6 11h3M6 15h3M15 7h3M15 11h3M15 15h3"/>'),
    groupe: s('<rect x="3" y="8" width="13" height="11" rx="1"/><path d="M6 8v11M9 8v11M16 11h3l2 3v5h-5"/><path d="M11 3l-2 4h3l-2 4"/>'),
    archives: s('<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9M10 13h4"/>'),
    toit: s('<path d="M3 12l9-7 9 7"/><path d="M6 10v9h12v-9"/><circle cx="12" cy="15" r="2.5"/><path d="M11 15h2M12 3v2"/>'),
    garage: s('<path d="M3 20V9l9-5 9 5v11"/><path d="M7 20v-7h10v7M7 16h10"/>'),
    cafeteria: s('<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2 2 0 0 1 0 4H16M4 21h14"/><path class="steam" d="M8 6c-.8-1 .8-1.5 0-2.5M12 6c-.8-1 .8-1.5 0-2.5"/>'),
    quai: s('<path d="M3 20h18M5 20v-7h14v7"/><rect x="7" y="6" width="6" height="7" rx=".5"/><rect x="13" y="8" width="5" height="5" rx=".5"/><path d="M10 6v7M15.5 8v5"/>'),
    foyer: s('<path d="M4 18v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5"/><path d="M3 18h18v2H3zM6 11V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3"/><path class="steam" d="M10 3.5c-.8-1 .8-1.5 0-2.5M14 3.5c-.8-1 .8-1.5 0-2.5"/>'),
    regie: s('<path d="M5 3v18M12 3v18M19 3v18"/><rect x="3" y="13" width="4" height="3" rx=".8" fill="currentColor"/><rect x="10" y="6" width="4" height="3" rx=".8" fill="currentColor"/><rect x="17" y="10" width="4" height="3" rx=".8" fill="currentColor"/>'),
  };
  H.icon = id => ICONS[id] || '';

  // thème jour / nuit
  const mq = matchMedia('(prefers-color-scheme: light)');
  H.theme = {
    pref() { try { return localStorage.getItem('h51-theme') || 'auto'; } catch { return 'auto'; } },
    mode() { const p = this.pref(); return p === 'auto' ? (mq.matches ? 'jour' : 'nuit') : p; },
    apply() { document.documentElement.dataset.mode = this.mode(); const b = document.getElementById('theme-btn'); if (b) b.textContent = this.mode() === 'jour' ? '☀' : '☾'; },
    set(p) { try { localStorage.setItem('h51-theme', p); } catch {} this.apply(); H.journal?.log('régie', 'Ambiance : ' + (p === 'auto' ? 'automatique' : p)); if (H.current === 'hall') H.rerender?.(); },
  };
  mq.addEventListener?.('change', () => { if (H.theme.pref() === 'auto') { H.theme.apply(); if (H.current === 'hall') H.rerender?.(); } });
  H.theme.apply();

  // façade du hangar, vue de nuit
  H.facade = () => { const day = H.theme?.mode() === 'jour'; return `<svg class="facade" viewBox="0 0 1200 230" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Façade du Hangar 51 de nuit, portes ouvertes, éclairée par des projecteurs">
    <defs>
      <linearGradient id="fz-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${day ? '#7fb9e6' : '#0b1220'}"/><stop offset="1" stop-color="${day ? '#e3f0f8' : '#1e2a3c'}"/></linearGradient>
      <linearGradient id="fz-door" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2c230" stop-opacity=".55"/><stop offset="1" stop-color="#f2c230" stop-opacity=".08"/></linearGradient>
      <radialGradient id="fz-lamp"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
      <pattern id="fz-ribs" width="14" height="10" patternUnits="userSpaceOnUse"><path d="M0 0v10" stroke="${day ? '#5e6976' : '#2d3542'}" stroke-width="2"/></pattern>
      <pattern id="fz-haz" width="28" height="10" patternUnits="userSpaceOnUse" patternTransform="skewX(-30)"><rect width="14" height="10" fill="#f2c230"/><rect x="14" width="14" height="10" fill="#111"/></pattern>
    </defs>
    <rect width="1200" height="230" fill="url(#fz-sky)"/>
    ${day ? `<circle cx="1060" cy="52" r="26" fill="#ffe08a"/><circle cx="1060" cy="52" r="44" fill="#ffe08a" opacity=".25"/>${[[120, 40, 1], [420, 60, .8], [760, 34, 1.1]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="cloudd"><ellipse cx="0" cy="10" rx="46" ry="14" fill="#fff" opacity=".9"/><ellipse cx="-16" cy="2" rx="22" ry="16" fill="#fff" opacity=".9"/><ellipse cx="14" cy="0" rx="26" ry="18" fill="#fff" opacity=".9"/></g></g>`).join('')}`
      : `${Array.from({ length: 46 }, (_, i) => `<circle class="${i % 5 ? '' : 'twinkle'}" cx="${(i * 263) % 1200}" cy="${(i * 71) % 110 + 6}" r="${i % 3 ? .8 : 1.3}" fill="#fff" opacity="${(i * 37 % 6 + 3) / 10}"/>`).join('')}<circle cx="1080" cy="42" r="18" fill="#e8e6dd" opacity=".85"/><circle cx="1088" cy="37" r="16" fill="#0f1828"/>`}
    <path d="M0 205 Q 120 196 260 204 T 600 200 T 940 204 T 1200 198 V230 H0z" fill="${day ? '#8d9a7c' : '#0d1016'}"/>
    <g transform="translate(330 0)">
      <path d="M0 210 V120 Q270 10 540 120 V210z" fill="${day ? '#6e7987' : '#1c222c'}"/>
      <path d="M0 210 V120 Q270 10 540 120 V210z" fill="url(#fz-ribs)" opacity=".7"/>
      <path d="M0 120 Q270 10 540 120" stroke="#3a4352" stroke-width="5" fill="none"/>
      <path d="M150 68 Q270 30 390 68" stroke="#7fd3e6" stroke-opacity=".35" stroke-width="7" fill="none" stroke-dasharray="26 14"/>
      <rect x="150" y="112" width="240" height="98" fill="${day ? '#2a2f36' : '#0e1116'}"/>
      <rect x="150" y="112" width="240" height="98" fill="url(#fz-door)"/>
      <rect x="120" y="112" width="34" height="98" fill="#262e3a"/><rect x="386" y="112" width="34" height="98" fill="#262e3a"/>
      <rect x="150" y="104" width="240" height="8" fill="url(#fz-haz)"/>
      <text x="270" y="98" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="30" fill="${day ? '#1d1f22' : '#f2c230'}" letter-spacing="6" class="neon">HANGAR 51</text>
      <g stroke="#f2c230" stroke-opacity=".5" stroke-width="2"><path d="M270 210 V176"/><path d="M262 186 L270 176 L278 186" fill="none"/></g>
      <circle cx="20" cy="132" r="5" fill="#ffe9a8"/>${day ? '' : '<circle cx="20" cy="132" r="46" fill="url(#fz-lamp)" class="lamp"/>'}
      <circle cx="520" cy="132" r="5" fill="#ffe9a8"/>${day ? '' : '<circle cx="520" cy="132" r="46" fill="url(#fz-lamp)" class="lamp d2"/>'}
      <path d="M268 210 L170 230 H370 L272 210z" fill="#f2c230" opacity=".08"/>
    </g>
    <g transform="translate(120 160)"><path d="M0 50 V0" stroke="#3a4352" stroke-width="3"/><path class="sock" d="M0 4 L42 10 L40 22 L0 18z" fill="#f07a5a"/><path d="M14 6v14M28 8v13" stroke="#fff" stroke-width="3" opacity=".8"/></g>
    <g transform="translate(940 150)"><rect x="0" y="0" width="90" height="56" fill="${day ? '#9aa4ae' : '#222a35'}"/><rect x="8" y="10" width="34" height="20" fill="#7fd3e6" opacity=".25"/><rect x="50" y="10" width="32" height="20" fill="#7fd3e6" opacity=".12"/><text x="45" y="48" text-anchor="middle" font-family="ui-monospace,monospace" font-size="9" fill="#9a9c97">POSTE DE GARDE</text><circle class="blink b2" cx="84" cy="6" r="2.5" fill="#eb5757"/></g>
    <g>${Array.from({ length: 14 }, (_, i) => `<circle class="runway" style="animation-delay:${i * .18}s" cx="${40 + i * 84}" cy="222" r="2.2" fill="#7fd3e6"/>`).join('')}</g>
  </svg>`; };

  // quai de chargement avec chariot élévateur, palettes et caisses
  H.dock = (n = 0) => `<svg class="dock-art" viewBox="0 0 1100 120" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Quai de chargement : chariot élévateur, caisses et conteneur">
    <defs><pattern id="dk-haz" width="24" height="8" patternUnits="userSpaceOnUse" patternTransform="skewX(-35)"><rect width="12" height="8" fill="#f2c230"/><rect x="12" width="12" height="8" fill="#15181c"/></pattern></defs>
    <rect y="104" width="1100" height="8" fill="url(#dk-haz)"/>
    <text class="dk-label" x="550" y="98" text-anchor="middle" font-family="ui-monospace,monospace" font-size="13" letter-spacing="5" fill="#9a9c97">▲  QUAI DE CHARGEMENT · ENTRÉE  ▲</text>
    <g transform="translate(40 30)"><rect width="150" height="72" rx="2" fill="#2c4a63"/>${[1, 2, 3, 4, 5, 6, 7, 8].map(i => `<path d="M${i * 17} 6v60" stroke="#203a50" stroke-width="5"/>`).join('')}<text x="75" y="42" text-anchor="middle" font-family="ui-monospace,monospace" font-weight="700" font-size="14" fill="#cfe3f2">H51-0042</text></g>
    <g transform="translate(220 52)"><rect width="46" height="40" fill="#8a6a3d"/><path d="M0 0l46 40M46 0L0 40" stroke="#6e532e" stroke-width="3"/><rect x="52" y="10" width="34" height="30" fill="#9b7a48"/><path d="M52 10l34 30M86 10L52 40" stroke="#6e532e" stroke-width="2.5"/><rect x="50" y="-16" width="44" height="26" fill="#a88452"/><text x="72" y="1" text-anchor="middle" font-size="9" font-family="ui-monospace,monospace" fill="#3b2c16">FRAGILE</text><rect x="-4" y="40" width="94" height="6" fill="#6e532e"/></g>
    <g class="camion-wrap"><g class="camion" transform="translate(600 30)"><rect x="0" y="6" width="120" height="62" rx="3" fill="#e9e6df" stroke="#8c8a84"/><text x="60" y="44" text-anchor="middle" font-family="ui-monospace,monospace" font-size="13" font-weight="700" fill="#c0392b">H51 EXPRESS</text><path d="M120 24h26l16 20v24h-42z" fill="#f2c230" stroke="#8c7020"/><path d="M126 30h17l11 14h-28z" fill="#9fd0ea"/><circle cx="28" cy="70" r="9" fill="#222"/><circle cx="28" cy="70" r="4" fill="#888"/><circle cx="140" cy="70" r="9" fill="#222"/><circle cx="140" cy="70" r="4" fill="#888"/><circle cx="160" cy="58" r="3" fill="#ffe28a" class="phare"/></g></g>
    <g transform="translate(800 30)" class="forklift">
      <rect x="40" y="26" width="78" height="40" rx="4" fill="#f2c230"/><path d="M58 26V4h46v22" stroke="#2b2f36" stroke-width="5" fill="none"/><rect x="64" y="10" width="34" height="16" fill="#7fd3e6" opacity=".3"/>
      <path d="M30 -6v74M24 -6v74" stroke="#4b525c" stroke-width="5"/><path d="M0 60h30" stroke="#4b525c" stroke-width="5"/>
      <g class="lift"><rect x="-4" y="22" width="34" height="34" fill="#9b7a48"/><path d="M-4 22l34 34M30 22L-4 56" stroke="#6e532e" stroke-width="2.5"/></g>
      <circle cx="56" cy="70" r="11" fill="#1a1d21" stroke="#4b525c" stroke-width="4"/><circle cx="106" cy="70" r="11" fill="#1a1d21" stroke="#4b525c" stroke-width="4"/>
      <circle class="blink b1" cx="112" cy="22" r="3.5" fill="#f2994a"/>
    </g>
    <g class="pile">${Array.from({ length: Math.min(n, 15) }, (_, i) => { const col = i % 5, row = Math.floor(i / 5); return `<g transform="translate(${350 + col * 34 + row * 8} ${80 - row * 24})"><rect width="30" height="22" fill="${i % 3 ? '#9b7a48' : '#a88452'}" stroke="#6e532e"/><path d="M15 0v22" stroke="#d9c39a" stroke-width="3"/></g>`; }).join('')}</g>
    <g transform="translate(960 64)"><path d="M0 40l12-40h10l12 40z" fill="#f07a5a"/><path d="M5 24h24M9 12h16" stroke="#fff" stroke-width="4"/></g>
    <g transform="translate(1010 64)"><path d="M0 40l12-40h10l12 40z" fill="#f07a5a"/><path d="M5 24h24M9 12h16" stroke="#fff" stroke-width="4"/></g>
  </svg>`;

  // bannière d'ambiance en tête de chaque salle
  H.banner = (id, color) => `<div class="room-banner" style="--w:${color}">
    <div class="rb-icon">${H.icon(id)}</div>
    <svg class="rb-scene" viewBox="0 0 600 120" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="rb-g-${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${color}" stop-opacity=".22"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
      <rect width="600" height="120" fill="url(#rb-g-${id})"/>
      ${Array.from({ length: 7 }, (_, i) => `<g transform="translate(${60 + i * 80} 0)"><path d="M0 0v14" stroke="#3a4352" stroke-width="2"/><path d="M-12 14h24l-6 8h-12z" fill="#2b313b"/><ellipse class="bglow" style="animation-delay:${i * .4}s" cx="0" cy="40" rx="30" ry="26" fill="${color}"/></g>`).join('')}
      <path d="M0 108h600" stroke="${color}" stroke-opacity=".35" stroke-dasharray="18 12" stroke-width="3"/>
    </svg></div>`;
})();
