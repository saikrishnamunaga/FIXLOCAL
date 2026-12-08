import { RepairCategory, RepairerProfile, RepairRequest, RequestStatus, SustainabilityMetrics, Review } from '../types';
import { INITIAL_CATEGORIES, INITIAL_REPAIRERS, INITIAL_REQUESTS, INITIAL_METRICS } from './mockData';
import { api } from './api';

const STORAGE_KEYS = {
  REQUESTS: 'fixlocal_requests_v2',
  REPAIRERS: 'fixlocal_repairers_v2',
  CATEGORIES: 'fixlocal_categories_v2',
  REVIEWS: 'fixlocal_reviews_v2',
};

class DataStoreService {
  private categories: RepairCategory[] = INITIAL_CATEGORIES;
  private repairers: RepairerProfile[] = INITIAL_REPAIRERS;
  private requests: RepairRequest[] = INITIAL_REQUESTS;
  private reviews: Review[] = [
    {
      id: 1,
      request_id: 2,
      customer_id: 1,
      repairer_id: 2,
      customer_name: 'Sarah Miller',
      rating: 5,
      comment: 'Marcus and the GreenSpoke team overhauled my commuter bike brakes in under 2 days. Incredible workmanship, fair price, and saved me hundreds compared to buying a replacement.',
      created_at: '2026-10-22T09:30:00Z',
    },
    {
      id: 2,
      request_id: 1,
      customer_id: 3,
      repairer_id: 1,
      customer_name: 'Elena Rostova',
      rating: 5,
      comment: 'Saved an expensive OLED display with high precision micro-soldering. Highly recommend Vance Precision!',
      created_at: '2026-10-23T11:00:00Z',
    }
  ];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const savedRequests = localStorage.getItem(STORAGE_KEYS.REQUESTS);
      if (savedRequests) {
        this.requests = JSON.parse(savedRequests);
      } else {
        this.saveRequests();
      }

      const savedRepairers = localStorage.getItem(STORAGE_KEYS.REPAIRERS);
      if (savedRepairers) {
        this.repairers = JSON.parse(savedRepairers);
      } else {
        this.saveRepairers();
      }
    } catch (e) {
      console.warn('LocalStorage error, using defaults', e);
    }
  }

  private saveRequests() {
    try {
      localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(this.requests));
    } catch (e) {
      console.warn('Failed to save requests', e);
    }
  }

  private saveRepairers() {
    try {
      localStorage.setItem(STORAGE_KEYS.REPAIRERS, JSON.stringify(this.repairers));
    } catch (e) {
      console.warn('Failed to save repairers', e);
    }
  }

  // Categories
  async getCategories(): Promise<RepairCategory[]> {
    try {
      const res = await api.get('/categories');
      if (res.data && res.data.length > 0) return res.data;
    } catch {}
    return this.categories;
  }

  // Repairers
  async getRepairers(params?: {
    search?: string;
    category?: string;
    city?: string;
    verifiedOnly?: boolean;
    availableOnly?: boolean;
    minRating?: number;
  }): Promise<RepairerProfile[]> {
    try {
      const res = await api.get('/repairers', { params });
      if (res.data && res.data.length > 0) return res.data;
    } catch {}

    let list = [...this.repairers];
    if (params?.search) {
      const q = params.search.toLowerCase();
      list = list.filter(r => 
        r.business_name.toLowerCase().includes(q) ||
        r.skills.some(s => s.toLowerCase().includes(q)) ||
        (r.locality || '').toLowerCase().includes(q) ||
        r.service_city.toLowerCase().includes(q)
      );
    }
    if (params?.category) {
      list = list.filter(r => 
        r.categories.some(c => c.slug === params.category || c.name.toLowerCase() === params.category?.toLowerCase())
      );
    }
    if (params?.city) {
      const cityQ = params.city.toLowerCase();
      list = list.filter(r =>
        r.service_city.toLowerCase().includes(cityQ) ||
        (r.locality || '').toLowerCase().includes(cityQ)
      );
    }
    if (params?.verifiedOnly) {
      list = list.filter(r => r.is_verified);
    }
    if (params?.availableOnly) {
      list = list.filter(r => r.is_available);
    }
    if (params?.minRating) {
      list = list.filter(r => r.rating >= params.minRating!);
    }
    return list;
  }

  async getRepairerById(id: number): Promise<RepairerProfile | undefined> {
    try {
      const res = await api.get(`/repairers/${id}`);
      if (res.data) return res.data;
    } catch {}
    return this.repairers.find(r => r.id === id);
  }

  async verifyRepairer(repairerId: number, isVerified: boolean): Promise<RepairerProfile | undefined> {
    try {
      await api.patch(`/admin/repairers/${repairerId}/verify`, null, {
        params: { is_verified: isVerified },
      });
    } catch (err) {
      throw err;
    }
    const rep = this.repairers.find(r => r.id === repairerId);
    if (rep) {
      rep.is_verified = isVerified;
      this.saveRepairers();
    }
    return rep;
  }

  // Requests
  async getRequests(filters?: { customerId?: number; repairerId?: number }): Promise<RepairRequest[]> {
    try {
      const res = await api.get('/requests');
      if (Array.isArray(res.data)) {
        return res.data;
      }
    } catch {}

    let list = [...this.requests];
    if (filters?.customerId) {
      list = list.filter(r => r.customer_id === filters.customerId);
    }
    if (filters?.repairerId) {
      list = list.filter(r => r.repairer_id === filters.repairerId);
    }
    return list;
  }

  async getRequestById(id: number): Promise<RepairRequest | undefined> {
    try {
      const res = await api.get(`/requests/${id}`);
      if (res.data) return res.data;
    } catch {}
    return this.requests.find(r => r.id === id);
  }

  async createRequest(data: Partial<RepairRequest> & { image_url?: string }): Promise<RepairRequest> {
    const payload = {
      category_id: data.category_id || 1,
      repairer_id: data.repairer_id || null,
      title: data.title || `${data.item_name || 'Item'} Repair`,
      item_name: data.item_name || 'Generic Item',
      item_age_years: data.item_age_years ?? null,
      damage_description: data.damage_description || '',
      locality: data.locality || null,
      location_city: data.location_city || 'Hyderabad, Telangana',
      address_line: data.address_line || null,
      service_type: data.service_type || 'home_service',
      contact_preference: data.contact_preference || 'phone',
      image_url: data.image_url || data.images?.[0]?.image_url || null,
    };

    const res = await api.post('/requests', payload);
    return res.data;
  }

  async updateRequestStatus(requestId: number, newStatus: RequestStatus, note?: string, _userRole: string = 'User'): Promise<RepairRequest | undefined> {
    const res = await api.patch(`/requests/${requestId}/status`, {
      status: newStatus,
      note: note || undefined,
    });
    return res.data;
  }

  async submitQuote(requestId: number, quoteData: { repairer_id?: number; repairer_name?: string; amount: number; estimated_days: number; note?: string }): Promise<RepairRequest | undefined> {
    await api.post(`/requests/${requestId}/quotes`, {
      amount: quoteData.amount,
      estimated_days: quoteData.estimated_days,
      note: quoteData.note,
    });
    return await this.getRequestById(requestId);
  }

  async approveQuote(requestId: number, quoteId: number): Promise<RepairRequest | undefined> {
    const res = await api.post(`/requests/${requestId}/quotes/${quoteId}/approve`);
    return res.data;
  }

  // Reviews
  async getReviews(repairerId?: number): Promise<Review[]> {
    try {
      const res = await api.get('/requests/reviews', {
        params: repairerId ? { repairer_id: repairerId } : undefined,
      });
      if (Array.isArray(res.data)) return res.data;
    } catch {}
    if (repairerId) {
      return this.reviews.filter(r => r.repairer_id === repairerId);
    }
    return this.reviews;
  }

  async addReview(data: Omit<Review, 'id' | 'created_at'>): Promise<Review> {
    if (data.request_id) {
      const res = await api.post(`/requests/${data.request_id}/reviews`, {
        request_id: data.request_id,
        repairer_id: data.repairer_id,
        rating: data.rating,
        comment: data.comment,
      });
      return res.data;
    }
    const newReview: Review = {
      id: this.reviews.length + 1,
      ...data,
      created_at: new Date().toISOString(),
    };
    this.reviews.unshift(newReview);
    return newReview;
  }

  // Sustainability Metrics
  async getMetrics(): Promise<SustainabilityMetrics> {
    const completedCount = this.requests.filter(r => r.status === 'completed').length;
    return {
      ...INITIAL_METRICS,
      total_repairs_completed: INITIAL_METRICS.total_repairs_completed + completedCount,
      estimated_waste_diverted_kg: INITIAL_METRICS.estimated_waste_diverted_kg + (completedCount * 3.2),
    };
  }
}

export const dataStore = new DataStoreService();
