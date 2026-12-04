import React, { useEffect, useState } from 'react';
import {
  Download,
  Edit3,
  CheckCircle2,
  MessageSquare,
  Lightbulb,
  Search,
  SlidersHorizontal,
  X,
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
  const [filterMode, setFilterMode] = useState<'ALL' | 'WITH_FEEDBACK' | 'Modifier' | 'Supprimer'>('WITH_FEEDBACK');
  const [phaseFilter, setPhaseFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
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
    setSavedNotice('Contribution enregistrée et synchronisée avec la Boîte à images.');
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

  const hasContributionText = (c?: Partial<ImageContributionNote>) =>
    Boolean(c && (c.situation || c.mainMessage || c.technicalPractice || c.practicalTip));

  const countFilled = BOITE_A_IMAGES_DATA.filter((img) => hasContributionText(contribs[img.number])).length;
  const countModify = BOITE_A_IMAGES_DATA.filter(
    (img) => contribs[img.number]?.status === 'Modifier'
  ).length;
  const countDelete = BOITE_A_IMAGES_DATA.filter(
    (img) => contribs[img.number]?.status === 'Supprimer'
  ).length;

  const uniquePhases = Array.from(new Set(BOITE_A_IMAGES_DATA.map((img) => img.phaseLabel)));

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filtered = BOITE_A_IMAGES_DATA.filter((img) => {
    const c = contribs[img.number];

    if (filterMode === 'WITH_FEEDBACK' && !(hasContributionText(c) || (c && c.status !== 'Conserver'))) {
      return false;
    }
    if (filterMode === 'Modifier' && c?.status !== 'Modifier') {
      return false;
    }
    if (filterMode === 'Supprimer' && c?.status !== 'Supprimer') {
      return false;
    }

    if (phaseFilter !== 'ALL' && img.phaseLabel !== phaseFilter) {
      return false;
    }

    if (normalizedQuery) {
      const searchable = [
        `image ${img.number}`,
        `planche ${img.number}`,
        img.title,
        img.phaseLabel,
        img.mainMessage,
        c?.situation || '',
        c?.mainMessage || '',
        c?.technicalPractice || '',
        c?.practicalTip || '',
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(normalizedQuery)) return false;
    }

    return true;
  });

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
        className="avenir-admin-card-header"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
          backgroundColor: '#FFFFFF',
          padding: '22px 24px',
          borderRadius: '20px',
          border: '1px solid #E6ECE6',
          boxShadow: '0 4px 20px rgba(18, 36, 24, 0.03)',
        }}
      >
        <div style={{ flex: '1 1 280px', minWidth: 0 }}>
          <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#142419', letterSpacing: '-0.01em' }}>
            Boîte à Images · Retours du Terrain
          </h1>
          <p style={{ margin: '5px 0 0', fontSize: '13.5px', color: '#5D6B60', lineHeight: '20px' }}>
            Lisez et affinez les remarques partagées par les producteurs et animateurs pour chaque planche illustrée.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportSynthesis}
          style={{
            height: '42px',
            padding: '0 20px',
            borderRadius: '999px',
            backgroundColor: '#1F6338',
            color: '#FFFFFF',
            border: 'none',
            fontSize: '13px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 14px rgba(31, 99, 56, 0.2)',
            whiteSpace: 'nowrap',
          }}
        >
          <Download size={15} color="#FFFFFF" />
          <span>Exporter en CSV</span>
        </button>
      </div>

      {/* Summary KPI Strip */}
      <div
        className="avenir-admin-kpi-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))',
          gap: '12px',
        }}
      >
        {[
          { label: 'Planches au total', val: '12', color: '#142419', bg: '#FFFFFF' },
          { label: 'Avec retours terrain', val: `${countFilled}`, color: '#1F6338', bg: '#F4FAF5' },
          { label: 'À ajuster', val: `${countModify}`, color: '#8C6218', bg: '#FFFBF0' },
          { label: 'À retirer', val: `${countDelete}`, color: '#B91C1C', bg: '#FEF6F6' },
        ].map((kpi, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: kpi.bg,
              border: '1px solid #E6ECE6',
              borderRadius: '16px',
              padding: '14px 18px',
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#6A776C' }}>{kpi.label}</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: kpi.color, marginTop: '4px' }}>
              {kpi.val}
            </div>
          </div>
        ))}
      </div>

      {savedNotice && (
        <div
          style={{
            backgroundColor: '#EBF5EC',
            border: '1px solid #BFE0C3',
            color: '#1F6338',
            padding: '11px 16px',
            borderRadius: '12px',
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

      {/* Search & Multi-Criteria Filter Bar */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          borderRadius: '18px',
          border: '1px solid #E6ECE6',
          padding: '16px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          boxShadow: '0 4px 16px rgba(18, 36, 24, 0.025)',
        }}
      >
        <div
          className="avenir-toolbox-filter-row"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          {/* Search Input */}
          <div
            style={{
              position: 'relative',
              flex: '1 1 240px',
              minWidth: 0,
            }}
          >
            <Search
              size={15}
              color="#748277"
              style={{
                position: 'absolute',
                left: '13px',
                top: '50%',
                transform: 'translateY(-50%)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtrer par mot-clé, planche, situation ou conseil..."
              style={{
                width: '100%',
                height: '40px',
                padding: '0 34px 0 36px',
                borderRadius: '12px',
                border: '1px solid #D8E2D8',
                backgroundColor: '#FAF9F5',
                color: '#142419',
                fontSize: '13px',
                boxSizing: 'border-box',
              }}
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Effacer la recherche"
                onClick={() => setSearchQuery('')}
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  color: '#6A776C',
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Phase Dropdown Filter */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              flex: '0 1 220px',
              minWidth: '180px',
            }}
          >
            <SlidersHorizontal size={14} color="#5D6B60" style={{ flexShrink: 0 }} />
            <select
              value={phaseFilter}
              onChange={(e) => setPhaseFilter(e.target.value)}
              aria-label="Filtrer par étape pédagogique"
              style={{
                width: '100%',
                height: '40px',
                padding: '0 12px',
                borderRadius: '12px',
                border: '1px solid #D8E2D8',
                backgroundColor: '#FAF9F5',
                color: '#142419',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                boxSizing: 'border-box',
              }}
            >
              <option value="ALL">Toutes les étapes ({BOITE_A_IMAGES_DATA.length})</option>
              {uniquePhases.map((phase) => (
                <option key={phase} value={phase}>
                  {phase}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Status Filter Pills + Result Count */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {[
              { id: 'WITH_FEEDBACK' as const, label: `Avec retours (${countFilled})` },
              { id: 'ALL' as const, label: 'Toutes les 12 planches' },
              { id: 'Modifier' as const, label: `À ajuster (${countModify})` },
              { id: 'Supprimer' as const, label: `À retirer (${countDelete})` },
            ].map((tab) => {
              const active = filterMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMode(tab.id)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: '999px',
                    border: active ? '1.5px solid #1F6338' : '1px solid #DCE4DC',
                    backgroundColor: active ? '#1F6338' : '#FFFFFF',
                    color: active ? '#FFFFFF' : '#2C382E',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <span style={{ fontSize: '12px', fontWeight: 600, color: '#6A776C' }}>
            {filtered.length} planche(s) affichée(s)
          </span>
        </div>
      </div>

      {/* Humanized Editorial Feed of Contributions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {filtered.length === 0 ? (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E6ECE6',
              borderRadius: '18px',
              padding: '36px 20px',
              textAlign: 'center',
              color: '#6A776C',
              fontSize: '13.5px',
            }}
          >
            <div>Aucune planche ne correspond aux filtres sélectionnés.</div>
            {(searchQuery || phaseFilter !== 'ALL' || filterMode !== 'ALL') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setPhaseFilter('ALL');
                  setFilterMode('ALL');
                }}
                style={{
                  marginTop: '12px',
                  padding: '7px 14px',
                  borderRadius: '999px',
                  border: '1px solid #D8E2D8',
                  backgroundColor: '#FAF9F5',
                  color: '#1F6338',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        ) : (
          filtered.map((item) => {
            const c = contribs[item.number] || ({} as Partial<ImageContributionNote>);
            const currentStatus = c.status || 'Conserver';
            const hasText = hasContributionText(c);

            const statusBadge =
              currentStatus === 'Modifier'
                ? { bg: '#FEF3C7', color: '#8C6218', label: 'À ajuster' }
                : currentStatus === 'Supprimer'
                ? { bg: '#FEE2E2', color: '#DC2626', label: 'À retirer' }
                : { bg: '#EAF6EC', color: '#1F6338', label: 'Validée' };

            return (
              <div
                key={item.number}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '20px',
                  border: '1px solid #E6ECE6',
                  padding: '20px 22px',
                  boxShadow: '0 6px 20px rgba(18, 36, 24, 0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                }}
              >
                {/* Card Header */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '14px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: '1 1 280px', minWidth: 0 }}>
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      style={{
                        width: '86px',
                        height: '62px',
                        objectFit: 'cover',
                        objectPosition: 'center 25%',
                        borderRadius: '12px',
                        border: '1px solid #DCE5DC',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '7px', marginBottom: '4px' }}>
                        <span
                          style={{
                            color: '#1F6338',
                            fontSize: '12px',
                            fontWeight: 700,
                          }}
                        >
                          Planche {item.number}
                        </span>
                        <span style={{ color: '#CBD5CB' }}>•</span>
                        <span
                          style={{
                            color: item.phaseColor,
                            fontSize: '11.5px',
                            fontWeight: 700,
                            letterSpacing: '0.02em',
                          }}
                        >
                          {item.phaseLabel}
                        </span>
                      </div>
                      <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: '#142419', lineHeight: 1.3 }}>
                        {item.title}
                      </h3>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <span
                      style={{
                        padding: '5px 12px',
                        borderRadius: '999px',
                        fontSize: '12px',
                        fontWeight: 700,
                        backgroundColor: statusBadge.bg,
                        color: statusBadge.color,
                      }}
                    >
                      {statusBadge.label}
                    </span>

                    <button
                      type="button"
                      onClick={() => setSelectedImageNumber(item.number)}
                      style={{
                        backgroundColor: '#FAF9F5',
                        border: '1px solid #DCE4DC',
                        borderRadius: '10px',
                        color: '#1F6338',
                        cursor: 'pointer',
                        padding: '7px 14px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                      }}
                    >
                      <Edit3 size={13} />
                      <span>Éditer</span>
                    </button>
                  </div>
                </div>

                {/* Humanized Editorial Feedback Content (Airy, No Nested Boxes) */}
                {hasText ? (
                  <div
                    style={{
                      paddingTop: '14px',
                      borderTop: '1px solid #EEF2EE',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '14px',
                    }}
                  >
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
                        gap: '16px 24px',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#6E7C71', marginBottom: '4px' }}>
                          Situation sur la scène
                        </div>
                        <div style={{ fontSize: '13.5px', color: '#1E2E22', lineHeight: '21px' }}>
                          {c.situation || <span style={{ color: '#9BA69D', fontStyle: 'italic' }}>Non précisée</span>}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#6E7C71', marginBottom: '4px' }}>
                          Message clé proposé
                        </div>
                        <div style={{ fontSize: '13.5px', color: '#1E2E22', lineHeight: '21px' }}>
                          {c.mainMessage || <span style={{ color: '#9BA69D', fontStyle: 'italic' }}>Non précisé</span>}
                        </div>
                      </div>

                      <div>
                        <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#6E7C71', marginBottom: '4px' }}>
                          Pratique technique à retenir
                        </div>
                        <div style={{ fontSize: '13.5px', color: '#1E2E22', lineHeight: '21px' }}>
                          {c.technicalPractice || <span style={{ color: '#9BA69D', fontStyle: 'italic' }}>Non précisée</span>}
                        </div>
                      </div>
                    </div>

                    {c.practicalTip && (
                      <div
                        style={{
                          backgroundColor: '#F6FAF6',
                          borderLeft: '3px solid #1F6338',
                          borderRadius: '10px',
                          padding: '11px 14px',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '10px',
                        }}
                      >
                        <Lightbulb size={16} color="#1F6338" style={{ flexShrink: 0, marginTop: '2px' }} />
                        <div>
                          <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#1F6338' }}>
                            Conseil terrain
                          </div>
                          <div style={{ fontSize: '13.5px', color: '#142419', fontWeight: 500, lineHeight: '20px', marginTop: '2px' }}>
                            {c.practicalTip}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    style={{
                      paddingTop: '12px',
                      borderTop: '1px solid #EEF2EE',
                      fontSize: '13px',
                      color: '#7B877D',
                    }}
                  >
                    Aucun retour saisi pour cette planche pour le moment.
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Image & Contribution Edit Modal */}
      {selectedImageNumber !== null && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(16, 28, 19, 0.58)',
            backdropFilter: 'blur(3px)',
            zIndex: 1200,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '16px',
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
                className="avenir-admin-modal"
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '20px',
                  maxWidth: '720px',
                  width: '100%',
                  maxHeight: '90vh',
                  overflowY: 'auto',
                  padding: '22px',
                  boxShadow: '0 20px 50px rgba(0, 0, 0, 0.25)',
                  boxSizing: 'border-box',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '14px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                  <h3 style={{ margin: 0, fontSize: '17.5px', fontWeight: 800, color: '#142419' }}>
                    Planche {img.number} : {img.title}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSelectedImageNumber(null)}
                    style={{
                      background: '#F4F7F4',
                      border: 'none',
                      borderRadius: '999px',
                      width: '32px',
                      height: '32px',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#5D6B60',
                      flexShrink: 0,
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>

                <div style={{ borderRadius: '14px', overflow: 'hidden', backgroundColor: '#EBF4EC' }}>
                  <img
                    src={img.imageUrl}
                    alt={img.title}
                    style={{
                      width: '100%',
                      maxHeight: '300px',
                      objectFit: 'cover',
                      objectPosition: 'center 25%',
                      display: 'block',
                    }}
                  />
                </div>

                <div style={{ backgroundColor: '#FFF9EB', padding: '13px 15px', borderRadius: '12px', borderLeft: '3.5px solid #F2B632' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#8C6218', textTransform: 'uppercase' }}>
                    Message de référence
                  </div>
                  <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#142419', marginTop: '3px', lineHeight: '19px' }}>
                    {img.mainMessage}
                  </div>
                </div>

                {/* Editable Grille de travail inside Admin */}
                <div
                  style={{
                    border: '1px solid #E2E8E2',
                    borderRadius: '14px',
                    padding: '16px',
                    backgroundColor: '#FAF9F5',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '14px', fontWeight: 800, color: '#142419' }}>
                      <MessageSquare size={15} color="#1F6338" />
                      <span>Notes terrain · Planche {img.number}</span>
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {(['Conserver', 'Modifier', 'Supprimer'] as const).map((st) => {
                        const active = currentContrib.status === st;
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => handleUpdateContrib(img.number, { status: st })}
                            style={{
                              padding: '5px 12px',
                              borderRadius: '999px',
                              border: 'none',
                              backgroundColor: active ? '#1F6338' : '#E6EEE6',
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

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '10px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '12px', fontWeight: 700, color: '#142419' }}>
                        Situation sur la scène
                      </label>
                      <input
                        type="text"
                        value={currentContrib.situation}
                        onChange={(e) => handleUpdateContrib(img.number, { situation: e.target.value })}
                        placeholder="Propositions sur la scène..."
                        style={{
                          width: '100%',
                          height: '38px',
                          padding: '0 10px',
                          borderRadius: '8px',
                          border: '1px solid #D5DDD5',
                          backgroundColor: '#FFFFFF',
                          fontSize: '13px',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '12px', fontWeight: 700, color: '#142419' }}>
                        Message clé proposé
                      </label>
                      <input
                        type="text"
                        value={currentContrib.mainMessage}
                        onChange={(e) => handleUpdateContrib(img.number, { mainMessage: e.target.value })}
                        placeholder="Message clé à enrichir..."
                        style={{
                          width: '100%',
                          height: '38px',
                          padding: '0 10px',
                          borderRadius: '8px',
                          border: '1px solid #D5DDD5',
                          backgroundColor: '#FFFFFF',
                          fontSize: '13px',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '12px', fontWeight: 700, color: '#142419' }}>
                        Pratique technique à retenir
                      </label>
                      <input
                        type="text"
                        value={currentContrib.technicalPractice}
                        onChange={(e) => handleUpdateContrib(img.number, { technicalPractice: e.target.value })}
                        placeholder="Ex: variété locale, stockage..."
                        style={{
                          width: '100%',
                          height: '38px',
                          padding: '0 10px',
                          borderRadius: '8px',
                          border: '1px solid #D5DDD5',
                          backgroundColor: '#FFFFFF',
                          fontSize: '13px',
                          boxSizing: 'border-box',
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '12px', fontWeight: 700, color: '#142419' }}>
                        Conseil terrain
                      </label>
                      <input
                        type="text"
                        value={currentContrib.practicalTip}
                        onChange={(e) => handleUpdateContrib(img.number, { practicalTip: e.target.value })}
                        placeholder="Conseil terrain Kwilu / Kwango..."
                        style={{
                          width: '100%',
                          height: '38px',
                          padding: '0 10px',
                          borderRadius: '8px',
                          border: '1px solid #D5DDD5',
                          backgroundColor: '#FFFFFF',
                          fontSize: '13px',
                          boxSizing: 'border-box',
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
                      padding: '9px 22px',
                      borderRadius: '999px',
                      backgroundColor: '#1F6338',
                      color: '#FFFFFF',
                      border: 'none',
                      fontWeight: 700,
                      fontSize: '13px',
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
