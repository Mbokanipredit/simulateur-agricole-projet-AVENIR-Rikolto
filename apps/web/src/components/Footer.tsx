import React from 'react';
import { useSetAtom } from 'jotai';
import {
  MapPin,
  ArrowRight,
  BookOpen,
  Calculator,
  ChevronRight,
  HeartHandshake,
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
        background: 'linear-gradient(180deg, #0E3A20 0%, #092615 100%)',
        color: '#E7F0E9',
        borderTop: '3px solid #F2B632',
        overflow: 'hidden',
      }}
    >
      {/* Gentle warm sunlight highlight */}
      <div
        style={{
          position: 'absolute',
          top: '-140px',
          right: '-80px',
          width: '440px',
          height: '440px',
          borderRadius: '999px',
          background:
            'radial-gradient(circle, rgba(242, 182, 50, 0.08) 0%, rgba(242, 182, 50, 0) 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Delicate agricultural horizon sketch watermark */}
      <svg
        viewBox="0 0 420 180"
        fill="none"
        style={{
          position: 'absolute',
          right: '2%',
          bottom: '8px',
          width: '340px',
          height: '145px',
          opacity: 0.05,
          pointerEvents: 'none',
        }}
      >
        <path
          d="M10 155 Q120 108 230 138 T410 118"
          stroke="#FFFFFF"
          strokeWidth="2"
        />
        <path
          d="M10 172 Q150 130 280 158 T410 144"
          stroke="#F2B632"
          strokeWidth="1.5"
        />
      </svg>

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: '1240px',
          width: '100%',
          margin: '0 auto',
          padding: 'clamp(38px, 5vw, 56px) clamp(16px, 3vw, 28px) 28px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: '34px',
        }}
      >
        {/* Top Humanized Brand Identity & Quick Actions */}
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
          <div style={{ flex: '1.35 1 320px', maxWidth: '640px' }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '14px',
                marginBottom: '14px',
              }}
            >
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: '12px',
                  padding: '7px 14px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  flexShrink: 0,
                  boxShadow: '0 6px 18px rgba(0, 0, 0, 0.16)',
                }}
              >
                <img
                  src="/logo.png"
                  alt="Logo Projet AVENIR"
                  loading="lazy"
                  decoding="async"
                  style={{
                    height: '46px',
                    width: 'auto',
                    objectFit: 'contain',
                    display: 'block',
                  }}
                />
                <div
                  style={{
                    width: '1px',
                    height: '28px',
                    backgroundColor: '#DDE3DD',
                  }}
                />
                <img
                  src="/rikolto.png"
                  alt="Rikolto"
                  loading="lazy"
                  decoding="async"
                  style={{
                    height: '32px',
                    width: 'auto',
                    objectFit: 'contain',
                    display: 'block',
                  }}
                />
              </div>
              <div
                style={{
                  fontSize: '13.5px',
                  fontWeight: 700,
                  color: '#F2B632',
                }}
              >
                Éducation Entrepreneuriale &amp; Décision Paysanne
              </div>
            </div>

            <p
              style={{
                margin: 0,
                fontSize: '14px',
                color: '#CFE0D2',
                lineHeight: '23px',
              }}
            >
              Pensé avec et pour les familles agricoles, les femmes, les jeunes et les organisations paysannes du Kwilu et du Kwango : planifier sa saison avec sérénité, valoriser son travail et renforcer l’alimentation du ménage.
            </p>
          </div>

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
                padding: '0 22px',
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
              <span>Simuler mon champ</span>
              <ArrowRight size={14} color="#122017" />
            </button>

            <button
              type="button"
              onClick={() => go('TOOLBOX')}
              style={{
                height: '44px',
                padding: '0 18px',
                borderRadius: '999px',
                border: '1px solid rgba(255, 255, 255, 0.28)',
                backgroundColor: 'rgba(255, 255, 255, 0.07)',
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

        {/* Humanized 3-Column Editorial Navigation & Field Presence */}
        <div className="avenir-footer-grid">
          {/* Column 1: Field Presence & Accompaniment */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 800,
                color: '#F2B632',
                letterSpacing: '0.8px',
                textTransform: 'uppercase',
              }}
            >
              Présence sur le terrain
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                fontSize: '13.5px',
                color: '#DCE7DF',
                lineHeight: '21px',
              }}
            >
              <MapPin size={17} color="#F2B632" style={{ flexShrink: 0, marginTop: '2px' }} />
              <div>
                <div style={{ fontWeight: 700, color: '#FFFFFF' }}>
                  Provinces du Kwilu et du Kwango (RDC)
                </div>
                <div style={{ fontSize: '13px', color: '#B5C8B9', marginTop: '3px' }}>
                  Antennes et groupements accompagnés à Kikwit, Bulungu, Idiofa, Masi-Manimba, Kenge et Popokabaka.
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                fontSize: '13px',
                color: '#B5C8B9',
                lineHeight: '20px',
              }}
            >
              <HeartHandshake
                size={17}
                color="#F2B632"
                style={{ flexShrink: 0, marginTop: '2px' }}
              />
              <div>
                Mis en œuvre par <strong style={{ color: '#FFFFFF' }}>Rikolto en RDC</strong> auprès des Organisations Paysannes et des animateurs ruraux.
              </div>
            </div>
          </div>

          {/* Column 2: Platform Links */}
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
              Explorer la plateforme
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

          {/* Column 3: Crops Supported */}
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
              Cultures accompagnées
            </div>
            {crops.map((crop) => (
              <button
                key={crop}
                type="button"
                className="avenir-footer-link"
                onClick={() => go('SIMULATOR')}
              >
                <ChevronRight size={13} color="#7CB388" />
                <span>{crop}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Clean, Humanized Bottom Bar */}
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
            color: '#9BB3A0',
          }}
        >
          <div>
            © {new Date().getFullYear()} Projet AVENIR · Rikolto en RDC — Kwilu &amp; Kwango
          </div>
          <div>
            Les simulations sont des repères indicatifs d’aide à la décision agricole.
          </div>
        </div>
      </div>
    </footer>
  );
};
