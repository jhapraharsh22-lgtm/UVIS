import { useEffect, useState } from 'react';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { Globe, ExternalLink } from 'lucide-react';

const categoryColors = {
  General: 'bg-blue-50 text-blue-700',
  Library: 'bg-purple-50 text-purple-700',
  Portal:  'bg-green-50 text-green-700',
  Exam:    'bg-orange-50 text-orange-700',
  Sports:  'bg-pink-50 text-pink-700',
};

export default function SchoolWebsites() {
  const [websites, setWebsites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/websites')
      .then(res => setWebsites(res.data.websites))
      .catch(() => toast.error('Failed to load websites'))
      .finally(() => setLoading(false));
  }, []);

  // Group by category
  const grouped = websites.reduce((acc, w) => {
    const cat = w.category || 'General';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(w);
    return acc;
  }, {});

  if (loading) return <div className="p-6"><div className="animate-pulse space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 bg-gray-100 rounded-xl" />)}</div></div>;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Globe className="h-6 w-6 text-blue-600" />
        <h2 className="text-2xl font-bold text-gray-900">School Websites</h2>
      </div>

      {Object.keys(grouped).length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Globe className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No school websites added yet.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([category, sites]) => (
            <div key={category}>
              <div className="flex items-center gap-2 mb-3">
                <span className={`badge ${categoryColors[category] || 'bg-gray-100 text-gray-700'}`}>{category}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {sites.map(site => (
                  <a
                    key={site.id}
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card hover:shadow-md transition-shadow flex items-start gap-3 group cursor-pointer"
                  >
                    <div className="bg-blue-50 p-2 rounded-lg flex-shrink-0">
                      {site.icon_url
                        ? <img src={site.icon_url} alt="" className="h-6 w-6" />
                        : <Globe className="h-6 w-6 text-blue-600" />
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <p className="font-semibold text-gray-900 text-sm truncate">{site.name}</p>
                        <ExternalLink className="h-3 w-3 text-gray-400 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      {site.description && (
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{site.description}</p>
                      )}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
