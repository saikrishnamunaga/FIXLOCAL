import React, { useState, useEffect } from 'react';
import { dataStore } from '../../services/dataStore';
import { Review, RepairerProfile } from '../../types';
import { RepairerNavTabs } from '../../components/repairer/RepairerNavTabs';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Star, MessageSquare, ThumbsUp } from 'lucide-react';

export const RepairerReviewsPage: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [profile, setProfile] = useState<RepairerProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = async () => {
    setIsLoading(true);
    const reps = await dataStore.getRepairers();
    const p = reps[0];
    if (p) {
      setProfile(p);
      const revs = await dataStore.getReviews(p.id);
      setReviews(revs);
    }
    setIsLoading(false);
  };

  const avgRating = profile?.rating || 4.9;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-[#242721] tracking-tight">Customer Reviews & Ratings</h1>
        <p className="text-xs text-[#64685E]">
          Feedback and star ratings posted by verified customers who completed repairs with your workshop
        </p>
      </div>

      <RepairerNavTabs />

      {/* Ratings Scorecard */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="text-center p-6 space-y-2">
          <span className="text-xs text-[#8E9287] uppercase font-bold tracking-wider">Overall Rating</span>
          <div className="text-3xl font-black text-[#242721]">{avgRating}</div>
          <div className="flex justify-center text-amber-500">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-current" />
            ))}
          </div>
          <span className="text-[11px] text-[#64685E] block">Based on {reviews.length} customer reviews</span>
        </Card>

        <Card className="text-center p-6 space-y-2 sm:col-span-2 flex flex-col justify-center">
          <div className="flex items-center justify-between text-xs font-semibold text-[#53564E]">
            <span>5 Stars</span>
            <div className="w-2/3 h-2 bg-[#F0F1EB] rounded-full overflow-hidden">
              <div className="h-full bg-amber-400 rounded-full" style={{ width: '92%' }} />
            </div>
            <span>92%</span>
          </div>
          <div className="flex items-center justify-between text-xs font-semibold text-[#53564E]">
            <span>4 Stars</span>
            <div className="w-2/3 h-2 bg-[#F0F1EB] rounded-full overflow-hidden">
              <div className="h-full bg-amber-400 rounded-full" style={{ width: '8%' }} />
            </div>
            <span>8%</span>
          </div>
          <div className="flex items-center justify-between text-xs font-semibold text-[#8E9287]">
            <span>3 & Below</span>
            <div className="w-2/3 h-2 bg-[#F0F1EB] rounded-full overflow-hidden">
              <div className="h-full bg-amber-400 rounded-full" style={{ width: '0%' }} />
            </div>
            <span>0%</span>
          </div>
        </Card>
      </div>

      {/* Reviews Stream */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-[#242721]">All Verified Customer Reviews ({reviews.length})</h3>

        {reviews.length === 0 ? (
          <Card className="text-center py-12 text-xs text-[#8E9287]">
            No reviews logged yet. They will appear here once customers submit feedback.
          </Card>
        ) : (
          reviews.map((rev) => (
            <Card key={rev.id} className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#E2EF9E] text-[#343D11] flex items-center justify-center font-bold text-xs">
                    {rev.customer_name ? rev.customer_name[0] : 'C'}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#242721]">{rev.customer_name}</h4>
                    <span className="text-[10px] text-[#8E9287]">Verified Customer &bull; Hyderabad</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-amber-500">
                  {[...Array(rev.rating)].map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
              </div>

              <p className="text-xs text-[#53564E] leading-relaxed pl-10">
                "{rev.comment}"
              </p>

              <div className="pl-10 text-[10px] text-[#8E9287]">
                Posted {new Date(rev.created_at).toLocaleDateString()}
              </div>
            </Card>
          ))
        )}
      </div>

    </div>
  );
};
