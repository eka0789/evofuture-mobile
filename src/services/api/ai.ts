import { apiClient } from './client';

/**
 * AI message interface
 */
export interface AIMessage {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

/**
 * AI conversation interface
 */
export interface AIConversation {
  id: string;
  userId: string;
  title?: string;
  messages: AIMessage[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * AI recommendation interface
 */
export interface AIRecommendation {
  id: string;
  type: string;
  title: string;
  description: string;
  confidence: number;
  actionUrl?: string;
  metadata?: Record<string, unknown>;
}

/**
 * AI analysis request data
 */
export interface AIAnalysisRequest {
  data: unknown;
  analysisType?: string;
  options?: Record<string, unknown>;
}

/**
 * AI analysis response
 */
export interface AIAnalysisResponse {
  id: string;
  summary: string;
  insights: string[];
  recommendations: AIRecommendation[];
  metadata?: Record<string, unknown>;
}

/**
 * Chat message request
 */
export interface ChatMessageRequest {
  message: string;
  conversationId?: string;
  context?: Record<string, unknown>;
}

/**
 * AI API service
 * Handles AI chat, recommendations, and data analysis operations
 */
export const aiApi = {
  /**
   * Send a message to the AI chat
   * @param message - User message text
   * @param conversationId - Optional conversation ID to continue existing conversation
   * @param context - Optional context data for the AI
   * @returns AI response message
   */
  sendMessage: (
    message: string,
    conversationId?: string,
    context?: Record<string, unknown>
  ): Promise<AIMessage> =>
    apiClient.post<AIMessage>('/api/ai/chat', { message, conversationId, context }),

  /**
   * Get AI-powered recommendations
   * @returns List of AI recommendations
   */
  getRecommendations: (): Promise<AIRecommendation[]> =>
    apiClient.get<AIRecommendation[]>('/api/ai/recommendations'),

  /**
   * Analyze data using AI
   * @param data - Data to analyze
   * @param analysisType - Optional type of analysis to perform
   * @param options - Optional analysis options
   * @returns AI analysis results
   */
  analyzeData: (
    data: unknown,
    analysisType?: string,
    options?: Record<string, unknown>
  ): Promise<AIAnalysisResponse> =>
    apiClient.post<AIAnalysisResponse>('/api/ai/analyze', { data, analysisType, options }),

  /**
   * Get conversation history
   * @param conversationId - Conversation ID
   * @returns Conversation with all messages
   */
  getConversation: (conversationId: string): Promise<AIConversation> =>
    apiClient.get<AIConversation>(`/api/ai/conversations/${conversationId}`),

  /**
   * Get all conversations for the current user
   * @returns List of conversations
   */
  getConversations: (): Promise<AIConversation[]> =>
    apiClient.get<AIConversation[]>('/api/ai/conversations'),

  /**
   * Delete a conversation
   * @param conversationId - Conversation ID
   */
  deleteConversation: (conversationId: string): Promise<void> =>
    apiClient.delete<void>(`/api/ai/conversations/${conversationId}`),

  /**
   * Clear all conversations
   */
  clearConversations: (): Promise<void> => apiClient.delete<void>('/api/ai/conversations'),
};
