import React from 'react';
import { ModuleIcon } from './ModuleIcon';
import { Link2, ExternalLink, LogOut } from 'lucide-react';

export function Sidebar({ items, activeId, isOpen, onSelect, socialLinks = [], onLogout }) {
  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      {items.map((item) => {
        const isActive = activeId === item.id;
        return (
          <button
            key={item.id}
            className={`sidebar-item ${isActive ? 'active' : ''}`}
            onClick={() => onSelect(item.id)}
          >
            <ModuleIcon
              id={item.id}
              size={17}
              variant="sidebar"
              color={isActive ? '#8F101C' : 'rgba(255,255,255,0.92)'}
            />
            <span>{item.label}</span>
          </button>
        );
      })}

      {socialLinks.length > 0 && (
        <>
          <p className="sidebar-section-label">School Online</p>
          {socialLinks.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="sidebar-item"
            >
              <Link2 size={17} color="rgba(255,255,255,0.92)" />
              <span style={{ flex: 1 }}>{link.platform}</span>
              <ExternalLink size={13} color="rgba(255,255,255,0.65)" />
            </a>
          ))}
        </>
      )}

      <div style={{ marginTop: 'auto', paddingTop: 12 }}>
        <button
          className="sidebar-item"
          onClick={onLogout}
          style={{ color: '#FECACA' }}
        >
          <LogOut size={17} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
