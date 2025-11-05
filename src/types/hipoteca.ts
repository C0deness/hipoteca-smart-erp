// Tipos para el sistema de Hipoteca Smart ERP

export interface User {
  id: string
  name?: string
  email: string
  password: string
  role: 'ADMIN' | 'USER'
  avatar?: string
  createdAt: Date
  updatedAt: Date
}

export interface Client {
  id: string
  clientId: string        // ID personalizado (CLI-001, CLI-002...)
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  city: string
  postalCode: string
  country: string
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING'
  notes?: string
  createdAt: Date
  updatedAt: Date
}

export interface Mortgage {
  id: string
  clientId: string
  amount: number
  interestRate: number
  termMonths: number
  monthlyPayment: number
  status: 'UNDER_REVIEW' | 'APPROVED' | 'SIGNED' | 'CLOSED' | 'PENDING' | 'DENIED'
  startDate?: Date
  endDate?: Date
  notes?: string
  createdAt: Date
  updatedAt: Date
  client: Client
  userId: string
  user: User
}

export interface Document {
  id: string
  name: string
  type: 'INCOME_VERIFICATION' | 'BANK_STATEMENTS' | 'TAX_RETURNS' | 'OTHER'
  filePath: string
  fileSize: number
  mimeType: string
  isRequired: boolean
  isUploaded: boolean
  uploadedAt?: Date
  clientId?: string
  userId: string
  createdAt: Date
  updatedAt: Date
  client?: Client
  user: User
}

export interface Message {
  id: string
  senderId: string
  receiverId: string
  content: string
  isRead: boolean
  createdAt: Date
  sender: User
  receiver: User
}

// Tipos para el Dashboard
export interface DashboardStats {
  totalClients: number
  totalMortgages: number
  totalLoanAmount: number
  monthlyTrends: Array<{month: string, amount: number}>
  statusBreakdown: Array<{status: string, count: number}>
  recentActivities: Array<{
    id: string
    type: 'CLIENT_CREATED' | 'MORTGAGE_APPROVED' | 'DOCUMENT_UPLOADED' | 'MESSAGE_SENT'
    description: string
    timestamp: Date
    userId: string
    user: User
  }>
}

// Tipos para formularios
export interface ClientFormData {
  firstName: string
  lastName: string
  email: string
  phone: string
  address: string
  city: string
  postalCode: string
  country: string
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING'
  notes?: string
}

export interface MortgageFormData {
  clientId: string
  amount: number
  interestRate: number
  termMonths: number
  notes?: string
}

// Tipos para simuladores
export interface MortgageCalculation {
  principal: number
  interestRate: number
  termMonths: number
  monthlyPayment: number
  totalInterest: number
  totalAmount: number
  amortizationSchedule: Array<{
    month: number
    payment: number
    principal: number
    interest: number
    balance: number
  }>
}

// Tipos para reportes
export interface ReportData {
  period: {
    start: Date
    end: Date
  }
  clients: {
    total: number
    new: number
    active: number
    inactive: number
  }
  mortgages: {
    total: number
    pending: number
    approved: number
    denied: number
    closed: number
    totalAmount: number
  }
  revenue: {
    total: number
    monthly: Array<{month: string, amount: number}>
  }
}

// Tipos para filtros y búsqueda
export interface ClientFilters {
  status?: 'ACTIVE' | 'INACTIVE' | 'PENDING'
  search?: string
  dateFrom?: Date
  dateTo?: Date
}

export interface MortgageFilters {
  status?: 'UNDER_REVIEW' | 'APPROVED' | 'SIGNED' | 'CLOSED' | 'PENDING' | 'DENIED'
  clientId?: string
  amountMin?: number
  amountMax?: number
  dateFrom?: Date
  dateTo?: Date
}

// Tipos para notificaciones
export interface Notification {
  id: string
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR'
  title: string
  message: string
  isRead: boolean
  createdAt: Date
  userId: string
}

// Tipos para el chat
export interface ChatConversation {
  id: string
  participants: User[]
  lastMessage?: Message
  unreadCount: number
  updatedAt: Date
}

// Tipos para la configuración del sistema
export interface SystemConfig {
  companyName: string
  companyLogo?: string
  defaultCurrency: string
  maxFileSize: number
  allowedFileTypes: string[]
  notificationSettings: {
    email: boolean
    push: boolean
    sms: boolean
  }
}
