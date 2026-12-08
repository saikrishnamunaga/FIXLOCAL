import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { dataStore } from '../services/dataStore';
import { RepairCategory } from '../types';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { 
  Wrench, 
  Smartphone, 
  Laptop, 
  Cpu, 
  Bike, 
  Scissors, 
  Footprints, 
  Fan, 
  Armchair, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

export const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<RepairCategory[]>([]);

  useEffect(() => {
    dataStore.getCategories().then(setCategories);
  }, []);

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Smartphone': return <Smartphone className="w-6 h-6" />;
      case 'Laptop': return <Laptop className="w-6 h-6" />;
      case 'Cpu': return <Cpu className="w-6 h-6" />;
      case 'Fan': return <Fan className="w-6 h-6" />;
      case 'Bike': return <Bike className="w-6 h-6" />;
      case 'Armchair': return <Armchair className="w-6 h-6" />;
      case 'Scissors': return <Scissors className="w-6 h-6" />;
      case 'Footprints': return <Footprints className="w-6 h-6" />;
      default: return <Wrench className="w-6 h-6" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      
      {/* Header */}
      <div className="max-w-3xl space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E2EF9E] text-[#343D11] text-xs font-bold uppercase tracking-wider">
          <Wrench className="w-3.5 h-3.5" />
          Service Specialties
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#242721] tracking-tight">
          Repair Categories & Trade Disciplines
        </h1>
        <p className="text-sm sm:text-base text-[#64685E] leading-relaxed">
          From micro-soldered logic boards to Goodyear-welted leather shoes, browse our 9 specialized repair sectors and connect with vetted local craftspeople.
        </p>
      </div>

      {/* Grid of Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {categories.map((cat) => (
          <Card key={cat.id} hoverEffect className="space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              {/* Category Cover Image */}
              {cat.image_url && (
                <div className="rounded-2xl overflow-hidden h-44 bg-[#53564E] relative">
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 w-10 h-10 rounded-xl bg-white/90 backdrop-blur-md text-[#53564E] flex items-center justify-center shadow-xs">
                    {getCategoryIcon(cat.icon_name)}
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-xl font-bold text-[#242721]">{cat.name}</h3>
                <p className="text-xs text-[#64685E] mt-2 leading-relaxed">
                  {cat.description}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E8EAE3] flex items-center justify-between">
              <span className="text-xs font-bold text-[#53564E]">
                {cat.active_repairers_count || 8} Active Pros
              </span>
              <Link to={`/repairers?category=${cat.slug}`}>
                <Button variant="accent" size="sm" icon={<ArrowRight className="w-3.5 h-3.5" />}>
                  Browse Technicians
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>

    </div>
  );
};
