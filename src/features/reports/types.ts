import type { components } from '@/lib/api/schema';

type Schemas = components['schemas'];

export type SalesSummary = Schemas['SalesSummaryDto'];
export type SalesDay = Schemas['SalesDayDto'];
export type HourlySales = Schemas['HourlySalesDto'];
export type StaffSales = Schemas['StaffSalesDto'];
export type ProfitLoss = Schemas['ProfitLossDto'];
export type DishMargin = Schemas['DishMarginDto'];
