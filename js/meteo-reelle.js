// Météo réelle : le ciel et la météo du hangar suivent une vraie ville (Open-Meteo, sans clé ni inscription)
(() => {
  const KCFG = 'h51-meteo-ville', KCACHE = 'h51-meteo-cache', KON = 'h51-meteo-reelle';
  const get = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const PARIS = { nom: 'Paris', pays: 'France', lat: 48.8566, lon: 2.3522 };
  const ville = () => get(KCFG, PARIS);
  const actif = () => get(KON, true) !== false;
  // codes météo WMO vers les cinq ambiances du hangar
  const versAmbiance = c => c <= 1 ? 'degage' : c <= 3 ? 'nuageux' : c === 45 || c === 48 ? 'brouillard' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'neige' : 'pluie';
  const LIBELLE = c => ({ 0: 'Ciel clair', 1: 'Plutôt clair', 2: 'Partiellement nuageux', 3: 'Couvert', 45: 'Brouillard', 48: 'Brouillard givrant', 51: 'Bruine légère', 53: 'Bruine', 55: 'Bruine forte', 61: 'Pluie faible', 63: 'Pluie', 65: 'Forte pluie', 66: 'Pluie verglaçante', 67: 'Pluie verglaçante', 71: 'Neige faible', 73: 'Neige', 75: 'Forte neige', 77: 'Grains de neige', 80: 'Averses', 81: 'Averses', 82: 'Fortes averses', 85: 'Averses de neige', 86: 'Averses de neige', 95: 'Orage', 96: 'Orage et grêle', 99: 'Orage et grêle' }[c] || 'Variable');
  let data = get(KCACHE, null), enCours = false;
  const frais = () => data && data.ville === ville().nom && Date.now() - data.t < 20 * 60e3;
  async function charger(force) {
    if (!actif() || enCours || (!force && frais())) return data;
    enCours = true;
    const v = ville();
    try {
      const u = `https://api.open-meteo.com/v1/forecast?latitude=${v.lat}&longitude=${v.lon}&current=temperature_2m,weather_code,wind_speed_10m,is_day&daily=sunrise,sunset&timezone=auto&forecast_days=1`;
      const r = await fetch(u); if (!r.ok) throw new Error('HTTP ' + r.status);
      const j = await r.json(), avant = data && data.ambiance;
      data = { t: Date.now(), ville: v.nom, code: j.current.weather_code, temp: Math.round(j.current.temperature_2m), vent: Math.round(j.current.wind_speed_10m), lever: j.daily.sunrise[0], coucher: j.daily.sunset[0], offset: j.utc_offset_seconds };
      data.ambiance = versAmbiance(data.code); set(KCACHE, data);
      if (avant !== data.ambiance && H.current === 'hall') H.rerender?.();
    } catch (e) { /* hors ligne ou service indisponible : on garde la météo simulée */ }
    enCours = false; return data;
  }
  // heure locale de la ville (lever et coucher sont donnés dans son fuseau)
  const heureVille = s => { const [h, m] = s.slice(11, 16).split(':').map(Number); return h + m / 60; };
  const maintenantVille = () => { if (!data) return null; const d = new Date(Date.now() + data.offset * 1000); return d.getUTCHours() + d.getUTCMinutes() / 60; };
  H.meteoReelle = {
    actif, ville, charger, versAmbiance, LIBELLE,
    ambiance: () => (actif() && data && data.ville === ville().nom ? data.ambiance : null),
    phase() {
      if (!actif() || !data || data.ville !== ville().nom) return null;
      const h = maintenantVille(), l = heureVille(data.lever), c = heureVille(data.coucher);
      return h >= l - .5 && h < l + 1 ? 'aube' : h >= l + 1 && h < c - 1 ? 'jour' : h >= c - 1 && h < c + .7 ? 'crepuscule' : 'nuit';
    },
    vent: () => (actif() && data && data.ville === ville().nom ? data.vent : null),
    orage: () => (actif() && data && data.ville === ville().nom ? data.code >= 95 : null),
    infos: () => (actif() && data && data.ville === ville().nom ? { ...data, libelle: LIBELLE(data.code), lever: data.lever.slice(11, 16), coucher: data.coucher.slice(11, 16) } : null),
    activer(on) { set(KON, !!on); if (on) charger(true); if (H.current === 'hall') H.rerender?.(); },
    async chercher(nom) {
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(nom)}&count=6&language=fr&format=json`);
      const j = await r.json(); return (j.results || []).map(x => ({ nom: x.name, pays: x.country || '', region: x.admin1 || '', lat: x.latitude, lon: x.longitude }));
    },
    choisir(v) { set(KCFG, { nom: v.nom, pays: v.pays, lat: v.lat, lon: v.lon }); data = null; charger(true).then(() => { if (H.current === 'hall' || H.current === 'regie') H.rerender?.(); }); },
  };
  charger(); setInterval(() => charger(), 10 * 60e3);
})();
