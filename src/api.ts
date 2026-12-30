import type {
  SiteData,
  InquiryItem,
  InquiryStatus,
  CategoryItem,
  ProductItem,
  ServiceItem,
  AdminStatusResponse,
  EmailConfigStatus,
  InquiryEmailStatus,
} from './types.ts';

// Keep admin session token strictly in memory (never localStorage/sessionStorage)
let adminToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function setAdminToken(token: string | null): void {
  adminToken = token;
}

export function getAdminToken(): string | null {
  return adminToken;
}

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

function handleUnauthorizedIfNeeded(url: string, status: number): void {
  if (
    status === 401 &&
    url.startsWith('/api/admin/') &&
    url !== '/api/admin/login' &&
    url !== '/api/admin/setup' &&
    url !== '/api/admin/change-password'
  ) {
    adminToken = null;
    unauthorizedHandler?.();
  }
}

async function requestJson<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (adminToken) {
    headers.Authorization = `Bearer ${adminToken}`;
  }
  const res = await fetch(url, { ...options, headers });
  handleUnauthorizedIfNeeded(url, res.status);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : `Request failed (${res.status})`);
  }
  return data as T;
}

export function fetchSiteData(): Promise<SiteData> {
  return requestJson<SiteData>('/api/site');
}

export function submitInquiry(payload: {
  name: string;
  businessName: string;
  email: string;
  phone: string;
  inquiryType: string;
  productRef: string;
  message: string;
  ageConfirmed: boolean;
}): Promise<{ ok: boolean; id: string; emailStatus?: InquiryEmailStatus }> {
  return requestJson('/api/inquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function fetchAdminStatus(): Promise<AdminStatusResponse> {
  return requestJson<AdminStatusResponse>('/api/admin/status');
}

export function setupAdminPassword(password: string): Promise<{ token: string }> {
  return requestJson('/api/admin/setup', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function loginAdmin(password: string): Promise<{ token: string }> {
  return requestJson('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function logoutAdmin(): Promise<{ ok: boolean }> {
  return requestJson('/api/admin/logout', { method: 'POST' });
}

export function changeAdminPassword(currentPassword: string, newPassword: string): Promise<{ ok: boolean }> {
  return requestJson('/api/admin/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export function updateSiteSection(
  section:
    | 'general'
    | 'home'
    | 'about'
    | 'services'
    | 'contact'
    | 'seo'
    | 'sliders'
    | 'social'
    | 'faq'
    | 'legal'
    | 'team'
    | 'announcement'
    | 'newArrivals'
    | 'navigation',
  payload: unknown,
): Promise<SiteData> {
  return requestJson<SiteData>(`/api/admin/content/${section}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function createCategory(payload: Partial<CategoryItem>): Promise<CategoryItem> {
  return requestJson<CategoryItem>('/api/admin/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateCategory(id: string, payload: Partial<CategoryItem>): Promise<CategoryItem> {
  return requestJson<CategoryItem>(`/api/admin/categories/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteCategory(id: string): Promise<{ ok: boolean }> {
  return requestJson(`/api/admin/categories/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function createProduct(payload: Partial<ProductItem>): Promise<ProductItem> {
  return requestJson<ProductItem>('/api/admin/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateProduct(id: string, payload: Partial<ProductItem>): Promise<ProductItem> {
  return requestJson<ProductItem>(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteProduct(id: string): Promise<{ ok: boolean }> {
  return requestJson(`/api/admin/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function createService(payload: Partial<ServiceItem>): Promise<ServiceItem> {
  return requestJson<ServiceItem>('/api/admin/services', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateService(id: string, payload: Partial<ServiceItem>): Promise<ServiceItem> {
  return requestJson<ServiceItem>(`/api/admin/services/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteService(id: string): Promise<{ ok: boolean }> {
  return requestJson(`/api/admin/services/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function fetchInquiries(): Promise<InquiryItem[]> {
  return requestJson<InquiryItem[]>('/api/admin/inquiries');
}

export function updateInquiryStatus(id: string, status: InquiryStatus): Promise<InquiryItem> {
  return requestJson<InquiryItem>(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function deleteInquiry(id: string): Promise<{ ok: boolean }> {
  return requestJson(`/api/admin/inquiries/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function fetchEmailStatus(): Promise<EmailConfigStatus> {
  return requestJson<EmailConfigStatus>('/api/admin/email/status');
}

export function sendTestAdminEmail(): Promise<{ ok: boolean; recipient: string }> {
  return requestJson<{ ok: boolean; recipient: string }>('/api/admin/email/test', {
    method: 'POST',
  });
}

export function resendInquiryEmail(
  id: string,
): Promise<{ ok: boolean; inquiry: InquiryItem; recipient: string }> {
  return requestJson(`/api/admin/inquiries/${encodeURIComponent(id)}/resend-email`, {
    method: 'POST',
  });
}

export function uploadAdminImage(dataUrl: string): Promise<{ url: string }> {
  return requestJson<{ url: string }>('/api/admin/upload', {
    method: 'POST',
    body: JSON.stringify({ dataUrl }),
  });
}

export async function uploadAdminVideo(file: File): Promise<{ url: string }> {
  const headers: Record<string, string> = {
    'Content-Type': file.type || 'application/octet-stream',
  };
  if (adminToken) {
    headers.Authorization = `Bearer ${adminToken}`;
  }
  const res = await fetch('/api/admin/upload-video', {
    method: 'POST',
    headers,
    body: file,
  });
  handleUnauthorizedIfNeeded('/api/admin/upload-video', res.status);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : `Video upload failed (${res.status})`);
  }
  return data as { url: string };
}
