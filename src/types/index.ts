export interface IChatbot {
  _id: string;
  name: string;
  userId: string;
  appId: string;
  pageId: string;
  live: boolean;
  plan: string;
  type: string;
  expired: string;
  accessToken: string;
  accessTokenDrive: string;
  whatsappNumber: string;
  phoneNumberId: string;
  waBusinessId: string;
  whatsappId: string;
  whatsappToken: string;
  clAccessToken: string;
  ggAccessToken: string;
  ggRefreshToken: string;
  oaAccessToken: string;
  oaRefreshToken: string;
  hubAccessToken: string;
  hubRefreshToken: string;
  inAccessToken: string;
  inRefreshToken: string;
  inAuthorId: string;
  xAccessToken: string;
  xRefreshToken: string;
  xAccountId: string;
  sAccessToken: string;
  sRefreshToken: string;
  sChannelId: string;
  sBotId: string;
  caAccessToken: string;
  caUserId: string;
  wfSiteId: string;
  wfAccessToken: string;
  sfShopId: string;
  sfAccessToken: string;
  sfUserId: string;
  sfShopUrl: string;
  sfProductCount: number;
  usageMessage: number;
  usageWord: number;
  usageToken: number;
  oaId: string;
  oaExpiresIn: string;
  fineTuneJob: string;
  fineTuneFile: string;
  fineTuneModel: string;
  fineTuneStatus: string;
  spreadsheetId: string;
  websiteURL: string;
  pdfFile: string;
  isLead: boolean;
  isAgent: boolean;
  isTicket: boolean;
  apps: any[];
  zaloPhones: any[];
  webhookUrl: string;
  verifyToken: string;
  challenge: string;
  appName: string;
  clientId: string;
  secretKey: string;
  chatbotColor: string;
  welcomeMessage: string;
  chatbotIcon: string;
  textPlaceholder: string;
  chatWithAgent: string;
  customText: string;
  gmailSubject: string;
  gmailTo: string;
  gmailFrom: string;
  wxSiteId: string;
  wxInstanceId: string;
  wxAccessToken: string;
  tgmAccessToken: string;
  telegramToken: string;
  telegramId: string;
  basePrompt: string;
  websiteUrl: string;
  chatModel: string;
  onboarding: boolean;
  isFacebook: boolean;
  isInstagram: boolean;
  igAccessToken: string;
  igAccountId: string;
  igBusinessId: string;
  idUsername: string;
  channel: any[];
  links: any[];
  prompts: any[];
  questions: any[];
  files: any[];
  store: any[];
  menu: any[];
  users: any[];
  flows: any[];
  notifications: any[];
  language?: string;
  currency?: string;
  timeZone?: string;
  apiKey?: string;
  createdAt: Date;
  updatedAt: Date;
  chatPosition: string;
  isPopup: boolean;
  isEcommerce: boolean;
  popup: string;
  temperature: number;
  topK: number;
  contentConfig?: ContentConfig;
}

export interface PlatformStatus {
  platform: string;
  platformPostId?: string;
  status: 'pending' | 'posted' | 'failed';
}

export interface IPost {
  _id: string;
  userId?: string;
  botId?: string;
  name: string;
  type?: string[];
  content: {
    text: string;
    images?: string[];
    video?: string;
  };
  status: 'draft' | 'scheduled' | 'published';
  createdAt: Date;
  updatedAt?: Date;
  scheduledAt?: Date;
  platforms: PlatformStatus[];
}

export interface IUser {
  _id: string;
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  provider: string;
  role: string;
  uuid: string;
  appId: string;
  photoURL: string;
  credit: number;
  referral: string;
  referralCode: string;
  utm_source: string;
  lasttimeLogin: Date;
  notificationId: string;
  identifyId: string;
  isTrial: boolean;
  createdAt: Date;
  updatedAt: Date;
  blocked: boolean;
  emailVerified: boolean;
  verificationToken: string;
  resetPasswordToken: string;
  resetPasswordExpires: Date;
  timeZone: string;
  startWeek: string;
}

export interface IApp {
  _id: string;
  name: string;
  logoUrl: string;
  appUrl: string;
  primaryColor: string;
  secondaryColor: string;
  locale: string;
  timezone: string;
  usageChat: number;
  usageContent: number;
  usageMessage: number;
  usageWord: number;
  expired: string;
  active: boolean;
  live: boolean;
  whiteLabel: boolean;
  plan: string;
  userId: string;
  users: IUser[];
  features: string[];
  conversationVolume: string;
  manageTeam: string;
  priorities: string[];
  supportChannels: string[];
}

export type FilterType = 'All' | 'For You' | 'Products' | 'Trending' | 'Media' | 'Viral';

export interface Post {
  id: string;
  author: string;
  username: string;
  verified: boolean;
  timestamp: string;
  content: string;
  category: string;
  avatar: string;
  contentId?: string;
}

export interface ChatMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp?: string | Date;
}

export interface ContentCategoryConfig {
  label?: string;
  count: number;
}

export interface ContentConfig {
  webApiUrl?: string;
  webApiToken?: string;
  dailyLimit?: number;
  isPremium?: boolean;
  expired?: string;
  plan?: string;
  categories?: Record<string, ContentCategoryConfig>;
}

export interface IContent {
  _id?: string;
  name: string;
  message: string;
  workspaceId?: string | null;
  userId: string;
  botId?: string;
  parentId?: string;
  templateId?: string;
  messages?: ChatMessage[];
  typeContent?: string;
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface ComposeDraftState {
  contentId?: string;
  userId: string;
  botId?: string;
  text: string;
  images: string[];
  typeContent?: string;
  updatedAt?: string;
  workspaceId?: string | null;
}

export interface IKnowledge {
  _id: string;
  name: string;
  page: string;
  documentText: string;
  uri: string;
  userId: string;
  botId: string;
  projectId?: string;
  linkId: string;
  size: string;
  type: string;
  trash: boolean;
  train: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// =====================================
// Todos / Task Lists & Tasks
// (aligned with core/src/models/Todos.ts)
// =====================================

export interface ITodoMember {
  userId: string;
  name: string;
  email: string;
  avatar: string;
  color: string;
  role: string;
  addedAt: string | Date;
}

export interface ITodoSubtask {
  id?: string | number;
  text: string;
  completed: boolean;
  createdAt?: string | Date;
}

export interface ITodoAssignee {
  userId: string;
  name?: string;
  email?: string;
  avatar?: string;
  color?: string;
}

export interface ITodoTask {
  _id: string;
  id?: string;
  name: string;
  completed: boolean;
  listId: string | any;
  assignee?: ITodoAssignee | string | null;
  dueDate?: string;
  startDate?: string;
  description?: string;
  priority?: string;
  // Backend stores rich tag objects, frontend often uses numeric ids – keep flexible
  tags: any[];
  subtasks: ITodoSubtask[];
  order: number;
  botId?: string;
  createdBy: string;
  owner?: string;
  createdAt: string | Date;
  updatedAt: string | Date;
  completedAt?: string | Date;
}

export interface ITodoList {
  _id: string;
  id?: string;
  name: string;
  color: string;
  collapsed?: boolean;
  privacy: 'private' | 'shared';
  owner: string;
  botId: string;
  members: ITodoMember[];
  order: number;
  createdAt: string | Date;
  updatedAt: string | Date;
  // Additional fields used only on frontend
  sharedWith?: Array<string | number>;
  tasks?: ITodoTask[];
}
