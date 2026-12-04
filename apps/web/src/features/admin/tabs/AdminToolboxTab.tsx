import React, { useEffect, useState } from 'react';
import {
  Download,
  Edit3,
  CheckCircle2,
  MessageSquare,
  Lightbulb,
  Wrench,
  Image as ImageIcon,
  FileText,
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

  const hasContributionText = (c?: Partial<ImageContributionNote>) =>
    Boolean(c && (c.situation || c.mainMessage || c.technicalPractice || c.practicalTip));

  const countFilled = BOITE_A_IMAGES_DATA.filter((img) => hasContributionText(contribs[img.number])).length;
  const countModify = BOITE_A_IMAGES_DATA.filter(
    (img) => contribs[img.number]?.status === 'Modifier'
  ).length;
  const countDelete = BOITE_A_IMAGES_DATA.filter(
    (img) => contribs[img.number]?.status === 'Supprimer'
  ).length;

  const filtered = BOITE_A_IMAGES_DATA.filter((img) => {
    const c = contribs[img.number];
    if (filterMode === 'WITH_FEEDBACK') return hasContributionText(c) || (c && c.status !== 'Conserver');
    if (filterMode === 'Modifier') return c?.status === 'Modifier';
    if (filterMode === 'Supprimer') return c?.status === 'Supprimer';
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
      {/* Top Manager Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '14px',
          backgroundColor: '#FFFFFF',
          padding: '20px 24px',
          borderRadius: '18px',
          border: '1px solid #E2E8E2',
          boxShadow: '0 4px 16px rgba(18, 36, 24, 0.03)',
        }}
      >
        <div style={{ flex: '1 1 280px' }}>
          <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#122017' }}>
            Retours Terrain · Boîte à Images (Grille de travail)
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '13.5px', color: '#5F685F', lineHeight: '20px' }}>
            Consultez directement toutes les propositions saisies par les utilisateurs et animateurs pour chaque fiche (situation, messages clés, notions techniques et conseils pratiques).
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
            fontWeight: 800,
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 14px rgba(31, 99, 56, 0.22)',
          }}
        >
          <Download size={15} color="#FFFFFF" />
          <span>Exporter la Synthèse (CSV)</span>
        </button>
      </div>

      {/* Summary KPI Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))',
          gap: '12px',
        }}
      >
        {[
          { label: 'Total des fiches', val: '12', color: '#122017', bg: '#FFFFFF' },
          { label: 'Fiches avec retours', val: `${countFilled}`, color: '#1F6338', bg: '#F2F9F3' },
          { label: 'À modifier', val: `${countModify}`, color: '#8C6218', bg: '#FFF9EB' },
          { label: 'À supprimer', val: `${countDelete}`, color: '#B91C1C', bg: '#FEF2F2' },
        ].map((kpi, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: kpi.bg,
              border: '1px solid #E2E8E2',
              borderRadius: '14px',
              padding: '14px 16px',
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#68746A' }}>{kpi.label}</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: kpi.color, marginTop: '4px' }}>
              {kpi.val}
            </div>
          </div>
        ))}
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

      {/* Global Observations & Filter Tabs */}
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
            Observations générales saisies (Kwilu &amp; Kwango)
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
            { id: 'WITH_FEEDBACK' as const, label: `Fiches avec retours (${countFilled})` },
            { id: 'ALL' as const, label: 'Toutes les 12 fiches' },
            { id: 'Modifier' as const, label: `Propositions à modifier (${countModify})` },
            { id: 'Supprimer' as const, label: `À supprimer (${countDelete})` },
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
                  border: active ? '1.5px solid #1F6338' : '1px solid #D5DDD5',
                  backgroundColor: active ? '#1F6338' : '#FAF8F3',
                  color: active ? '#FFFFFF' : '#1F6338',
                  fontSize: '12px',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Humanized Feed of User-Typed Contributions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {filtered.length === 0 ? (
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8E2',
              borderRadius: '16px',
              padding: '32px',
              textAlign: 'center',
              color: '#68746A',
              fontSize: '13.5px',
            }}
          >
            Aucune fiche ne correspond à ce filtre pour le moment.
          </div>
        ) : (
          filtered.map((item) => {
            const c = contribs[item.number] || ({} as Partial<ImageContributionNote>);
            const currentStatus = c.status || 'Conserver';
            const hasText = hasContributionText(c);

            return (
              <div
                key={item.number}
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '18px',
                  border: '1px solid #E2E8E2',
                  padding: '20px',
                  boxShadow: '0 6px 18px rgba(18, 36, 24, 0.035)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '16px',
                }}
              >
                {/* Card Header: Photo + Title + Status + Edit CTA */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '14px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: '1 1 320px', minWidth: 0 }}>
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      style={{
                        width: '92px',
                        height: '64px',
                        objectFit: 'cover',
                        objectPosition: 'center 25%',
                        borderRadius: '12px',
                        border: '1px solid #DCE5DC',
                        flexShrink: 0,
                      }}
                    />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '4px' }}>
                        <span
                          style={{
                            backgroundColor: '#EBF4EC',
                            color: '#1F6338',
                            padding: '2px 8px',
                            borderRadius: '6px',
                            fontSize: '11.5px',
                            fontWeight: 800,
                          }}
                        >
                          Image {item.number}
                        </span>
                        <span
                          style={{
                            backgroundColor: item.phaseColor,
                            color: '#FFFFFF',
                            padding: '2px 9px',
                            borderRadius: '999px',
                            fontSize: '10.5px',
                            fontWeight: 800,
                          }}
                        >
                          {item.phaseLabel}
                        </span>
                      </div>
                      <div style={{ fontSize: '16px', fontWeight: 800, color: '#122017', lineHeight: 1.25 }}>
                        {item.title}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span
                      style={{
                        padding: '5px 11px',
                        borderRadius: '999px',
                        fontSize: '12px',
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
                      Décision : {currentStatus}
                    </span>

                    <button
                      type="button"
                      onClick={() => setSelectedImageNumber(item.number)}
                      style={{
                        backgroundColor: '#FAF8F3',
                        border: '1px solid #D5DDD5',
                        borderRadius: '10px',
                        color: '#1F6338',
                        cursor: 'pointer',
                        padding: '7px 13px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '12.5px',
                        fontWeight: 700,
                      }}
                    >
                      <Edit3 size={14} />
                      <span>Modifier</span>
                    </button>
                  </div>
                </div>

                {/* All 4 User-Typed Results Displayed Clearly */}
                {hasText ? (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                      gap: '12px',
                      paddingTop: '12px',
                      borderTop: '1px solid #EEF2EE',
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: '#FAF8F3',
                        borderRadius: '12px',
                        padding: '12px 14px',
                        border: '1px solid #EAE6DD',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: 800, color: '#5F685F', marginBottom: '4px' }}>
                        <ImageIcon size={13} color="#1F6338" />
                        <span>Situation à représenter / adapter</span>
                      </div>
                      <div style={{ fontSize: '13px', color: '#18241B', lineHeight: '19px' }}>
                        {c.situation || <span style={{ color: '#94A096', fontStyle: 'italic' }}>Non renseigné</span>}
                      </div>
                    </div>

                    <div
                      style={{
                        backgroundColor: '#FAF8F3',
                        borderRadius: '12px',
                        padding: '12px 14px',
                        border: '1px solid #EAE6DD',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: 800, color: '#5F685F', marginBottom: '4px' }}>
                        <FileText size={13} color="#1F6338" />
                        <span>Message principal ou complémentaire</span>
                      </div>
                      <div style={{ fontSize: '13px', color: '#18241B', lineHeight: '19px' }}>
                        {c.mainMessage || <span style={{ color: '#94A096', fontStyle: 'italic' }}>Non renseigné</span>}
                      </div>
                    </div>

                    <div
                      style={{
                        backgroundColor: '#FAF8F3',
                        borderRadius: '12px',
                        padding: '12px 14px',
                        border: '1px solid #EAE6DD',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: 800, color: '#5F685F', marginBottom: '4px' }}>
                        <Wrench size={13} color="#1F6338" />
                        <span>Pratique ou notion technique à ajouter</span>
                      </div>
                      <div style={{ fontSize: '13px', color: '#18241B', lineHeight: '19px' }}>
                        {c.technicalPractice || <span style={{ color: '#94A096', fontStyle: 'italic' }}>Non renseigné</span>}
                      </div>
                    </div>

                    <div
                      style={{
                        backgroundColor: '#F3FAF5',
                        borderRadius: '12px',
                        padding: '12px 14px',
                        border: '1px solid #D5EBD9',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', fontWeight: 800, color: '#1F6338', marginBottom: '4px' }}>
                        <Lightbulb size={13} color="#1F6338" />
                        <span>Conseil pratique à retenir</span>
                      </div>
                      <div style={{ fontSize: '13px', color: '#122017', fontWeight: 600, lineHeight: '19px' }}>
                        {c.practicalTip || <span style={{ color: '#94A096', fontWeight: 400, fontStyle: 'italic' }}>Non renseigné</span>}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      paddingTop: '10px',
                      borderTop: '1px solid #EEF2EE',
                      fontSize: '12.5px',
                      color: '#7B877D',
                      fontStyle: 'italic',
                    }}
                  >
                    Aucune contribution saisie pour cette image — cliquez sur « Modifier » pour ajouter des observations terrain.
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
