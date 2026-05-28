import { useState, useRef, useEffect } from "react";

const TVA_RATE = 0.1925;
const COLORS = {
  primary: "#185FA5", primaryLight: "#E6F1FB",
  success: "#3B6D11", successLight: "#EAF3DE",
  danger: "#A32D2D", dangerLight: "#FCEBEB",
  amber: "#854F0B", amberLight: "#FAEEDA",
};

const fmt = n => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "XAF", maximumFractionDigits: 0 }).format(n);
const MATERIAUX_CM = [
  "--- Gros œuvre ---",
  "Ciment (sac 50kg) - CimCam / Dangote",
  "Sable de rivière (m³)",
  "Gravier concassé (m³)",
  "Brique de terre cuite (unité)",
  "Parpaing creux 15cm (unité)",
  "Parpaing plein 10cm (unité)",
  "Fer à béton ø8 (barre 12m)",
  "Fer à béton ø10 (barre 12m)",
  "Fer à béton ø12 (barre 12m)",
  "Fer à béton ø16 (barre 12m)",
  "Treillis soudé (feuille)",
  "Fil de ligature (kg)",
  "--- Toiture ---",
  "Tôle ondulée galvanisée 3m (feuille)",
  "Tôle ondulée galvanisée 4m (feuille)",
  "Tôle bac acier (ml)",
  "Bois de charpente (ml)",
  "Poutre IPN / HEA (ml)",
  "Chevron 5x5 (ml)",
  "Clous de toiture (kg)",
  "Faîtière (ml)",
  "Gouttière PVC (ml)",
  "--- Menuiserie & portes ---",
  "Porte métallique standard",
  "Porte en bois massif",
  "Fenêtre aluminium simple vitrage",
  "Fenêtre aluminium double vitrage",
  "Volet roulant aluminium",
  "Grille de sécurité (m²)",
  "--- Plomberie ---",
  "Tuyau PVC ø110 (ml)",
  "Tuyau PVC ø63 (ml)",
  "Tuyau PPR ø20 (ml)",
  "Robinet chromé",
  "WC à poser",
  "Lavabo",
  "Évier inox",
  "Baignoire",
  "Ballon d'eau chaude 100L",
  "Fosse septique préfabriquée",
  "--- Électricité ---",
  "Câble électrique 2.5mm² (ml)",
  "Câble électrique 6mm² (ml)",
  "Disjoncteur 16A",
  "Disjoncteur différentiel 40A",
  "Tableau électrique (unité)",
  "Prise de courant double",
  "Interrupteur simple",
  "Luminaire plafonnier",
  "--- Revêtements & finitions ---",
  "Carrelage sol 60x60 (m²)",
  "Carrelage mural 30x60 (m²)",
  "Faïence salle de bain (m²)",
  "Peinture intérieure (seau 25L)",
  "Peinture extérieure (seau 25L)",
  "Enduit de façade (sac 25kg)",
  "Plâtre (sac 25kg)",
  "Colle carrelage (sac 25kg)",
  "Joint carrelage (sac 5kg)",
  "--- Main-d'œuvre ---",
  "Maçon (jour)",
  "Manœuvre (jour)",
  "Électricien (jour)",
  "Plombier (jour)",
  "Charpentier / Couvreur (jour)",
  "Carreleur (jour)",
  "Peintre (jour)",
  "--- Divers ---",
  "Location bétonnière (jour)",
  "Location échafaudage (semaine)",
  "Transport matériaux (voyage)",
  "Terrassement (m³)",
  "Démolition (m²)",
];

const emptyLigne = () => ({ desc: "", qte: 1, pu: 0 });
function genNum(prefix, list) { return `${prefix}-${String(list.length + 1).padStart(4, "0")}`; }
function calcTotaux(lignes) {
  const ht = lignes.reduce((s, l) => s + (parseFloat(l.qte) || 0) * (parseFloat(l.pu) || 0), 0);
  return { ht, tva: ht * TVA_RATE, ttc: ht + ht * TVA_RATE };
}

const badge = (label, color, bg) => (
  <span style={{ background: bg, color, fontSize: 11, fontWeight: 500, padding: "2px 8px", borderRadius: 6 }}>{label}</span>
);
const statusBadge = s => {
  if (s === "Accepté") return badge("Accepté", COLORS.success, COLORS.successLight);
  if (s === "Refusé") return badge("Refusé", COLORS.danger, COLORS.dangerLight);
  if (s === "Facturé") return badge("Facturé", COLORS.primary, COLORS.primaryLight);
  return badge("En attente", COLORS.amber, COLORS.amberLight);
};
const factureBadge = s => {
  if (s === "Payée") return badge("Payée", COLORS.success, COLORS.successLight);
  if (s === "En retard") return badge("En retard", COLORS.danger, COLORS.dangerLight);
  return badge("En attente", COLORS.amber, COLORS.amberLight);
};

const card = (children, style = {}) => (
  <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, padding: "1rem 1.25rem", ...style }}>
    {children}
  </div>
);

// Simple bar chart component
function BarChart({ data, color = COLORS.primary }) {
  const max = Math.max(...data.map(d => d.val), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 120, padding: "0 4px" }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <span style={{ fontSize: 10, color: "var(--color-text-secondary)" }}>{fmt(d.val).replace("XAF", "").trim()}</span>
          <div style={{ width: "100%", background: color, borderRadius: "4px 4px 0 0", height: `${Math.max((d.val / max) * 80, d.val > 0 ? 4 : 0)}px`, transition: "height 0.3s" }} />
          <span style={{ fontSize: 10, color: "var(--color-text-secondary)", textAlign: "center" }}>{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [clients, setClients] = useState([
    { id: 1, nom: "Jean Mballa", tel: "699 001 122", adresse: "Bastos, Yaoundé" },
    { id: 2, nom: "Marie Atangana", tel: "677 334 556", adresse: "Melen, Yaoundé" },
  ]);
  const [devis, setDevis] = useState([]);
  const [factures, setFactures] = useState([]);
  const [form, setForm] = useState({ clientId: "", objet: "", lignes: [emptyLigne()], statut: "En attente" });
  const [editId, setEditId] = useState(null);
  const [showClientForm, setShowClientForm] = useState(false);
  const [newClient, setNewClient] = useState({ nom: "", tel: "", adresse: "" });
  const [detail, setDetail] = useState(null);
  const [detailType, setDetailType] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatut, setFilterStatut] = useState("Tous");
  const [entreprise, setEntreprise] = useState({ nom: "BTP Gestion", tel: "", email: "", adresse: "", siret: "" });
  const [editEntreprise, setEditEntreprise] = useState(false);
  const printRef = useRef();

  // PDF print
  function printDoc(doc, type) {
    const ent = entreprise;
    const lignesHTML = doc.lignes.map(l => `
      <tr>
        <td style="padding:6px 8px;border-bottom:1px solid #eee">${l.desc || "—"}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:right">${l.qte}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:right">${fmt(l.pu)}</td>
        <td style="padding:6px 8px;border-bottom:1px solid #eee;text-align:right;font-weight:500">${fmt((parseFloat(l.qte)||0)*(parseFloat(l.pu)||0))}</td>
      </tr>`).join("");
    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${doc.num}</title>
    <style>body{font-family:Arial,sans-serif;color:#222;margin:0;padding:32px;font-size:13px}
    h1{font-size:22px;font-weight:600;color:#185FA5;margin:0 0 4px}
    .header{display:flex;justify-content:space-between;margin-bottom:32px}
    .ent{flex:1}.doc{text-align:right}
    .section{margin-bottom:20px}
    table{width:100%;border-collapse:collapse}
    th{background:#f1f5fb;padding:7px 8px;text-align:left;font-size:12px;color:#555}
    .total-box{text-align:right;margin-top:16px;font-size:13px}
    .total-box p{margin:3px 0}
    .ttc{font-size:18px;font-weight:700;color:#185FA5}
    .badge{display:inline-block;padding:3px 10px;border-radius:6px;font-size:11px;font-weight:600}
    .footer{margin-top:40px;border-top:1px solid #eee;padding-top:12px;font-size:11px;color:#888;text-align:center}
    </style></head><body>
    <div class="header">
      <div class="ent">
        <h1>${ent.nom}</h1>
        ${ent.adresse ? `<p style="margin:2px 0;color:#555">${ent.adresse}</p>` : ""}
        ${ent.tel ? `<p style="margin:2px 0;color:#555">Tél : ${ent.tel}</p>` : ""}
        ${ent.email ? `<p style="margin:2px 0;color:#555">Email : ${ent.email}</p>` : ""}
        ${ent.siret ? `<p style="margin:2px 0;color:#555">SIRET : ${ent.siret}</p>` : ""}
      </div>
      <div class="doc">
        <p style="font-size:20px;font-weight:700;color:#185FA5;margin:0">${type === "devis" ? "DEVIS" : "FACTURE"}</p>
        <p style="margin:4px 0;font-size:15px;font-weight:600">${doc.num}</p>
        <p style="margin:4px 0;color:#555">Date : ${doc.date}</p>
      </div>
    </div>
    <div class="section">
      <p style="font-size:11px;color:#888;margin:0 0 4px">DESTINATAIRE</p>
      <p style="font-weight:600;margin:0">${doc.client.nom}</p>
      <p style="margin:2px 0;color:#555">${doc.client.tel}</p>
      <p style="margin:2px 0;color:#555">${doc.client.adresse}</p>
    </div>
    <div class="section">
      <p style="font-size:11px;color:#888;margin:0 0 4px">OBJET</p>
      <p style="font-weight:500;margin:0">${doc.objet}</p>
    </div>
    <table>
      <thead><tr>
        <th>Description</th><th style="text-align:right">Qté</th>
        <th style="text-align:right">Prix unitaire</th><th style="text-align:right">Total</th>
      </tr></thead>
      <tbody>${lignesHTML}</tbody>
    </table>
    <div class="total-box">
      <p>Montant HT : <strong>${fmt(doc.totaux.ht)}</strong></p>
      <p>TVA (19,25%) : <strong>${fmt(doc.totaux.tva)}</strong></p>
      <p class="ttc">Total TTC : ${fmt(doc.totaux.ttc)}</p>
    </div>
    <div class="footer">${ent.nom} — Document généré le ${new Date().toLocaleDateString("fr-FR")}</div>
    </body></html>`;
    const w = window.open("", "_blank");
    w.document.write(html);
    w.document.close();
    w.print();
  }

  function saveDevis() {
    if (!form.clientId || !form.objet) return;
    const client = clients.find(c => c.id === parseInt(form.clientId));
    const totaux = calcTotaux(form.lignes);
    if (editId) {
      setDevis(d => d.map(x => x.id === editId ? { ...x, client, objet: form.objet, lignes: form.lignes, totaux, statut: form.statut } : x));
      setEditId(null);
    } else {
      setDevis(d => [...d, { id: Date.now(), num: genNum("DEV", d), client, objet: form.objet, lignes: form.lignes, totaux, statut: form.statut, date: new Date().toLocaleDateString("fr-FR") }]);
    }
    setForm({ clientId: "", objet: "", lignes: [emptyLigne()], statut: "En attente" });
    setPage("devis");
  }

  function convertirEnFacture(d) {
    setFactures(prev => {
      const facture = { id: Date.now(), num: genNum("FAC", prev), client: d.client, objet: d.objet, lignes: d.lignes, totaux: d.totaux, statut: "En attente", date: new Date().toLocaleDateString("fr-FR"), devisNum: d.num };
      return [...prev, facture];
    });
    setDevis(d2 => d2.map(x => x.id === d.id ? { ...x, statut: "Facturé" } : x));
  }

  function editDevis(d) {
    setForm({ clientId: String(d.client.id), objet: d.objet, lignes: d.lignes, statut: d.statut });
    setEditId(d.id); setPage("nouveau_devis");
  }

  const totForm = calcTotaux(form.lignes);

  // Stats
  const totalCA = factures.filter(f => f.statut === "Payée").reduce((s, f) => s + f.totaux.ttc, 0);
  const totalEnAttente = factures.filter(f => f.statut === "En attente").reduce((s, f) => s + f.totaux.ttc, 0);
  const totalDevisAttente = devis.filter(d => d.statut === "En attente").reduce((s, d) => s + d.totaux.ttc, 0);

  const months = ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"];
  const now = new Date();
  const chartData = months.slice(0, now.getMonth() + 1).map((label, i) => ({
    label,
    val: factures.filter(f => {
      const parts = f.date.split("/");
      return parseInt(parts[1]) - 1 === i;
    }).reduce((s, f) => s + f.totaux.ttc, 0)
  }));

  // Filtres
  const filterList = (list, statusOptions) => list.filter(item => {
    const q = search.toLowerCase();
    const matchSearch = !q || item.client.nom.toLowerCase().includes(q) || item.objet.toLowerCase().includes(q) || item.num.toLowerCase().includes(q);
    const matchStatut = filterStatut === "Tous" || item.statut === filterStatut;
    return matchSearch && matchStatut;
  });

  const nav = (label, key, icon) => (
    <button onClick={() => setPage(key)} style={{
      display: "flex", alignItems: "center", gap: 8, padding: "8px 14px",
      background: page === key || (key === "devis" && page === "nouveau_devis") ? COLORS.primaryLight : "transparent",
      color: page === key || (key === "devis" && page === "nouveau_devis") ? COLORS.primary : "var(--color-text-secondary)",
      border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 500, width: "100%"
    }}>
      <i className={`ti ti-${icon}`} style={{ fontSize: 18 }} aria-hidden="true" />{label}
    </button>
  );

  const SearchBar = ({ statuts }) => (
    <div style={{ display: "flex", gap: 10, marginBottom: 16, alignItems: "center" }}>
      <div style={{ position: "relative", flex: 1 }}>
        <i className="ti ti-search" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--color-text-secondary)", fontSize: 16 }} aria-hidden="true" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher par client, objet, numéro..." style={{ width: "100%", paddingLeft: 34, boxSizing: "border-box" }} />
      </div>
      <select value={filterStatut} onChange={e => setFilterStatut(e.target.value)} style={{ minWidth: 130 }}>
        {["Tous", ...statuts].map(s => <option key={s}>{s}</option>)}
      </select>
    </div>
  );

  const DetailModal = () => {
    if (!detail) return null;
    return (
      <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 }}>
        <div style={{ background: "var(--color-background-primary)", borderRadius: 14, padding: "1.5rem", width: 540, maxHeight: "85vh", overflowY: "auto", border: "0.5px solid var(--color-border-tertiary)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
            <div>
              <p style={{ margin: 0, fontSize: 12, color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: 1 }}>{detailType === "devis" ? "Devis" : "Facture"}</p>
              <h2 style={{ margin: "2px 0 0", fontSize: 20, fontWeight: 500 }}>{detail.num}</h2>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <button onClick={() => printDoc(detail, detailType)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 14px", background: COLORS.primary, color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 13 }}>
                <i className="ti ti-printer" aria-hidden="true" /> Imprimer / PDF
              </button>
              <button onClick={() => setDetail(null)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, color: "var(--color-text-secondary)" }}>
                <i className="ti ti-x" />
              </button>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
            {[["Client", detail.client.nom], ["Tél", detail.client.tel], ["Date", detail.date], ["Objet", detail.objet]].map(([k, v]) => (
              <div key={k} style={{ background: "var(--color-background-secondary)", borderRadius: 8, padding: "8px 12px" }}>
                <p style={{ margin: 0, fontSize: 11, color: "var(--color-text-secondary)" }}>{k}</p>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 500 }}>{v}</p>
              </div>
            ))}
          </div>
          <table style={{ width: "100%", fontSize: 13, borderCollapse: "collapse", marginBottom: 16 }}>
            <thead>
              <tr style={{ background: "var(--color-background-secondary)" }}>
                {["Description", "Qté", "P.U.", "Total"].map(h => (
                  <th key={h} style={{ padding: "6px 8px", textAlign: h === "Description" ? "left" : "right", fontWeight: 500, fontSize: 12, color: "var(--color-text-secondary)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {detail.lignes.map((l, i) => (
                <tr key={i} style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                  <td style={{ padding: "6px 8px" }}>{l.desc || "—"}</td>
                  <td style={{ padding: "6px 8px", textAlign: "right" }}>{l.qte}</td>
                  <td style={{ padding: "6px 8px", textAlign: "right" }}>{fmt(l.pu)}</td>
                  <td style={{ padding: "6px 8px", textAlign: "right" }}>{fmt((parseFloat(l.qte)||0)*(parseFloat(l.pu)||0))}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ textAlign: "right", fontSize: 13 }}>
            <p style={{ margin: "4px 0", color: "var(--color-text-secondary)" }}>HT : <strong>{fmt(detail.totaux.ht)}</strong></p>
            <p style={{ margin: "4px 0", color: "var(--color-text-secondary)" }}>TVA (19,25%) : <strong>{fmt(detail.totaux.tva)}</strong></p>
            <p style={{ margin: "6px 0", fontSize: 18, fontWeight: 500 }}>TTC : {fmt(detail.totaux.ttc)}</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "var(--font-sans)" }}>
      <DetailModal />
      <aside style={{ width: 200, borderRight: "0.5px solid var(--color-border-tertiary)", padding: "1.5rem 0.75rem", display: "flex", flexDirection: "column", gap: 4, flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 8px", marginBottom: 20 }}>
          <i className="ti ti-building" style={{ fontSize: 22, color: COLORS.primary }} aria-hidden="true" />
          <span style={{ fontWeight: 500, fontSize: 14, color: "var(--color-text-primary)" }}>{entreprise.nom}</span>
        </div>
        {nav("Tableau de bord", "dashboard", "layout-dashboard")}
        {nav("Devis", "devis", "file-description")}
        {nav("Factures", "factures", "receipt")}
        {nav("Clients", "clients", "users")}
        {nav("Statistiques", "stats", "chart-bar")}
        {nav("Paramètres", "settings", "settings")}
        <div style={{ marginTop: "auto" }}>
          <button onClick={() => { setForm({ clientId: "", objet: "", lignes: [emptyLigne()], statut: "En attente" }); setEditId(null); setPage("nouveau_devis"); }}
            style={{ width: "100%", padding: "9px 14px", background: COLORS.primary, color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14, fontWeight: 500 }}>
            <i className="ti ti-plus" aria-hidden="true" /> Nouveau devis
          </button>
        </div>
      </aside>

      <main style={{ flex: 1, padding: "1.5rem 2rem", overflowY: "auto", minWidth: 0 }}>

        {/* DASHBOARD */}
        {page === "dashboard" && <>
          <h1 style={{ fontSize: 22, fontWeight: 500, marginBottom: 20 }}>Tableau de bord</h1>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px,1fr))", gap: 12, marginBottom: 24 }}>
            {[
              ["CA encaissé", fmt(totalCA), "ti-coin", COLORS.successLight, COLORS.success],
              ["Factures en attente", fmt(totalEnAttente), "ti-clock", COLORS.amberLight, COLORS.amber],
              ["Devis en attente", fmt(totalDevisAttente), "ti-file-description", COLORS.primaryLight, COLORS.primary],
              ["Clients", clients.length, "ti-users", "#f1f5f9", COLORS.primary],
            ].map(([label, val, icon, bg, col]) => (
              <div key={label} style={{ background: bg, borderRadius: 10, padding: "1rem" }}>
                <p style={{ margin: "0 0 6px", fontSize: 12, color: col, display: "flex", alignItems: "center", gap: 6 }}>
                  <i className={`ti ${icon}`} style={{ fontSize: 16 }} aria-hidden="true" /> {label}
                </p>
                <p style={{ margin: 0, fontSize: 20, fontWeight: 500, color: col }}>{val}</p>
              </div>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {card(<>
              <h3 style={{ fontWeight: 500, fontSize: 15, marginBottom: 12 }}>Derniers devis</h3>
              {devis.length === 0 ? <p style={{ color: "var(--color-text-secondary)", fontSize: 13 }}>Aucun devis</p> :
                devis.slice(-5).reverse().map(d => (
                  <div key={d.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: "0.5px solid var(--color-border-tertiary)", fontSize: 13 }}>
                    <span style={{ color: COLORS.primary, cursor: "pointer" }} onClick={() => { setDetail(d); setDetailType("devis"); }}>{d.num}</span>
                    <span>{fmt(d.totaux.ttc)}</span>
                    {statusBadge(d.statut)}
                  </div>
                ))}
            </>)}
            {card(<>
              <h3 style={{ fontWeight: 500, fontSize: 15, marginBottom: 12 }}>Dernières factures</h3>
              {factures.length === 0 ? <p style={{ color: "var(--color-text-secondary)", fontSize: 13 }}>Aucune facture</p> :
                factures.slice(-5).reverse().map(f => (
                  <div key={f.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: "0.5px solid var(--color-border-tertiary)", fontSize: 13 }}>
                    <span style={{ color: COLORS.primary, cursor: "pointer" }} onClick={() => { setDetail(f); setDetailType("facture"); }}>{f.num}</span>
                    <span>{fmt(f.totaux.ttc)}</span>
                    {factureBadge(f.statut)}
                  </div>
                ))}
            </>)}
          </div>
        </>}

        {/* DEVIS */}
        {page === "devis" && <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h1 style={{ fontSize: 22, fontWeight: 500 }}>Devis</h1>
            <button onClick={() => { setForm({ clientId: "", objet: "", lignes: [emptyLigne()], statut: "En attente" }); setEditId(null); setPage("nouveau_devis"); }}
              style={{ padding: "8px 16px", background: COLORS.primary, color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14 }}>
              <i className="ti ti-plus" aria-hidden="true" /> Nouveau devis
            </button>
          </div>
          <SearchBar statuts={["En attente", "Accepté", "Refusé", "Facturé"]} />
          {filterList(devis, []).length === 0 ? <p style={{ color: "var(--color-text-secondary)" }}>Aucun devis trouvé.</p> :
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead><tr style={{ background: "var(--color-background-secondary)" }}>
                {["N°", "Client", "Objet", "Total TTC", "Date", "Statut", "Actions"].map(h => (
                  <th key={h} style={{ padding: "8px 10px", textAlign: "left", fontWeight: 500, fontSize: 12, color: "var(--color-text-secondary)" }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {filterList(devis, []).map(d => (
                  <tr key={d.id} style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                    <td style={{ padding: "8px 10px", color: COLORS.primary, cursor: "pointer" }} onClick={() => { setDetail(d); setDetailType("devis"); }}>{d.num}</td>
                    <td style={{ padding: "8px 10px" }}>{d.client.nom}</td>
                    <td style={{ padding: "8px 10px" }}>{d.objet}</td>
                    <td style={{ padding: "8px 10px", fontWeight: 500 }}>{fmt(d.totaux.ttc)}</td>
                    <td style={{ padding: "8px 10px" }}>{d.date}</td>
                    <td style={{ padding: "8px 10px" }}>{statusBadge(d.statut)}</td>
                    <td style={{ padding: "8px 10px" }}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => { setDetail(d); setDetailType("devis"); }} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 16 }} title="Voir"><i className="ti ti-eye" /></button>
                        <button onClick={() => editDevis(d)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 16 }} title="Modifier"><i className="ti ti-edit" /></button>
                        {d.statut === "Accepté" && (
                          <button onClick={() => convertirEnFacture(d)} style={{ background: "none", border: "none", cursor: "pointer", color: COLORS.success, fontSize: 16 }} title="Convertir en facture"><i className="ti ti-file-invoice" /></button>
                        )}
                        <button onClick={() => setDevis(devis.filter(x => x.id !== d.id))} style={{ background: "none", border: "none", cursor: "pointer", color: COLORS.danger, fontSize: 16 }} title="Supprimer"><i className="ti ti-trash" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>}
        </>}

        {/* NOUVEAU DEVIS */}
        {page === "nouveau_devis" && <>
          <h1 style={{ fontSize: 22, fontWeight: 500, marginBottom: 20 }}>{editId ? "Modifier le devis" : "Nouveau devis"}</h1>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
            <div>
              <label style={{ fontSize: 13, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>Client</label>
              <select value={form.clientId} onChange={e => setForm({ ...form, clientId: e.target.value })} style={{ width: "100%" }}>
                <option value="">— Sélectionner —</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 13, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>Objet des travaux</label>
              <input value={form.objet} onChange={e => setForm({ ...form, objet: e.target.value })} placeholder="Ex: Construction villa R+1" style={{ width: "100%", boxSizing: "border-box" }} />
            </div>
            <div>
              <label style={{ fontSize: 13, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>Statut</label>
              <select value={form.statut} onChange={e => setForm({ ...form, statut: e.target.value })} style={{ width: "100%" }}>
                {["En attente", "Accepté", "Refusé"].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <h3 style={{ fontWeight: 500, fontSize: 15, marginBottom: 10 }}>Lignes de travaux</h3>
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 12, fontSize: 13 }}>
            <thead><tr style={{ background: "var(--color-background-secondary)" }}>
              {["Description", "Quantité", "Prix unitaire (FCFA)", "Total", ""].map(h => (
                <th key={h} style={{ padding: "6px 8px", textAlign: "left", fontWeight: 500, fontSize: 12, color: "var(--color-text-secondary)" }}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {form.lignes.map((l, i) => (
                <tr key={i} style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                  <td style={{ padding: "4px 6px" }}>
                    <input list={`mat-${i}`} value={l.desc} onChange={e => { const ls=[...form.lignes]; ls[i]={...ls[i],desc:e.target.value}; setForm({...form,lignes:ls}); }} placeholder="Tapez ou choisissez un matériau..." style={{ width: "100%", boxSizing: "border-box" }} />
                    <datalist id={`mat-${i}`}>
                      {MATERIAUX_CM.map((m,j) => m.startsWith("---") ? null : <option key={j} value={m} />)}
                    </datalist>
                  </td>
                  <td style={{ padding: "4px 6px" }}><input type="number" value={l.qte} min={1} onChange={e => { const ls=[...form.lignes]; ls[i]={...ls[i],qte:e.target.value}; setForm({...form,lignes:ls}); }} style={{ width: 70 }} /></td>
                  <td style={{ padding: "4px 6px" }}><input type="number" value={l.pu} min={0} onChange={e => { const ls=[...form.lignes]; ls[i]={...ls[i],pu:e.target.value}; setForm({...form,lignes:ls}); }} style={{ width: 130 }} /></td>
                  <td style={{ padding: "4px 6px", fontWeight: 500 }}>{fmt((parseFloat(l.qte)||0)*(parseFloat(l.pu)||0))}</td>
                  <td style={{ padding: "4px 6px" }}><button onClick={() => setForm({...form, lignes: form.lignes.filter((_,idx)=>idx!==i)})} style={{ background: "none", border: "none", cursor: "pointer", color: COLORS.danger, fontSize: 16 }}><i className="ti ti-trash" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <button onClick={() => setForm({...form, lignes:[...form.lignes, emptyLigne()]})} style={{ background: "none", border: "0.5px dashed var(--color-border-secondary)", borderRadius: 8, padding: "6px 16px", cursor: "pointer", fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 16 }}>
            <i className="ti ti-plus" /> Ajouter une ligne
          </button>
          <div style={{ textAlign: "right", fontSize: 13, marginBottom: 20 }}>
            <p style={{ margin: "4px 0", color: "var(--color-text-secondary)" }}>HT : <strong>{fmt(totForm.ht)}</strong></p>
            <p style={{ margin: "4px 0", color: "var(--color-text-secondary)" }}>TVA (19,25%) : <strong>{fmt(totForm.tva)}</strong></p>
            <p style={{ margin: "6px 0", fontSize: 18, fontWeight: 500 }}>Total TTC : {fmt(totForm.ttc)}</p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={saveDevis} style={{ padding: "9px 24px", background: COLORS.primary, color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 500 }}>
              {editId ? "Enregistrer" : "Créer le devis"}
            </button>
            <button onClick={() => { setPage("devis"); setEditId(null); }} style={{ padding: "9px 18px", background: "none", border: "0.5px solid var(--color-border-secondary)", borderRadius: 8, cursor: "pointer" }}>Annuler</button>
          </div>
        </>}

        {/* FACTURES */}
        {page === "factures" && <>
          <h1 style={{ fontSize: 22, fontWeight: 500, marginBottom: 16 }}>Factures</h1>
          <SearchBar statuts={["En attente", "Payée", "En retard"]} />
          {filterList(factures, []).length === 0 ? <p style={{ color: "var(--color-text-secondary)" }}>Aucune facture trouvée.</p> :
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead><tr style={{ background: "var(--color-background-secondary)" }}>
                {["N°", "Client", "Objet", "Total TTC", "Date", "Statut", "Actions"].map(h => (
                  <th key={h} style={{ padding: "8px 10px", textAlign: "left", fontWeight: 500, fontSize: 12, color: "var(--color-text-secondary)" }}>{h}</th>
                ))}
              </tr></thead>
              <tbody>
                {filterList(factures, []).map(f => (
                  <tr key={f.id} style={{ borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                    <td style={{ padding: "8px 10px", color: COLORS.primary, cursor: "pointer" }} onClick={() => { setDetail(f); setDetailType("facture"); }}>{f.num}</td>
                    <td style={{ padding: "8px 10px" }}>{f.client.nom}</td>
                    <td style={{ padding: "8px 10px" }}>{f.objet}</td>
                    <td style={{ padding: "8px 10px", fontWeight: 500 }}>{fmt(f.totaux.ttc)}</td>
                    <td style={{ padding: "8px 10px" }}>{f.date}</td>
                    <td style={{ padding: "8px 10px" }}>
                      <select value={f.statut} onChange={e => setFactures(factures.map(x => x.id === f.id ? {...x, statut: e.target.value} : x))} style={{ fontSize: 12, padding: "2px 6px" }}>
                        {["En attente", "Payée", "En retard"].map(s => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: "8px 10px" }}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button onClick={() => { setDetail(f); setDetailType("facture"); }} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-secondary)", fontSize: 16 }}><i className="ti ti-eye" /></button>
                        <button onClick={() => setFactures(factures.filter(x => x.id !== f.id))} style={{ background: "none", border: "none", cursor: "pointer", color: COLORS.danger, fontSize: 16 }}><i className="ti ti-trash" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>}
        </>}

        {/* CLIENTS */}
        {page === "clients" && <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h1 style={{ fontSize: 22, fontWeight: 500 }}>Clients</h1>
            <button onClick={() => setShowClientForm(!showClientForm)} style={{ padding: "8px 16px", background: COLORS.primary, color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14 }}>
              <i className="ti ti-plus" aria-hidden="true" /> Nouveau client
            </button>
          </div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ position: "relative" }}>
              <i className="ti ti-search" style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--color-text-secondary)", fontSize: 16 }} aria-hidden="true" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un client..." style={{ width: "100%", paddingLeft: 34, boxSizing: "border-box" }} />
            </div>
          </div>
          {showClientForm && card(<>
            <h3 style={{ fontWeight: 500, fontSize: 15, marginBottom: 12 }}>Ajouter un client</h3>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 12 }}>
              <input placeholder="Nom complet" value={newClient.nom} onChange={e => setNewClient({...newClient, nom: e.target.value})} />
              <input placeholder="Téléphone" value={newClient.tel} onChange={e => setNewClient({...newClient, tel: e.target.value})} />
              <input placeholder="Adresse" value={newClient.adresse} onChange={e => setNewClient({...newClient, adresse: e.target.value})} />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => { if(!newClient.nom) return; setClients([...clients, {...newClient, id:Date.now()}]); setNewClient({nom:"",tel:"",adresse:""}); setShowClientForm(false); }} style={{ padding: "7px 18px", background: COLORS.primary, color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 13 }}>Enregistrer</button>
              <button onClick={() => setShowClientForm(false)} style={{ padding: "7px 14px", background: "none", border: "0.5px solid var(--color-border-secondary)", borderRadius: 8, cursor: "pointer", fontSize: 13 }}>Annuler</button>
            </div>
          </>, { marginBottom: 16 })}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px,1fr))", gap: 12 }}>
            {clients.filter(c => !search || c.nom.toLowerCase().includes(search.toLowerCase())).map(c => card(
              <div key={c.id}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                  <div style={{ width: 38, height: 38, borderRadius: "50%", background: COLORS.primaryLight, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 500, fontSize: 13, color: COLORS.primary }}>
                    {c.nom.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase()}
                  </div>
                  <div>
                    <p style={{ margin: 0, fontWeight: 500, fontSize: 14 }}>{c.nom}</p>
                    <p style={{ margin: 0, fontSize: 12, color: "var(--color-text-secondary)" }}>{c.tel}</p>
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: 12, color: "var(--color-text-secondary)" }}><i className="ti ti-map-pin" style={{ fontSize: 13, verticalAlign: -1 }} aria-hidden="true" /> {c.adresse}</p>
                <p style={{ margin: "8px 0 0", fontSize: 12, color: "var(--color-text-secondary)" }}>
                  {devis.filter(d=>d.client.id===c.id).length} devis · {factures.filter(f=>f.client.id===c.id).length} factures
                </p>
              </div>
            ))}
          </div>
        </>}

        {/* STATS */}
        {page === "stats" && <>
          <h1 style={{ fontSize: 22, fontWeight: 500, marginBottom: 20 }}>Statistiques</h1>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px,1fr))", gap: 12, marginBottom: 24 }}>
            {[
              ["Total devis", devis.length, COLORS.primaryLight, COLORS.primary],
              ["Taux acceptation", devis.length ? `${Math.round(devis.filter(d=>d.statut==="Accepté").length/devis.length*100)}%` : "0%", COLORS.successLight, COLORS.success],
              ["Total factures", factures.length, COLORS.amberLight, COLORS.amber],
              ["Taux paiement", factures.length ? `${Math.round(factures.filter(f=>f.statut==="Payée").length/factures.length*100)}%` : "0%", COLORS.successLight, COLORS.success],
            ].map(([label, val, bg, col]) => (
              <div key={label} style={{ background: bg, borderRadius: 10, padding: "1rem" }}>
                <p style={{ margin: "0 0 6px", fontSize: 12, color: col }}>{label}</p>
                <p style={{ margin: 0, fontSize: 24, fontWeight: 500, color: col }}>{val}</p>
              </div>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            {card(<>
              <h3 style={{ fontWeight: 500, fontSize: 15, marginBottom: 16 }}>Chiffre d'affaires par mois</h3>
              {chartData.every(d => d.val === 0) ? <p style={{ color: "var(--color-text-secondary)", fontSize: 13 }}>Aucune donnée encore.</p> : <BarChart data={chartData} color={COLORS.primary} />}
            </>)}
            {card(<>
              <h3 style={{ fontWeight: 500, fontSize: 15, marginBottom: 12 }}>Répartition des devis</h3>
              {devis.length === 0 ? <p style={{ color: "var(--color-text-secondary)", fontSize: 13 }}>Aucune donnée encore.</p> :
                [["En attente", COLORS.amber, COLORS.amberLight], ["Accepté", COLORS.success, COLORS.successLight], ["Refusé", COLORS.danger, "#fcebeb"], ["Facturé", COLORS.primary, COLORS.primaryLight]].map(([s, col, bg]) => {
                  const count = devis.filter(d=>d.statut===s).length;
                  const pct = Math.round(count/devis.length*100);
                  return (
                    <div key={s} style={{ marginBottom: 10 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                        <span>{s}</span><span style={{ color: col }}>{count} ({pct}%)</span>
                      </div>
                      <div style={{ background: "var(--color-background-secondary)", borderRadius: 4, height: 8, overflow: "hidden" }}>
                        <div style={{ width: `${pct}%`, background: col, height: "100%", borderRadius: 4, transition: "width 0.4s" }} />
                      </div>
                    </div>
                  );
                })
              }
            </>)}
          </div>
        </>}

        {/* PARAMÈTRES */}
        {page === "settings" && <>
          <h1 style={{ fontSize: 22, fontWeight: 500, marginBottom: 20 }}>Paramètres de l'entreprise</h1>
          {card(<>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
              <div style={{ width: 52, height: 52, borderRadius: 12, background: COLORS.primaryLight, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, color: COLORS.primary, fontWeight: 700 }}>
                {entreprise.nom.slice(0,2).toUpperCase()}
              </div>
              <div>
                <p style={{ margin: 0, fontWeight: 500, fontSize: 16 }}>{entreprise.nom}</p>
                <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-secondary)" }}>Ces infos apparaissent sur vos documents PDF</p>
              </div>
            </div>
            {editEntreprise ? (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 16 }}>
                  {[["Nom de l'entreprise","nom","Entrez le nom"], ["Téléphone","tel","Ex: 699 000 111"], ["Email","email","contact@entreprise.cm"], ["Adresse","adresse","Quartier, Ville"], ["SIRET / RC","siret","Ex: CM-YAO-2020-B-12345"]].map(([label, key, ph]) => (
                    <div key={key}>
                      <label style={{ fontSize: 13, color: "var(--color-text-secondary)", display: "block", marginBottom: 4 }}>{label}</label>
                      <input value={entreprise[key]} onChange={e => setEntreprise({...entreprise, [key]: e.target.value})} placeholder={ph} style={{ width: "100%", boxSizing: "border-box" }} />
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button onClick={() => setEditEntreprise(false)} style={{ padding: "8px 20px", background: COLORS.primary, color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 500 }}>Enregistrer</button>
                  <button onClick={() => setEditEntreprise(false)} style={{ padding: "8px 16px", background: "none", border: "0.5px solid var(--color-border-secondary)", borderRadius: 8, cursor: "pointer" }}>Annuler</button>
                </div>
              </>
            ) : (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
                  {[["Nom", entreprise.nom], ["Téléphone", entreprise.tel || "—"], ["Email", entreprise.email || "—"], ["Adresse", entreprise.adresse || "—"], ["SIRET / RC", entreprise.siret || "—"]].map(([k,v]) => (
                    <div key={k} style={{ background: "var(--color-background-secondary)", borderRadius: 8, padding: "8px 12px" }}>
                      <p style={{ margin: 0, fontSize: 11, color: "var(--color-text-secondary)" }}>{k}</p>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 500 }}>{v}</p>
                    </div>
                  ))}
                </div>
                <button onClick={() => setEditEntreprise(true)} style={{ padding: "8px 18px", background: "none", border: "0.5px solid var(--color-border-secondary)", borderRadius: 8, cursor: "pointer", fontSize: 14 }}>
                  <i className="ti ti-edit" aria-hidden="true" /> Modifier
                </button>
              </>
            )}
          </>)}
        </>}
      </main>
    </div>
  );
}
