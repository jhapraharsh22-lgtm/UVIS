import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function AppLayout() {
  const [socialLinks, setSocialLinks] = useState([]);

  useEffect(() => {
    api.get('/social-links').then(res => setSocialLinks(res.data.social_links || [])).catch(() => {});
  }, []);

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar socialLinks={socialLinks} />
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
