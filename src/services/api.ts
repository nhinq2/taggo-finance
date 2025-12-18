import { apiClient } from '../config/api';
import { IUser, IChatbot, IPost, IContent, IKnowledge, ITodoList, ITodoTask, IApp } from '../types';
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

  async getAnalytics(timeRange: string = '30d') {
    const response = await apiClient.get(`/user/analytics?range=${timeRange}`);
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
    const response = await apiClient.get(`/app/${id}/proxy`);
    return response.data as IApp;
  },
};

// Knowledge API
export const knowledgeApi = {
  async create(payload: {
    name: string;
    uri: string;
    userId: string;
    botId: string;
    page?: string;
    documentText?: string;
    type?: string;
    train?: boolean;
    size?: string;
  }) {
    const response = await apiClient.post('/knowledge', payload);
    return response.data;
  },
  async list(filters: {
    botId?: string;
    projectId?: string;
  }): Promise<IKnowledge[]> {
    const { botId, projectId } = filters;
    const response = await apiClient.get(`/knowledge?botId=${botId}&projectId=${projectId}`);
    return response.data;
  },
  async getById(id: string) {
    const response = await apiClient.get(`/knowledge/${id}`);
    return response.data;
  },
  async update(id: string, payload: Partial<IKnowledge>) {
    const response = await apiClient.patch(`/knowledge/${id}`, payload);
    return response.data;
  },
  async delete(id: string) {
    const response = await apiClient.delete(`/knowledge/${id}`);
    return response.data;
  },
};
 

export const sendEmail = async (payload: { to: string, subject: string, message: string, from?: string }) => {
  const response = await apiClient.post('/email/gmail/send', payload);
  return response.data;
}

// Todos API
export const todosApi = {
  // Task Lists
  async getLists(params?: { owner?: string; botId?: string; privacy?: string; page?: number; limit?: number }): Promise<ITodoList[]> {
    const response = await apiClient.get('/todos/lists', { params });
    const raw = response.data as any;
    // Support both plain-array and { data: [] } API shapes
    return (Array.isArray(raw) ? raw : raw?.data ?? []) as ITodoList[];
  },

  async getListById(id: string): Promise<ITodoList> {
    const response = await apiClient.get(`/todos/lists/${id}`);
    const raw = response.data as any;
    return (raw?.data ?? raw) as ITodoList;
  },

  async createList(listData: { name: string; color?: string; privacy?: string; owner?: string; botId?: string; appId?: string; order?: number }): Promise<ITodoList> {
    const response = await apiClient.post('/todos/lists', listData);
    return response.data as ITodoList;
  },

  async updateList(id: string, updates: { name?: string; color?: string; collapsed?: boolean; privacy?: string; members?: Array<{ userId: string | number; name: string; email: string; avatar: string; color: string; role?: string; addedAt?: Date | string }>; order?: number }): Promise<ITodoList> {
    const response = await apiClient.patch(`/todos/lists/${id}`, updates);
    return response.data as ITodoList;
  },

  async deleteList(id: string): Promise<{ success: boolean } | any> {
    const response = await apiClient.delete(`/todos/lists/${id}`);
    return response.data;
  },

  // Task Todos
  async getTasks(params?: { botId?: string; listId?: string; completed?: boolean; createdBy?: string; assignee?: string; page?: number; limit?: number }): Promise<ITodoTask[]> {
    const response = await apiClient.get('/todos/tasks', { params });
    const raw = response.data as any;
    return (Array.isArray(raw) ? raw : raw?.data ?? []) as ITodoTask[];
  },

  async getTaskById(id: string): Promise<ITodoTask> {
    const response = await apiClient.get(`/todos/tasks/${id}`);
    const raw = response.data as any;
    return (raw?.data ?? raw) as ITodoTask;
  },

  async createTask(taskData: { name: string; listId: string; completed?: boolean; assignee?: { userId: string; name?: string }; dueDate?: string; startDate?: string; description?: string; tags?: Array<{ tagId: number; name: string; color: string }>; subtasks?: Array<{ text: string; completed?: boolean }>; order?: number; createdBy?: string; botId?: string; appId?: string; owner?: string }): Promise<ITodoTask> {
    const response = await apiClient.post('/todos/tasks', taskData);
    const raw = response.data as any;
    return (raw?.data ?? raw) as ITodoTask;
  },

  async updateTask(id: string, updates: { name?: string; completed?: boolean; assignee?: { userId: string; name?: string }; dueDate?: string; startDate?: string; description?: string; tags?: Array<{ tagId: number; name: string; color: string }>; subtasks?: Array<{ id?: string | number; text: string; completed?: boolean }>; order?: number; completedAt?: Date }): Promise<ITodoTask> {
    const response = await apiClient.patch(`/todos/tasks/${id}`, updates);
    const raw = response.data as any;
    return (raw?.data ?? raw) as ITodoTask;
  },

  async deleteTask(id: string): Promise<{ success: boolean } | any> {
    const response = await apiClient.delete(`/todos/tasks/${id}`);
    return response.data;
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