import React, { useEffect, useState } from 'react';
import {
  Download,
  Eye,
  CheckCircle2,
  MessageSquare,
} from 'lucide-react';
import {
  BOITE_A_IMAGES_DATA,
  BOITE_CONTRIBS_STORAGE_KEY,
  BOITE_GLOBAL_OBS_STORAGE_KEY,
  DEFAULT_BOITE_CONTRIBUTIONS,
  DEFAULT_BOITE_GLOBAL_OBS,
  ImageContributionNote,
} from '../../toolbox/ToolboxWorkspace';

export const AdminToolboxTab: React.FC = () => {
  const [selectedImageNumber, setSelectedImageNumber] = useState<number | null>(null);
  const [filterPhase, setFilterPhase] = useState<string>('ALL');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const loadContributions = (): Record<number, ImageContributionNote> => {
    try {
      const saved = localStorage.getItem(BOITE_CONTRIBS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Object.keys(parsed).length > 0) return parsed;
      }
      return DEFAULT_BOITE_CONTRIBUTIONS;
    } catch {
      return DEFAULT_BOITE_CONTRIBUTIONS;
    }
  };

  const loadGlobalObs = (): string => {
    try {
      const raw = localStorage.getItem(BOITE_GLOBAL_OBS_STORAGE_KEY);
      return raw !== null ? raw : DEFAULT_BOITE_GLOBAL_OBS;
    } catch {
      return DEFAULT_BOITE_GLOBAL_OBS;
    }
  };

  const [contribs, setContribs] = useState<Record<number, ImageContributionNote>>(loadContributions);
  const [globalObs, setGlobalObs] = useState<string>(loadGlobalObs);

  useEffect(() => {
    const syncFromStorage = () => {
      setContribs(loadContributions());
      setGlobalObs(loadGlobalObs());
    };
    window.addEventListener('storage', syncFromStorage);
    window.addEventListener('focus', syncFromStorage);
    return () => {
      window.removeEventListener('storage', syncFromStorage);
      window.removeEventListener('focus', syncFromStorage);
    };
  }, []);

  const persistContribs = (next: Record<number, ImageContributionNote>) => {
    setContribs(next);
    try {
      localStorage.setItem(BOITE_CONTRIBS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
    setSavedNotice('Contribution enregistrée et synchronisée avec la Boîte à images');
    window.setTimeout(() => setSavedNotice(null), 2600);
  };

  const handleUpdateContrib = (imgNum: number, patch: Partial<ImageContributionNote>) => {
    const existing = contribs[imgNum] || {
      status: 'Conserver',
      situation: '',
      mainMessage: '',
      secondaryMessages: '',
      technicalPractice: '',
      question: '',
      practicalTip: '',
    };
    persistContribs({
      ...contribs,
      [imgNum]: { ...existing, ...patch },
    });
  };

  const handleUpdateGlobalObs = (value: string) => {
    setGlobalObs(value);
    try {
      localStorage.setItem(BOITE_GLOBAL_OBS_STORAGE_KEY, value);
    } catch {}
  };

  const filtered =
    filterPhase === 'ALL'
      ? BOITE_A_IMAGES_DATA
      : BOITE_A_IMAGES_DATA.filter((img) => img.phaseCode === filterPhase);

  const countFilled = BOITE_A_IMAGES_DATA.filter((img) => {
    const c = contribs[img.number];
    return Boolean(
      c && (c.situation || c.mainMessage || c.technicalPractice || c.practicalTip)
    );
  }).length;

  const handleExportSynthesis = () => {
    const lines = [
      `OBSERVATIONS_GENERALES;"${globalObs.replace(/"/g, '""')}"`,
      'NUMERO;TITRE;PHASE;STATUT_EQUIPE;MESSAGE_PRINCIPAL;SITUATION_ADAPTEE;MESSAGE_CONTRIB;NOTION_TECHNIQUE;CONSEIL_PRATIQUE',
      ...BOITE_A_IMAGES_DATA.map((img) => {
        const c = contribs[img.number] || ({} as Partial<ImageContributionNote>);
        return [
          img.number,
          `"${img.title}"`,
          `"${img.phaseLabel}"`,
          `"${c.status || 'Conserver'}"`,
          `"${img.mainMessage.replace(/"/g, '""')}"`,
          `"${(c.situation || '').replace(/"/g, '""')}"`,
          `"${(c.mainMessage || '').replace(/"/g, '""')}"`,
          `"${(c.technicalPractice || '').replace(/"/g, '""')}"`,
          `"${(c.practicalTip || '').replace(/"/g, '""')}"`,
        ].join(';');
      }),
    ];

    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Synthese_Boite_a_Images_AVENIR_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
          backgroundColor: '#FFFFFF',
          padding: '18px 22px',
          borderRadius: '16px',
          border: '1px solid #E2E8E2',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#122017' }}>
            Gestion de la Boîte à Images &amp; Contributions Terrain
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#5F685F' }}>
            Suivi des 12 fiches terrain ({countFilled}/12 annotées via la Grille de travail), messages clés et retours des animateurs Rikolto.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportSynthesis}
          style={{
            height: '42px',
            padding: '0 18px',
            borderRadius: '999px',
            backgroundColor: '#1F6338',
            color: '#FFFFFF',
            border: 'none',
            fontSize: '13px',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 14px rgba(31, 99, 56, 0.25)',
          }}
        >
          <Download size={15} color="#FFFFFF" />
          <span>Exporter la Synthèse Terrain (CSV)</span>
        </button>
      </div>

      {savedNotice && (
        <div
          style={{
            backgroundColor: '#E7F3E7',
            border: '1px solid #B7D7B7',
            color: '#1F6338',
            padding: '10px 16px',
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <CheckCircle2 size={16} color="#1F6338" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Global Observations & Phase Filters */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8E2',
          padding: '18px 22px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label style={{ fontSize: '12.5px', fontWeight: 800, color: '#122017' }}>
            Observations générales (Adaptation aux réalités du Kwilu et du Kwango)
          </label>
          <input
            type="text"
            value={globalObs}
            onChange={(e) => handleUpdateGlobalObs(e.target.value)}
            placeholder="Notes générales des animateurs sur l’utilisation de la boîte à images..."
            style={{
              width: '100%',
              height: '40px',
              padding: '0 12px',
              borderRadius: '10px',
              border: '1px solid #D5DDD5',
              backgroundColor: '#FAF8F3',
              color: '#122017',
              fontSize: '13px',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {[
            { code: 'ALL', label: 'Toutes les 12 images' },
            { code: 'PLANIFIER', label: 'Planifier (1–4)' },
            { code: 'PRODUIRE_SUIVRE', label: 'Produire & suivre (5–7)' },
            { code: 'QUALITE', label: 'Qualité (8)' },
            { code: 'VENDRE', label: 'Vendre (9–11)' },
            { code: 'REINVESTIR', label: 'Réinvestir (12)' },
          ].map((p) => {
            const active = filterPhase === p.code;
            return (
              <button
                key={p.code}
                type="button"
                onClick={() => setFilterPhase(p.code)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '999px',
                  border: active ? '1.5px solid #1F6338' : '1px solid #D5DDD5',
                  backgroundColor: active ? '#1F6338' : '#FAF8F3',
                  color: active ? '#FFFFFF' : '#1F6338',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 12 Images & Contributions Table */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8E2',
          overflow: 'hidden',
          boxShadow: '0 6px 18px rgba(18, 36, 24, 0.04)',
        }}
      >
        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              minWidth: '780px',
              borderCollapse: 'collapse',
              textAlign: 'left',
              fontSize: '13px',
            }}
          >
            <thead>
              <tr style={{ backgroundColor: '#FAF8F3', borderBottom: '1px solid #E2E8E2', color: '#5F685F' }}>
                <th style={{ padding: '12px 14px', fontWeight: 800 }}>N°</th>
                <th style={{ padding: '12px 14px', fontWeight: 800 }}>Photo</th>
                <th style={{ padding: '12px 14px', fontWeight: 800 }}>Fiche &amp; Titre</th>
                <th style={{ padding: '12px 14px', fontWeight: 800 }}>Phase</th>
                <th style={{ padding: '12px 14px', fontWeight: 800 }}>Contributions Terrain</th>
                <th style={{ padding: '12px 14px', fontWeight: 800 }}>Statut</th>
                <th style={{ padding: '12px 14px', fontWeight: 800, textAlign: 'center' }}>Voir / Éditer</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => {
                const userContrib = contribs[item.number] || ({} as Partial<ImageContributionNote>);
                const currentStatus = userContrib.status || 'Conserver';
                const contribSummary =
                  userContrib.practicalTip ||
                  userContrib.technicalPractice ||
                  userContrib.mainMessage ||
                  userContrib.situation ||
                  '';

                return (
                  <tr
                    key={item.number}
                    style={{
                      borderBottom: '1px solid #F0F4F0',
                      transition: 'background-color 0.15s',
                    }}
                  >
                    <td style={{ padding: '12px 14px', fontWeight: 800, color: '#1F6338' }}>
                      <span
                        style={{
                          backgroundColor: '#EBF4EC',
                          padding: '4px 9px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Image {item.number}
                      </span>
                    </td>

                    <td style={{ padding: '10px 14px' }}>
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        loading="lazy"
                        style={{
                          width: '68px',
                          height: '46px',
                          objectFit: 'cover',
                          objectPosition: 'center 25%',
                          borderRadius: '8px',
                          border: '1px solid #DCE5DC',
                          display: 'block',
                        }}
                      />
                    </td>

                    <td style={{ padding: '12px 14px', maxWidth: '230px' }}>
                      <div style={{ fontWeight: 700, color: '#122017' }}>{item.title}</div>
                      <div style={{ fontSize: '11.5px', color: '#768278', marginTop: '2px' }}>
                        {item.characters}
                      </div>
                    </td>

                    <td style={{ padding: '12px 14px' }}>
                      <span
                        style={{
                          backgroundColor: item.phaseColor,
                          color: '#FFFFFF',
                          padding: '3px 9px',
                          borderRadius: '999px',
                          fontSize: '11px',
                          fontWeight: 800,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {item.phaseLabel}
                      </span>
                    </td>

                    <td style={{ padding: '12px 14px', color: '#18241B', maxWidth: '280px' }}>
                      {contribSummary ? (
                        <div
                          style={{
                            fontSize: '12.5px',
                            lineHeight: '17px',
                            color: '#18241B',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {contribSummary}
                        </div>
                      ) : (
                        <span style={{ fontSize: '12px', color: '#8C978E', fontStyle: 'italic' }}>
                          Aucune annotation terrain
                        </span>
                      )}
                    </td>

                    <td style={{ padding: '12px 14px' }}>
                      <span
                        style={{
                          padding: '4px 9px',
                          borderRadius: '6px',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          backgroundColor:
                            currentStatus === 'Modifier'
                              ? '#FEF3C7'
                              : currentStatus === 'Supprimer'
                              ? '#FEE2E2'
                              : '#DCFCE7',
                          color:
                            currentStatus === 'Modifier'
                              ? '#8C6218'
                              : currentStatus === 'Supprimer'
                              ? '#DC2626'
                              : '#15803D',
                        }}
                      >
                        {currentStatus}
                      </span>
                    </td>

                    <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                      <button
                        type="button"
                        onClick={() => setSelectedImageNumber(item.number)}
                        title="Voir l'image et éditer la contribution"
                        style={{
                          backgroundColor: '#EBF4EC',
                          border: '1px solid #CBE0CC',
                          borderRadius: '8px',
                          color: '#1F6338',
                          cursor: 'pointer',
                          padding: '6px 10px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontSize: '12px',
                          fontWeight: 700,
                        }}
                      >
                        <Eye size={14} />
                        <span>Ouvrir</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Image & Contribution Edit Modal */}
      {selectedImageNumber !== null && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.65)',
            zIndex: 1200,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '20px',
            boxSizing: 'border-box',
          }}
        >
          {(() => {
            const img = BOITE_A_IMAGES_DATA.find((i) => i.number === selectedImageNumber);
            if (!img) return null;

            const currentContrib = contribs[img.number] || {
              status: 'Conserver',
              situation: '',
              mainMessage: '',
              secondaryMessages: '',
              technicalPractice: '',
              question: '',
              practicalTip: '',
            };

            return (
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '20px',
                  maxWidth: '720px',
                  width: '100%',
                  maxHeight: '90vh',
                  overflowY: 'auto',
                  padding: '24px',
                  boxShadow: '0 20px 50px rgba(0, 0, 0, 0.3)',
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: '#122017' }}>
                    Image {img.number} : {img.title}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedImageNumber(null)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', color: '#5F685F' }}
                  >
                    ×
                  </button>
                </div>

                <div style={{ borderRadius: '12px', overflow: 'hidden', backgroundColor: '#EBF4EC' }}>
                  <img
                    src={img.imageUrl}
                    alt={img.title}
                    style={{
                      width: '100%',
                      maxHeight: '340px',
                      objectFit: 'cover',
                      objectPosition: 'center 25%',
                      display: 'block',
                    }}
                  />
                </div>

                <div style={{ backgroundColor: '#FFF8E6', padding: '14px', borderRadius: '12px', borderLeft: '4px solid #F2B632' }}>
                  <div style={{ fontSize: '11px', fontWeight: 800, color: '#8C6218', textTransform: 'uppercase' }}>
                    Message Principal
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#122017', marginTop: '4px' }}>
                    {img.mainMessage}
                  </div>
                </div>

                {/* Editable Grille de travail inside Admin */}
                <div
                  style={{
                    border: '1px solid #DCE5DC',
                    borderRadius: '14px',
                    padding: '16px',
                    backgroundColor: '#FAF8F3',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '14px', fontWeight: 800, color: '#122017' }}>
                      <MessageSquare size={15} color="#1F6338" />
                      <span>Grille de travail · Contribution pour l’image {img.number}</span>
                    </div>

                    <div style={{ display: 'flex', gap: '6px' }}>
                      {(['Conserver', 'Modifier', 'Supprimer'] as const).map((st) => {
                        const active = currentContrib.status === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => handleUpdateContrib(img.number, { status: st })}
                            style={{
                              padding: '5px 12px',
                              borderRadius: '6px',
                              border: 'none',
                              backgroundColor: active ? '#1F6338' : '#E3ECE3',
                              color: active ? '#FFFFFF' : '#1F6338',
                              fontSize: '12px',
                              fontWeight: 700,
                              cursor: 'pointer',
                            }}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '12px', fontWeight: 700, color: '#122017' }}>
                        Situation à représenter / adapter
                      </label>
                      <input
                        type="text"
                        value={currentContrib.situation}
                        onChange={(e) => handleUpdateContrib(img.number, { situation: e.target.value })}
                        placeholder="Vos propositions sur la scène..."
                        style={{
                          height: '38px',
                          padding: '0 10px',
                          borderRadius: '8px',
                          border: '1px solid #D5DDD5',
                          backgroundColor: '#FFFFFF',
                          fontSize: '13px',
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '12px', fontWeight: 700, color: '#122017' }}>
                        Message principal ou complémentaire
                      </label>
                      <input
                        type="text"
                        value={currentContrib.mainMessage}
                        onChange={(e) => handleUpdateContrib(img.number, { mainMessage: e.target.value })}
                        placeholder="Message clé à enrichir..."
                        style={{
                          height: '38px',
                          padding: '0 10px',
                          borderRadius: '8px',
                          border: '1px solid #D5DDD5',
                          backgroundColor: '#FFFFFF',
                          fontSize: '13px',
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '12px', fontWeight: 700, color: '#122017' }}>
                        Pratique ou notion technique à ajouter
                      </label>
                      <input
                        type="text"
                        value={currentContrib.technicalPractice}
                        onChange={(e) => handleUpdateContrib(img.number, { technicalPractice: e.target.value })}
                        placeholder="Ex: variété locale, stockage..."
                        style={{
                          height: '38px',
                          padding: '0 10px',
                          borderRadius: '8px',
                          border: '1px solid #D5DDD5',
                          backgroundColor: '#FFFFFF',
                          fontSize: '13px',
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '12px', fontWeight: 700, color: '#122017' }}>
                        Conseil pratique à retenir
                      </label>
                      <input
                        type="text"
                        value={currentContrib.practicalTip}
                        onChange={(e) => handleUpdateContrib(img.number, { practicalTip: e.target.value })}
                        placeholder="Conseil terrain Kwilu / Kwango..."
                        style={{
                          height: '38px',
                          padding: '0 10px',
                          borderRadius: '8px',
                          border: '1px solid #D5DDD5',
                          backgroundColor: '#FFFFFF',
                          fontSize: '13px',
                        }}
                      />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedImageNumber(null)}
                    style={{
                      padding: '9px 20px',
                      borderRadius: '999px',
                      backgroundColor: '#1F6338',
                      color: '#FFFFFF',
                      border: 'none',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    Fermer
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
};
