import React from 'react';
import {
  LayoutDashboard,
  Sprout,
  FileSpreadsheet,
  BookOpen,
  Users,
  Settings,
  LogOut,
  ArrowLeft,
} from 'lucide-react';
import { AuthPortalUserDto } from '../../api/generated/avenirApi';

export type AdminTabId = 'DASHBOARD' | 'CROPS' | 'SIMULATIONS' | 'TOOLBOX' | 'USERS' | 'SETTINGS';

interface AdminSidebarProps {
  activeTab: AdminTabId;
  onSelectTab: (tab: AdminTabId) => void;
  currentUser: AuthPortalUserDto;
  onLogout: () => void;
  onBackToPublic: () => void;
  isOnline: boolean;
  mobileMenuOpen: boolean;
  onCloseMobileMenu: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  onSelectTab,
  currentUser,
  onLogout,
  onBackToPublic,
  mobileMenuOpen,
  onCloseMobileMenu,
}) => {
  const menuSections = [
    {
      title: 'Pilotage',
      items: [
        {
          id: 'DASHBOARD' as AdminTabId,
          label: 'Tableau de bord M&E',
          icon: <LayoutDashboard size={16} />,
        },
      ],
    },
    {
      title: 'Terrain & Outils',
      items: [
        {
          id: 'CROPS' as AdminTabId,
          label: 'Filières & Coûts',
          icon: <Sprout size={16} />,
          count: '5',
          badgeBg: '#EBF4EC',
          badgeColor: '#1F6338',
        },
        {
          id: 'SIMULATIONS' as AdminTabId,
          label: 'Simulations',
          icon: <FileSpreadsheet size={16} />,
          count: '16',
          badgeBg: '#F6F1E5',
          badgeColor: '#8C6218',
        },
        {
          id: 'TOOLBOX' as AdminTabId,
          label: 'Boîte à images',
          icon: <BookOpen size={16} />,
          count: '12',
          badgeBg: '#EEF2F6',
          badgeColor: '#3B4D5E',
        },
      ],
    },
    {
      title: 'Administration',
      items: [
        {
          id: 'USERS' as AdminTabId,
          label: 'Équipe & Animateurs',
          icon: <Users size={16} />,
          count: '5',
          badgeBg: '#EBF4EC',
          badgeColor: '#1F6338',
        },
        {
          id: 'SETTINGS' as AdminTabId,
          label: 'Paramètres',
          icon: <Settings size={16} />,
        },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={onCloseMobileMenu}
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(18, 36, 24, 0.45)',
            backdropFilter: 'blur(3px)',
            zIndex: 1000,
          }}
        />
      )}

      {/* Humanized Clean Sidebar (aligned 280px width) */}
      <aside
        style={{
          width: '280px',
          maxWidth: '85vw',
          backgroundColor: '#FFFFFF',
          color: '#122017',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          borderRight: '1px solid #E6ECE6',
          boxSizing: 'border-box',
          position: 'fixed',
          top: 0,
          bottom: 0,
          left: 0,
          zIndex: 1010,
          transform: mobileMenuOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          boxShadow: '2px 0 14px rgba(18, 36, 24, 0.03)',
        }}
        className={
          mobileMenuOpen
            ? 'avenir-admin-sidebar-responsive is-open'
            : 'avenir-admin-sidebar-responsive'
        }
      >
        <div style={{ overflowY: 'auto' }}>
          {/* Brand Header: AVENIR */}
          <div
            style={{
              padding: '16px 18px',
              backgroundColor: '#1F6338',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                padding: '8px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
              }}
            >
              <img
                src="/logo.png"
                alt="Logo AVENIR"
                loading="eager"
                decoding="sync"
                style={{
                  height: '44px',
                  width: 'auto',
                  objectFit: 'contain',
                  display: 'block',
                }}
              />
            </div>
          </div>

          {/* Navigation Groups */}
          <nav style={{ padding: '18px 14px 12px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {menuSections.map((section, sIdx) => (
              <div key={sIdx}>
                <div
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#88968B',
                    letterSpacing: '0.6px',
                    padding: '0 10px 8px',
                    textTransform: 'uppercase',
                  }}
                >
                  {section.title}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {section.items.map((item) => {
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className="avenir-admin-nav-btn"
                        onClick={() => {
                          onSelectTab(item.id);
                          onCloseMobileMenu();
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '10px',
                          width: '100%',
                          padding: '9px 11px',
                          borderRadius: '11px',
                          backgroundColor: active ? '#EBF4EC' : 'transparent',
                          color: active ? '#0E4523' : '#334036',
                          border: active ? '1px solid #CFE3D1' : '1px solid transparent',
                          cursor: 'pointer',
                          fontSize: '13.5px',
                          fontWeight: active ? 700 : 500,
                          textAlign: 'left',
                          boxSizing: 'border-box',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            minWidth: 0,
                            flex: 1,
                          }}
                        >
                          <span
                            style={{
                              width: '30px',
                              height: '30px',
                              borderRadius: '8px',
                              backgroundColor: active ? '#1F6338' : '#F4F6F4',
                              color: active ? '#FFFFFF' : '#58665B',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            {item.icon}
                          </span>
                          <span
                            style={{
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {item.label}
                          </span>
                        </div>

                        {item.count && (
                          <span
                            style={{
                              minWidth: '24px',
                              height: '22px',
                              padding: '0 7px',
                              borderRadius: '999px',
                              backgroundColor: active ? '#FFFFFF' : item.badgeBg,
                              color: active ? '#1F6338' : item.badgeColor,
                              border: active ? '1px solid #C8DEC9' : 'none',
                              fontSize: '11px',
                              fontWeight: 800,
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {item.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom User & Quick Actions */}
        <div
          style={{
            padding: '14px',
            borderTop: '1px solid #EAEFE9',
            backgroundColor: '#FAF8F3',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          <div style={{ padding: '2px 4px' }}>
            <div
              style={{
                fontSize: '12.5px',
                fontWeight: 700,
                color: '#122017',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {currentUser.name}
            </div>
            <div style={{ fontSize: '11px', color: '#68746A', marginTop: '1px' }}>
              {currentUser.province || 'Kwilu & Kwango'}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <button
              type="button"
              onClick={onBackToPublic}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                width: '100%',
                padding: '8px 12px',
                borderRadius: '10px',
                backgroundColor: '#FFFFFF',
                color: '#1F6338',
                border: '1px solid #D5DDD5',
                cursor: 'pointer',
                fontSize: '12.5px',
                fontWeight: 700,
              }}
            >
              <ArrowLeft size={14} color="#1F6338" />
              <span>Simulateur public</span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                width: '100%',
                padding: '7px 12px',
                borderRadius: '10px',
                backgroundColor: 'transparent',
                color: '#B91C1C',
                border: 'none',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: 600,
              }}
            >
              <LogOut size={13} color="#B91C1C" />
              <span>Déconnexion</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
