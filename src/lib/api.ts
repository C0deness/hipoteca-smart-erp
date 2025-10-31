export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

const DEFAULT_FUNCTIONS_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  'http://localhost:5001/hipoteca-smart-id/europe-west1/api';

export interface RequestOptions<TBody> {
  method?: HttpMethod;
  body?: TBody;
  accessToken?: string;
  headers?: Record<string, string>;
}

export async function apiFetch<TResponse = unknown, TBody = unknown>(
  path: string,
  options: RequestOptions<TBody> = {}
): Promise<TResponse> {
  const { method = 'GET', body, accessToken, headers } = options;
  const url = `${DEFAULT_FUNCTIONS_BASE}${path}`;
  const init: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(headers || {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  };
  const res = await fetch(url, init);
  if (!res.ok) {
    const text = await res.text();
    let errorMessage = `API ${method} ${path} -> ${res.status}`;
    let errorCode: string | undefined;
    try {
      const errorJson = JSON.parse(text);
      errorMessage = errorJson.error?.message || errorJson.message || errorMessage;
      errorCode = errorJson.error?.code;
    } catch {
      errorMessage = `${errorMessage}: ${text}`;
    }
    const error = new Error(errorMessage);
    (error as any).status = res.status;
    (error as any).code = errorCode;
    throw error;
  }
  const contentType = res.headers.get('content-type') || '';
  return (contentType.includes('application/json')
    ? await res.json()
    : (await res.text())) as TResponse;
}

export const api = {
  health: () => apiFetch<{ ok: boolean; service: string; ts: number }>(`/health`),
  me: (token: string) => apiFetch(`/auth/me`, { accessToken: token }),
  clients: {
    list: (token: string) => apiFetch<{ items: any[] }>(`/clients`, { accessToken: token }),
    create: (token: string, data: any) => apiFetch(`/clients`, { method: 'POST', accessToken: token, body: data }),
    get: (token: string, id: string) => apiFetch(`/clients/${id}`, { accessToken: token }),
    update: (token: string, id: string, data: any) => apiFetch(`/clients/${id}`, { method: 'PUT', accessToken: token, body: data }),
    remove: (token: string, id: string) => apiFetch(`/clients/${id}`, { method: 'DELETE', accessToken: token }),
  },
  mortgages: {
    list: (token: string) => apiFetch<{ items: any[] }>(`/mortgages`, { accessToken: token }),
    create: (token: string, data: any) => apiFetch(`/mortgages`, { method: 'POST', accessToken: token, body: data }),
    get: (token: string, id: string) => apiFetch(`/mortgages/${id}`, { accessToken: token }),
    update: (token: string, id: string, data: any) => apiFetch(`/mortgages/${id}`, { method: 'PUT', accessToken: token, body: data }),
    remove: (token: string, id: string) => apiFetch(`/mortgages/${id}`, { method: 'DELETE', accessToken: token }),
  },
  tasks: {
    list: (token: string) => apiFetch<{ items: any[] }>(`/tasks`, { accessToken: token }),
    create: (token: string, data: any) => apiFetch(`/tasks`, { method: 'POST', accessToken: token, body: data }),
    get: (token: string, id: string) => apiFetch(`/tasks/${id}`, { accessToken: token }),
    update: (token: string, id: string, data: any) => apiFetch(`/tasks/${id}`, { method: 'PUT', accessToken: token, body: data }),
    remove: (token: string, id: string) => apiFetch(`/tasks/${id}`, { method: 'DELETE', accessToken: token }),
  },
  payments: {
    list: (token: string) => apiFetch<{ items: any[] }>(`/payments`, { accessToken: token }),
    create: (token: string, data: any) => apiFetch(`/payments`, { method: 'POST', accessToken: token, body: data }),
    get: (token: string, id: string) => apiFetch(`/payments/${id}`, { accessToken: token }),
    update: (token: string, id: string, data: any) => apiFetch(`/payments/${id}`, { method: 'PUT', accessToken: token, body: data }),
    remove: (token: string, id: string) => apiFetch(`/payments/${id}`, { method: 'DELETE', accessToken: token }),
  },
  documents: {
    list: (token: string) => apiFetch<{ items: any[] }>(`/documents`, { accessToken: token }),
    create: (token: string, data: any) => apiFetch(`/documents`, { method: 'POST', accessToken: token, body: data }),
    get: (token: string, id: string) => apiFetch(`/documents/${id}`, { accessToken: token }),
    update: (token: string, id: string, data: any) => apiFetch(`/documents/${id}`, { method: 'PUT', accessToken: token, body: data }),
    remove: (token: string, id: string) => apiFetch(`/documents/${id}`, { method: 'DELETE', accessToken: token }),
  },
  notifications: {
    list: (token: string) => apiFetch<{ items: any[] }>(`/notifications`, { accessToken: token }),
    create: (token: string, data: any) => apiFetch(`/notifications`, { method: 'POST', accessToken: token, body: data }),
    markRead: (token: string, id: string) => apiFetch(`/notifications/${id}/read`, { method: 'PUT', accessToken: token }),
  },
  analytics: {
    stats: (token: string) => apiFetch(`/analytics/stats`, { accessToken: token }),
  },
  settings: {
    getAll: (token: string) => apiFetch(`/settings`, { accessToken: token }),
    get: (token: string, section: string) => apiFetch(`/settings/${section}`, { accessToken: token }),
    update: (token: string, section: string, data: any) => apiFetch(`/settings/${section}`, { method: 'PUT', accessToken: token, body: data }),
  },
  leads: {
    list: (token: string) => apiFetch<{ items: any[] }>(`/leads`, { accessToken: token }),
    create: (token: string, data: any) => apiFetch(`/leads`, { method: 'POST', accessToken: token, body: data }),
    update: (token: string, id: string, data: any) => apiFetch(`/leads/${id}`, { method: 'PUT', accessToken: token, body: data }),
    remove: (token: string, id: string) => apiFetch(`/leads/${id}`, { method: 'DELETE', accessToken: token }),
  },
  export: {
    data: async (token: string, entity: string, format: 'json' | 'csv' | 'excel' | 'xlsx', ids?: string[]) => {
      const url = `${DEFAULT_FUNCTIONS_BASE}/export/${entity}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ format, ids }),
      });
      if (!res.ok) throw new Error(`Export failed: ${res.statusText}`);
      if (format === 'json') {
        return await res.json();
      } else {
        const blob = await res.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = downloadUrl;
        a.download = res.headers.get('Content-Disposition')?.split('filename=')[1]?.replace(/"/g, '') || `${entity}-export.${format === 'excel' || format === 'xlsx' ? 'xlsx' : 'csv'}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(downloadUrl);
      }
    },
  },
  import: {
    data: (token: string, entity: string, data: any, format: 'json' | 'csv' = 'json') => apiFetch(`/import/${entity}`, { method: 'POST', accessToken: token, body: { data, format } }),
  },
  reports: {
    get: (token: string, params?: { startDate?: number; endDate?: number; type?: string }) => {
      const query = params ? `?${new URLSearchParams(Object.entries(params).filter(([_, v]) => v !== undefined).map(([k, v]) => [k, String(v)]))}` : '';
      return apiFetch<{ items: any[] }>(`/reports${query}`, { accessToken: token });
    },
    pdf: async (token: string, type: string, data?: any) => {
      const url = `${DEFAULT_FUNCTIONS_BASE}/reports/pdf`;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ type, data }),
      });
      if (!res.ok) throw new Error(`PDF generation failed: ${res.statusText}`);
      const blob = await res.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `reporte-${type}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(downloadUrl);
    },
  },
};


