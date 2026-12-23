import type { components } from '@/lib/api/schema';

type Schemas = components['schemas'];

export type Shelf = Schemas['ShelfDto'];
export type ShelfStore = Schemas['ShelfStoreDto'];
export type ShelfItem = Schemas['ShelfItemDto'];
export type CountInput = Schemas['SaveCountDto'];
export type WasteInput = Schemas['RecordWasteDto'];
export type StockRequest = Schemas['StockRequestDto'];
export type AskInput = Schemas['AskForStockDto'];
export type ArrivalInput = Schemas['ReceiveTransferDto'];
export type PurchaseOrder = Schemas['PurchaseOrderDto'];
export type PurchaseInput = Schemas['RecordPurchaseDto'];
