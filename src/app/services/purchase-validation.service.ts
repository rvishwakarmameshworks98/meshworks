import { Injectable } from '@angular/core';
import {
  PurchaseType,
  PurchaseValidationResult,
} from '../models/purchase-type';

/**
 * Single place for purchase quantity validation used by both
 * Supplier Profile and Audit Credit flows.
 */
@Injectable({ providedIn: 'root' })
export class PurchaseValidationService {
  /**
   * Validates a purchase quantity against remaining allowed limit.
   * Only positive whole numbers up to the remaining limit are accepted.
   */
  validateQuantity(
    rawValue: string | number | null | undefined,
    remainingLimit: number,
    purchaseType: PurchaseType
  ): PurchaseValidationResult {
    if (rawValue === null || rawValue === undefined || rawValue === '') {
      return { valid: false, error: 'Enter a quantity to continue.' };
    }

    const asString = String(rawValue).trim();

    if (!/^\d+$/.test(asString)) {
      return {
        valid: false,
        error: 'Enter a positive whole number only (no decimals).',
      };
    }

    const quantity = Number(asString);

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return {
        valid: false,
        error: 'Quantity must be a positive whole number.',
      };
    }

    if (quantity > remainingLimit) {
      const label =
        purchaseType === PurchaseType.AuditCredit
          ? 'audit credits'
          : 'supplier profiles';
      return {
        valid: false,
        error: `You can purchase up to ${remainingLimit} more ${label}.`,
      };
    }

    return { valid: true };
  }

  /** Parses a validated quantity string into a number. */
  parseQuantity(rawValue: string | number): number {
    return Number(String(rawValue).trim());
  }
}
