import { apiClient } from './client';

/**
 * Chart data interface
 */
export interface ChartData {
  type: 'line' | 'bar' | 'pie';
  title: string;
  data: unknown[];
  labels?: string[];
}

/**
 * Analytics data interface
 */
export interface AnalyticsData {
  period: {
    start: Date;
    end: Date;
  };
  metrics: {
    [key: string]: number | string;
  };
  charts: ChartData[];
}

/**
 * Export format type
 */
export type ExportFormat = 'csv' | 'json' | 'pdf';

/**
 * Export response interface
 */
export interface ExportResponse {
  url: string;
  expiresAt: Date;
}

/**
 * Analytics API service
 * Handles analytics dashboard data, advanced analytics, and data export
 */
export const analyticsApi = {
  /**
   * Get dashboard analytics data
   * @returns Analytics data for the dashboard
   */
  getDashboard: (): Promise<AnalyticsData> => apiClient.get<AnalyticsData>('/api/analytics'),

  /**
   * Get advanced analytics for a specific date range
   * @param startDate - Start date for analytics period
   * @param endDate - End date for analytics period
   * @returns Advanced analytics data
   */
  getAdvanced: (startDate: Date, endDate: Date): Promise<AnalyticsData> =>
    apiClient.get<AnalyticsData>(
      `/api/analytics/advanced?start=${startDate.toISOString()}&end=${endDate.toISOString()}`
    ),

  /**
   * Export analytics data in specified format
   * @param format - Export format (csv, json, or pdf)
   * @param startDate - Optional start date for export period
   * @param endDate - Optional end date for export period
   * @returns Export file URL and expiration
   */
  exportData: (format: ExportFormat, startDate?: Date, endDate?: Date): Promise<ExportResponse> => {
    let url = `/api/export?format=${format}`;
    if (startDate) {
      url += `&start=${startDate.toISOString()}`;
    }
    if (endDate) {
      url += `&end=${endDate.toISOString()}`;
    }
    return apiClient.get<ExportResponse>(url);
  },

  /**
   * Get analytics for a specific metric
   * @param metricName - Name of the metric to retrieve
   * @param startDate - Start date for metric period
   * @param endDate - End date for metric period
   * @returns Metric data
   */
  getMetric: (metricName: string, startDate: Date, endDate: Date): Promise<ChartData> =>
    apiClient.get<ChartData>(
      `/api/analytics/metric/${metricName}?start=${startDate.toISOString()}&end=${endDate.toISOString()}`
    ),
};
