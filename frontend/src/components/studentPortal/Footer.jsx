import React, { useState } from 'react';
import { X } from 'lucide-react';

export function Footer({ schoolInfo }) {
  const [modalTopic, setModalTopic] = useState(null);

  const modalCopy = {
    privacy: {
      title: 'Privacy Policy',
      body: `${schoolInfo.name} collects student attendance, academic records, and school portal data solely for school operations and student/parent access.`,
    },
    terms: {
      title: 'Terms & Conditions',
      body: `Access to ${schoolInfo.name} is restricted to enrolled students, parents/guardians, and authorized school staff.`,
    },
    help: {
      title: 'Help & Support',
      body: `Need help with login, homework, or school websites? Contact the school desk at ${schoolInfo.email} or call ${schoolInfo.helpline}.`,
    },
  };

  return (
    <>
      <footer className="app-footer">
        <span>{schoolInfo.copyright}</span>
        <div className="footer-links">
          <button onClick={() => setModalTopic('privacy')}>Privacy Policy</button>
          <span>|</span>
          <button onClick={() => setModalTopic('terms')}>Terms &amp; Conditions</button>
          <span>|</span>
          <button onClick={() => setModalTopic('help')}>Help</button>
        </div>
      </footer>

      {modalTopic && (
        <div className="modal-backdrop" onClick={() => setModalTopic(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 18 }}>{modalCopy[modalTopic].title}</h3>
              <button
                onClick={() => setModalTopic(null)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>
            <p style={{ margin: 0, lineHeight: 1.6, color: '#4B5563', fontSize: 14 }}>
              {modalCopy[modalTopic].body}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
