/** Distinguishes purchase flows that share the same purchase API. */
export enum PurchaseType {
  SupplierProfile = 'SupplierProfile',
  AuditCredit = 'AuditCredit',
}

export interface PurchaseRequest {
  purchaseType: PurchaseType;
  quantity: number;
  /** Required when purchasing supplier profiles. */
  supplierIds?: string[];
}

export interface PurchaseResponse {
  success: boolean;
  message: string;
  remainingLimit: number;
  purchasedQuantity: number;
}

export interface PurchaseValidationResult {
  valid: boolean;
  error?: string;
}
