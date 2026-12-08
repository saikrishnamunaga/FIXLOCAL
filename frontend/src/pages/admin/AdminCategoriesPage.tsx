import React, { useState, useEffect } from 'react';
import { dataStore } from '../../services/dataStore';
import { RepairCategory } from '../../types';
import { AdminNavTabs } from '../../components/admin/AdminNavTabs';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Layers, Plus, Tag } from 'lucide-react';

export const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<RepairCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    setIsLoading(true);
    const cats = await dataStore.getCategories();
    setCategories(cats);
    setIsLoading(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-[#242721] tracking-tight">Service Categories</h1>
          <p className="text-xs text-[#64685E]">
            Platform repair domains, taxonomy definitions, and circular reuse categories
          </p>
        </div>
        <Badge variant="accent">{categories.length} Active Domains</Badge>
      </div>

      <AdminNavTabs />

      {isLoading ? (
        <div className="py-16 text-center text-xs text-[#64685E]">Loading categories...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {categories.map((c) => (
            <Card key={c.id} hoverEffect className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-xl bg-[#53564E] text-[#E2EF9E] flex items-center justify-center font-bold text-sm">
                  {c.name[0]}
                </div>
                <Badge variant="default" size="sm">{c.slug}</Badge>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#242721]">{c.name}</h3>
                <p className="text-xs text-[#64685E] mt-1 leading-relaxed">
                  {c.description || 'Specialized local maintenance and component repair domain.'}
                </p>
              </div>

              <div className="pt-2 border-t border-[#E8EAE3] text-[11px] text-[#8E9287] flex items-center justify-between">
                <span>Domain Active</span>
                <span className="text-emerald-700 font-semibold">&bull; Online</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
