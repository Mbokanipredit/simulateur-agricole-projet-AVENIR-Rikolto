import React, { useState } from 'react';
import {
  DollarSign,
  Users,
  CheckCircle,
  Save,
  MapPin,
} from 'lucide-react';
import { adminSyncService, AdminProjectSettings } from '../services/adminSyncService';

export const AdminSettingsTab: React.FC = () => {
  const [settings, setSettings] = useState<AdminProjectSettings>(adminSyncService.getSettings());
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSave = () => {
    adminSyncService.saveSettings(settings);
    setStatusMessage('Paramètres globaux enregistrés avec succès.');
    setTimeout(() => setStatusMessage(null), 4000);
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
          padding: '20px 24px',
          borderRadius: '18px',
          border: '1px solid #E5EBE5',
          boxShadow: '0 4px 16px rgba(18, 36, 24, 0.03)',
        }}
      >
        <div style={{ flex: '1 1 260px', minWidth: 0 }}>
          <h1 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#142419' }}>
            Paramètres du Projet AVENIR
          </h1>
          <p style={{ margin: '5px 0 0', fontSize: '13.5px', color: '#5D6B60', lineHeight: '20px' }}>
            Ajustez le taux de change de référence et les objectifs d’accompagnement des ménages au Kwilu et au Kwango.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          style={{
            height: '42px',
            padding: '0 22px',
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
            boxShadow: '0 4px 14px rgba(31, 99, 56, 0.22)',
          }}
        >
          <Save size={15} color="#FFFFFF" />
          <span>Enregistrer</span>
        </button>
      </div>

      {statusMessage && (
        <div
          style={{
            backgroundColor: '#F0FDF4',
            border: '1px solid #BBF7D0',
            borderRadius: '12px',
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: '#166534',
            fontSize: '13.5px',
            fontWeight: 600,
          }}
        >
          <CheckCircle size={16} color="#16A34A" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Clean Responsive Settings Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
          gap: '20px',
        }}
      >
        {/* Card 1: Currency & Exchange Rate */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '18px',
            padding: '22px 24px',
            border: '1px solid #E5EBE5',
            boxShadow: '0 4px 18px rgba(18, 36, 24, 0.03)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: '#EEF6F0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <DollarSign size={18} color="#1F6338" />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: 800, color: '#142419' }}>
                Devise & Taux de change
              </h2>
              <div style={{ fontSize: '12px', color: '#6A776C' }}>
                Conversion automatique USD / CDF
              </div>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#142419', marginBottom: '6px' }}>
              Taux de référence (CDF pour 1 USD)
            </label>
            <input
              type="number"
              value={settings.exchangeRateCdfPerUsd}
              onChange={(e) => setSettings({ ...settings, exchangeRateCdfPerUsd: Number(e.target.value) })}
              style={{
                width: '100%',
                height: '42px',
                borderRadius: '10px',
                border: '1.5px solid #D8E2D8',
                backgroundColor: '#FAF9F5',
                padding: '0 14px',
                fontSize: '14.5px',
                fontWeight: 700,
                color: '#142419',
                boxSizing: 'border-box',
              }}
            />
            <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#6A776C', lineHeight: '18px' }}>
              Ce taux est appliqué dans le simulateur et les fiches de résultats pour tous les producteurs.
            </p>
          </div>
        </div>

        {/* Card 2: Seasonal Household Target */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            borderRadius: '18px',
            padding: '22px 24px',
            border: '1px solid #E5EBE5',
            boxShadow: '0 4px 18px rgba(18, 36, 24, 0.03)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                backgroundColor: '#FEF6E4',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Users size={18} color="#9A6B16" />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: 800, color: '#142419' }}>
                Objectifs de la Campagne
              </h2>
              <div style={{ fontSize: '12px', color: '#6A776C', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <MapPin size={11} />
                <span>Kwilu &amp; Kwango</span>
              </div>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12.5px', fontWeight: 700, color: '#142419', marginBottom: '6px' }}>
              Ménages accompagnés ciblés par saison
            </label>
            <input
              type="number"
              value={settings.targetHouseholds}
              onChange={(e) => setSettings({ ...settings, targetHouseholds: Number(e.target.value) })}
              style={{
                width: '100%',
                height: '42px',
                borderRadius: '10px',
                border: '1.5px solid #D8E2D8',
                backgroundColor: '#FAF9F5',
                padding: '0 14px',
                fontSize: '14.5px',
                fontWeight: 700,
                color: '#142419',
                boxSizing: 'border-box',
              }}
            />
            <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#6A776C', lineHeight: '18px' }}>
              Indicateur de suivi utilisé sur le tableau de bord pour mesurer la progression terrain (ex. 8 000 ménages).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
