import { apiClient } from '../config/api';
import { IUser, IChatbot, IApp } from '../types';
import { IInvoice, IReceipt, IExpense, IInvoiceItem } from '../types/finance';
import { encryption } from '../utils/encryption';

// Auth API
export const authApi = {
  async login(credentials: { email: string; password: string }) {
    const response = await apiClient.post('/auth/login', credentials);
    return response.data;
  },

  async register(userData: { name: string; email: string; password: string }) {
    const response = await apiClient.post('/auth/register', {
      ...userData,
      blocked: false,
      inApp: true,
    });
    return response.data;
  },

  async logout() {
    const response = await apiClient.post('/auth/logout');
    return response.data;
  },

  async refreshToken() {
    const response = await apiClient.post('/auth/refresh');
    return response.data;
  },

  async getUserByToken(token: string) {
    const response = await apiClient.get(`/auth/token/${token}`);
    //Decrypt data
    const data = await encryption.decrypt(response.data);
    return data;
  },

  async getProfile(id: string) {
    const response = await apiClient.get(`/user/${id}`);
    return response.data;
  },

  async updateProfile(updates: Partial<IUser>) {
    const response = await apiClient.patch('/user/profile', updates);
    return response.data;
  },
};

// User API
export const userApi = {
  async getProfile() {
    const response = await apiClient.get('/user/profile');
    return response.data;
  },

  async updateProfile(updates: Partial<IUser>) {
    const response = await apiClient.patch('/user/profile', updates);
    return response.data;
  },

  async getAll() {
    const response = await apiClient.get('/user');
    return response.data;
  },
};

// Chatbot API
export const chatbotApi = {
  async getAll(appId: string) {
    const response = await apiClient.get(`/chatbot?appId=${appId}`);
    //Decrypt data
    const data = await encryption.decrypt(response.data);
    return data;
  },

  async getById(id: string) {
    const response = await apiClient.get(`/chatbot/${id}`);
    //Decrypt data
    const data = await encryption.decrypt(response.data);
    return data;
  },

  async create(chatbotData: Partial<IChatbot>) {
    const response = await apiClient.post('/chatbot', chatbotData);
    return response.data;
  },

  async update(id: string, updates: Partial<IChatbot>) {
    const response = await apiClient.patch(`/chatbot/${id}`, updates);
    return response.data;
  },

  async delete(id: string) {
    const response = await apiClient.delete(`/chatbot/${id}`);
    return response.data;
  },

  async enhanceContent(id: string, content: string, action: string) {
    const response = await apiClient.post(`/chatbot/${id}/enhance`, {
      content,
      action,
    });
    return response.data;
  },
};
 
// App API
export const appApi = {
  async getById(id: string): Promise<IApp> {
    const response = await apiClient.get(`/app/${id}`);
    //Decrypt data
    const data = await encryption.decrypt(response.data);
    return data as IApp;
  },
};

export const sendEmail = async (payload: { to: string, subject: string, message: string, from?: string }) => {
  const response = await apiClient.post('/email/gmail/send', payload);
  return response.data;
}

// Todos API
export const todosApi = {
  async getLists(params?: { owner?: string; appId?: string; privacy?: string; page?: number; limit?: number }): Promise<any[]> {
    const response = await apiClient.get('/todos/lists', { params });
    const raw = response.data as any;
    // Handle both { data: [] } and direct array responses
    return (Array.isArray(raw) ? raw : raw?.data ?? []);
  },
};

// Image Upload API
export const uploadImage = async (file: File, botId: string) => {
  if (file) {
    const allowedTypes = ["image/jpeg", "image/png", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      throw new Error('Invalid file type. Only JPEG, PNG, and GIF images are allowed.');
    }
    try {
      const SERVER_URL = "https://server.taggo.vn";
      const mediaName = `${botId}-${file.name}`;
      const formData = new FormData();

      formData.append("id", mediaName)
      formData.append("file", file)
      formData.append("folder", "/bots/uploads")

      const res = await fetch(`${SERVER_URL}/upload/file`, { method: "POST", body: formData })

      if (res.ok) {
        return `https://server.taggo.vn/files_blog/bots/uploads/${mediaName}`
      }

      /*S3    
      const formData = new FormData();
      formData.append("file", file);
    
        const response = await apiClient.post(`/s3/upload/${botId}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        return response.data.url;*/
    } catch (err) {
      console.error('Image upload failed:', err);
      throw err;
    }
  }
};

// Finance API
export const financeApi = {
  // Invoice API
  async getInvoices(params?: { appId?: string; projectId?: string; status?: string; page?: number; limit?: number }): Promise<IInvoice[]> {
    const response = await apiClient.get('/finance/invoices', { params });
    const raw = response.data as any;
    return (Array.isArray(raw) ? raw : raw?.data ?? []) as IInvoice[];
  },

  async getInvoiceById(id: string): Promise<IInvoice> {
    const response = await apiClient.get(`/finance/invoices/${id}`);
    const raw = response.data as any;
    return (raw?.data ?? raw) as IInvoice;
  },

  async createInvoice(invoiceData: {
    appId: string;
    customerName: string;
    customerEmail?: string;
    customerPhone?: string;
    customerAddress?: string;
    contactId?: string;
    items: IInvoiceItem[];
    subtotal: number;
    taxRate?: number;
    taxAmount?: number;
    discount?: number;
    amount: number;
    date: string | Date;
    dueDate: string | Date;
    projectId?: string;
    notes?: string;
    terms?: string;
  }): Promise<IInvoice> {
    const response = await apiClient.post('/finance/invoices', invoiceData);
    return response.data as IInvoice;
  },

  async updateInvoice(id: string, updates: Partial<IInvoice>): Promise<IInvoice> {
    const response = await apiClient.patch(`/finance/invoices/${id}`, updates);
    return response.data as IInvoice;
  },

  async deleteInvoice(id: string): Promise<{ success: boolean } | any> {
    const response = await apiClient.delete(`/finance/invoices/${id}`);
    return response.data;
  },

  // Receipt API
  async getReceipts(params?: { appId?: string; invoiceId?: string; page?: number; limit?: number }): Promise<IReceipt[]> {
    const response = await apiClient.get('/finance/receipts', { params });
    const raw = response.data as any;
    return (Array.isArray(raw) ? raw : raw?.data ?? []) as IReceipt[];
  },

  async getReceiptById(id: string): Promise<IReceipt> {
    const response = await apiClient.get(`/finance/receipts/${id}`);
    const raw = response.data as any;
    return (raw?.data ?? raw) as IReceipt;
  },

  async createReceipt(receiptData: {
    appId: string;
    invoiceId: string;
    amount: number;
    paymentMethod: 'cash' | 'bank_transfer' | 'credit_card' | 'check' | 'other';
    referenceNumber?: string;
    date: string | Date;
    description?: string;
    notes?: string;
  }): Promise<IReceipt> {
    const response = await apiClient.post('/finance/receipts', receiptData);
    return response.data as IReceipt;
  },

  async updateReceipt(id: string, updates: Partial<IReceipt>): Promise<IReceipt> {
    const response = await apiClient.patch(`/finance/receipts/${id}`, updates);
    return response.data as IReceipt;
  },

  async deleteReceipt(id: string): Promise<{ success: boolean } | any> {
    const response = await apiClient.delete(`/finance/receipts/${id}`);
    return response.data;
  },

  // Expense API
  async getExpenses(params?: { appId?: string; projectId?: string; status?: string; category?: string; page?: number; limit?: number }): Promise<IExpense[]> {
    const response = await apiClient.get('/finance/expenses', { params });
    const raw = response.data as any;
    return (Array.isArray(raw) ? raw : raw?.data ?? []) as IExpense[];
  },

  async getExpenseById(id: string): Promise<IExpense> {
    const response = await apiClient.get(`/finance/expenses/${id}`);
    const raw = response.data as any;
    return (raw?.data ?? raw) as IExpense;
  },

  async createExpense(expenseData: {
    appId: string;
    vendor: string;
    vendorEmail?: string;
    vendorPhone?: string;
    category: string;
    amount: number;
    status: 'pending' | 'paid';
    paymentMethod?: 'cash' | 'bank_transfer' | 'credit_card' | 'check' | 'other';
    date: string | Date;
    dueDate?: string | Date;
    paidDate?: string | Date;
    projectId?: string;
    description?: string;
    notes?: string;
  }): Promise<IExpense> {
    const response = await apiClient.post('/finance/expenses', expenseData);
    return response.data as IExpense;
  },

  async updateExpense(id: string, updates: Partial<IExpense>): Promise<IExpense> {
    const response = await apiClient.patch(`/finance/expenses/${id}`, updates);
    return response.data as IExpense;
  },

  async deleteExpense(id: string): Promise<{ success: boolean } | any> {
    const response = await apiClient.delete(`/finance/expenses/${id}`);
    return response.data;
  },

  // Finance Statistics
  async getStatistics(params?: { appId?: string; startDate?: string; endDate?: string }): Promise<{
    totalRevenue: number;
    paidRevenue: number;
    remainingRevenue: number;
    totalExpenses: number;
    paidExpenses: number;
    pendingExpenses: number;
    profit: number;
    totalDebt: number;
  }> {
    const response = await apiClient.get('/finance/statistics', { params });
    return response.data;
  },
};