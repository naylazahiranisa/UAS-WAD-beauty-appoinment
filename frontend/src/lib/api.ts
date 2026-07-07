const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

async function request(path: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || 'Request failed');
  }
  return res.json();
}

export const api = {
  auth: {
    register: (data: { name: string; email: string; password: string; phone?: string }) =>
      request('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data: { email: string; password: string }) =>
      request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    profile: () => request('/auth/profile'),
    updateProfile: (data: { name?: string; email?: string; phone?: string }) =>
      request('/auth/profile', { method: 'PATCH', body: JSON.stringify(data) }),
    updateLocation: (data: { locationPermissionGranted: boolean; lastLatitude?: number; lastLongitude?: number }) =>
      request('/auth/location', { method: 'PATCH', body: JSON.stringify(data) }),
  },
  branches: {
    list: () => request('/branches'),
    nearby: (lat: number, lng: number) => request(`/branches/nearby?lat=${lat}&lng=${lng}`),
    detail: (id: number) => request(`/branches/${id}`),
  },
  services: {
    list: (category?: string, search?: string) =>
      request(`/services?${new URLSearchParams({ ...(category ? { category } : {}), ...(search ? { search } : {}) })}`),
    featured: () => request('/services/featured'),
    detail: (id: number) => request(`/services/${id}`),
  },
  therapists: {
    byBranch: (branchId: number) => request(`/therapists/branch/${branchId}`),
    availability: (therapistId: number, date: string) =>
      request(`/therapists/availability?therapistId=${therapistId}&date=${date}`),
  },
  bookings: {
    create: (data: any) => request('/bookings', { method: 'POST', body: JSON.stringify(data) }),
    my: () => request('/bookings/my'),
    detail: (id: number) => request(`/bookings/${id}`),
    cancel: (id: number) => request(`/bookings/${id}/cancel`, { method: 'PATCH' }),
    reschedule: (id: number, data: any) => request(`/bookings/${id}/reschedule`, { method: 'PATCH', body: JSON.stringify(data) }),
  },
  reviews: {
    create: (data: { bookingId: number; rating: number; comment?: string }) =>
      request('/reviews', { method: 'POST', body: JSON.stringify(data) }),
    byService: (serviceId: number) => request(`/reviews/service/${serviceId}`),
  },
  admin: {
    login: (data: { email: string; password: string }) =>
      request('/admin/login', { method: 'POST', body: JSON.stringify(data) }),
    dashboard: () => request('/admin/dashboard-stats'),
    trends: (days?: number) => request(`/admin/booking-trends?days=${days || 7}`),
    bookings: (params?: { branchId?: number; status?: string; date?: string }) => {
      const q = new URLSearchParams();
      if (params?.branchId) q.set('branchId', String(params.branchId));
      if (params?.status) q.set('status', params.status);
      if (params?.date) q.set('date', params.date);
      return request(`/admin/bookings?${q}`);
    },
    updateBookingStatus: (id: number, status: string) =>
      request(`/admin/bookings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    branches: () => request('/admin/branches'),
    createBranch: (data: any) => request('/admin/branches', { method: 'POST', body: JSON.stringify(data) }),
    updateBranch: (id: number, data: any) => request(`/admin/branches/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    deleteBranch: (id: number) => request(`/admin/branches/${id}`, { method: 'DELETE' }),
    services: () => request('/admin/services'),
    createService: (data: any) => request('/admin/services', { method: 'POST', body: JSON.stringify(data) }),
    updateService: (id: number, data: any) => request(`/admin/services/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    deleteService: (id: number) => request(`/admin/services/${id}`, { method: 'DELETE' }),
    therapists: () => request('/admin/therapists'),
    createTherapist: (data: any) => request('/admin/therapists', { method: 'POST', body: JSON.stringify(data) }),
    updateTherapist: (id: number, data: any) => request(`/admin/therapists/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    deleteTherapist: (id: number) => request(`/admin/therapists/${id}`, { method: 'DELETE' }),
    users: () => request('/admin/users'),
  },
};
