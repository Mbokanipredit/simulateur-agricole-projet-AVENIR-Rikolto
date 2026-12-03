import React from 'react';
import { useSetAtom } from 'jotai';
import {
  Sprout,
  MapPin,
  ArrowRight,
  BookOpen,
  Calculator,
  ShieldCheck,
  WifiOff,
  ChevronRight,
} from 'lucide-react';
import {
  activeMainSectionAtom,
  MainSection,
  selectedToolboxArticleSlugAtom,
} from '../atoms/appAtoms';

export const Footer: React.FC = () => {
  const setMainSection = useSetAtom(activeMainSectionAtom);
  const setSelectedArticleSlug = useSetAtom(selectedToolboxArticleSlugAtom);

  const go = (section: MainSection) => {
    if (section === 'TOOLBOX') {
      setSelectedArticleSlug(null);
    }
    setMainSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks: { label: string; section: MainSection }[] = [
    { label: 'Accueil', section: 'HOME' },
    { label: 'Simulateur économique', section: 'SIMULATOR' },
    { label: 'Résultats & Rentabilité', section: 'RESULTS' },
    { label: 'Boîte à images (12 fiches)', section: 'TOOLBOX' },
    { label: 'Comment ça marche', section: 'HOW_IT_WORKS' },
  ];

  const crops = [
    'Café Robusta',
    'Cacao villageois',
    'Manioc amélioré',
    'Maïs grain',
    'Arachide & Niébé',
  ];

  return (
    <footer
      className="no-print"
      style={{
        position: 'relative',
        width: '100%',
        background: 'linear-gradient(180deg, #0D351D 0%, #092514 100%)',
        color: '#E5EFE7',
        borderTop: '3px solid #F2B632',
        overflow: 'hidden',
      }}
    >
      {/* Subtle warm sunlight radial glow */}
      <div
        style={{
          position: 'absolute',
          top: '-120px',
          right: '-80px',
          width: '420px',
          height: '420px',
          borderRadius: '999px',
          background:
            'radial-gradient(circle, rgba(242, 182, 50, 0.08) 0%, rgba(242, 182, 50, 0) 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Subtle botanical field horizon watermark */}
      <svg
        viewBox="0 0 400 180"
        fill="none"
        style={{
          position: 'absolute',
          left: '-20px',
          bottom: '10px',
          width: '320px',
          height: '150px',
          opacity: 0.05,
          pointerEvents: 'none',
        }}
      >
        <path
          d="M10 155 Q110 110 220 140 T390 120"
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <path
          d="M10 172 Q140 130 270 158 T390 144"
          stroke="#F2B632"
          strokeWidth="1.5"
        />
        <circle cx="95" cy="95" r="26" stroke="#FFFFFF" strokeWidth="1.5" />
        <path d="M95 121 V152" stroke="#FFFFFF" strokeWidth="2" />
      </svg>

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: '1240px',
          width: '100%',
          margin: '0 auto',
          padding: 'clamp(36px, 5vw, 56px) clamp(16px, 3vw, 28px) 28px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: '34px',
        }}
      >
        {/* Top Humanized Brand & Action Strip */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '24px',
            paddingBottom: '28px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.12)',
          }}
        >
          <div style={{ flex: '1.3 1 320px', maxWidth: '640px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '12px',
              }}
            >
              <div
                style={{
                  width: '42px',
                  height: '42px',
                  borderRadius: '12px',
                  backgroundColor: '#F2B632',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 8px 20px rgba(242, 182, 50, 0.25)',
                }}
              >
                <Sprout size={22} color="#122017" />
              </div>
              <div>
                <div
                  style={{
                    fontSize: '16px',
                    fontWeight: 800,
                    color: '#FFFFFF',
                    letterSpacing: '0.8px',
                    textTransform: 'uppercase',
                  }}
                >
                  PROJET AVENIR
                </div>
                <div
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#F2B632',
                    marginTop: '1px',
                  }}
                >
                  Éducation Entrepreneuriale &amp; Décision Paysanne · Rikolto RDC
                </div>
              </div>
            </div>

            <p
              style={{
                margin: 0,
                fontSize: '14px',
                color: '#C7D9CB',
                lineHeight: '22px',
              }}
            >
              Aux côtés des familles agricoles, femmes, jeunes entrepreneurs et organisations paysannes du Kwilu et du Kwango pour transformer chaque campagne en revenu durable et en sécurité alimentaire.
            </p>
          </div>

          {/* Direct CTA Pills */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <button
              type="button"
              onClick={() => go('SIMULATOR')}
              style={{
                height: '44px',
                padding: '0 20px',
                borderRadius: '999px',
                border: 'none',
                backgroundColor: '#F2B632',
                color: '#122017',
                fontFamily: 'inherit',
                fontSize: '13.5px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 8px 22px rgba(242, 182, 50, 0.25)',
              }}
            >
              <Calculator size={15} color="#122017" />
              <span>Lancer une simulation</span>
              <ArrowRight size={14} color="#122017" />
            </button>

            <button
              type="button"
              onClick={() => go('TOOLBOX')}
              style={{
                height: '44px',
                padding: '0 18px',
                borderRadius: '999px',
                border: '1px solid rgba(255, 255, 255, 0.26)',
                backgroundColor: 'rgba(255, 255, 255, 0.08)',
                color: '#FFFFFF',
                fontFamily: 'inherit',
                fontSize: '13.5px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <BookOpen size={15} color="#F2B632" />
              <span>Boîte à images</span>
            </button>
          </div>
        </div>

        {/* Structured 4-Column Professional Grid */}
        <div className="avenir-footer-grid">
          {/* Column 1: Ancrage terrain & accessibilité */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 800,
                color: '#F2B632',
                letterSpacing: '0.8px',
                textTransform: 'uppercase',
              }}
            >
              Ancrage terrain
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '9px',
                fontSize: '13.5px',
                color: '#DCE7DF',
                lineHeight: '20px',
              }}
            >
              <MapPin size={16} color="#F2B632" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontWeight: 700, color: '#FFFFFF' }}>
                  Provinces du Kwilu et du Kwango
                </div>
                <div style={{ fontSize: '12.5px', color: '#A5BBA9', marginTop: '2px' }}>
                  Kikwit, Bulungu, Idiofa, Masi-Manimba, Kenge &amp; Popokabaka
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                marginTop: '4px',
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  color: '#DCE7DF',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  borderRadius: '999px',
                  padding: '5px 11px',
                }}
              >
                <ShieldCheck size={13} color="#F2B632" />
                Accès libre sans compte
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  color: '#DCE7DF',
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  borderRadius: '999px',
                  padding: '5px 11px',
                }}
              >
                <WifiOff size={13} color="#F2B632" />
                Compatible hors ligne
              </span>
            </div>
          </div>

          {/* Column 2: Plateforme Navigation */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 800,
                color: '#F2B632',
                letterSpacing: '0.8px',
                textTransform: 'uppercase',
                marginBottom: '4px',
              }}
            >
              Plateforme
            </div>
            {navLinks.map((item) => (
              <button
                key={item.section}
                type="button"
                className="avenir-footer-link"
                onClick={() => go(item.section)}
              >
                <ChevronRight size={13} color="#F2B632" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          {/* Column 3: Filières agricoles */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 800,
                color: '#F2B632',
                letterSpacing: '0.8px',
                textTransform: 'uppercase',
                marginBottom: '4px',
              }}
            >
              Filières accompagnées
            </div>
            {crops.map((crop) => (
              <button
                key={crop}
                type="button"
                className="avenir-footer-link"
                onClick={() => go('SIMULATOR')}
              >
                <ChevronRight size={13} color="#78A783" />
                <span>{crop}</span>
              </button>
            ))}
          </div>

          {/* Column 4: Partenaires & Cadre d'utilisation */}
          <div
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '14px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div
              style={{
                fontSize: '12px',
                fontWeight: 800,
                color: '#FFFFFF',
                letterSpacing: '0.6px',
                textTransform: 'uppercase',
              }}
            >
              Partenaires &amp; Transparence
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '6px',
              }}
            >
              {['Rikolto RDC', 'FIDA', 'AFD', 'FEM / GEF'].map((partner) => (
                <span
                  key={partner}
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#F2B632',
                    backgroundColor: 'rgba(242, 182, 50, 0.12)',
                    border: '1px solid rgba(242, 182, 50, 0.28)',
                    borderRadius: '6px',
                    padding: '3px 8px',
                  }}
                >
                  {partner}
                </span>
              ))}
            </div>

            <p
              style={{
                margin: 0,
                fontSize: '12.5px',
                color: '#A5BBA9',
                lineHeight: '19px',
              }}
            >
              Avec le soutien du FIDA, de l’AFD et du FEM/GEF. Les simulations constituent des repères pédagogiques d’aide à la décision et ne garantissent ni production ni revenus.
            </p>
          </div>
        </div>

        {/* Bottom Copyright & Field Readiness Bar */}
        <div
          style={{
            paddingTop: '20px',
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            fontSize: '12.5px',
            color: '#8EA895',
          }}
        >
          <div>
            © {new Date().getFullYear()} Projet AVENIR · Mis en œuvre par Rikolto en RDC
          </div>
          <div>
            Conçu pour les producteurs, coopératives et animateurs · RD Congo
          </div>
        </div>
      </div>
    </footer>
  );
};
