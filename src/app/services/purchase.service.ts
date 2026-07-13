import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, tap } from 'rxjs/operators';
import {
  PurchaseRequest,
  PurchaseResponse,
  PurchaseType,
} from '../models/purchase-type';
import { PurchaseSummary } from '../models/summary';
import { PurchaseValidationService } from './purchase-validation.service';

/**
 * Shared purchase API for Supplier Profile and Audit Credit.
 * Both flows reuse this single endpoint via PurchaseType.
 */
@Injectable({ providedIn: 'root' })
export class PurchaseService {
  private readonly summarySubject = new BehaviorSubject<PurchaseSummary>({
    auditCreditsAvailable: 12,
    auditCreditRemainingLimit: 48,
    supplierProfilesPurchased: 2,
    supplierProfileRemainingLimit: 50,
    shortlistedCount: 3,
  });

  readonly summary$ = this.summarySubject.asObservable();

  constructor(private readonly validation: PurchaseValidationService) {}

  getSummarySnapshot(): PurchaseSummary {
    return this.summarySubject.value;
  }

  /**
   * Fetches summary/counts only — call after a successful purchase
   * instead of reloading the full supplier list.
   */
  refreshSummary(): Observable<PurchaseSummary> {
    return of({ ...this.summarySubject.value }).pipe(
      delay(250),
      tap((summary) => this.summarySubject.next(summary))
    );
  }

  /** Updates shortlisted count from a search response without a full reload. */
  patchShortlistedCount(count: number): void {
    const current = this.summarySubject.value;
    if (current.shortlistedCount !== count) {
      this.summarySubject.next({ ...current, shortlistedCount: count });
    }
  }

  remainingLimitFor(purchaseType: PurchaseType): number {
    const summary = this.summarySubject.value;
    return purchaseType === PurchaseType.AuditCredit
      ? summary.auditCreditRemainingLimit
      : summary.supplierProfileRemainingLimit;
  }

  /**
   * Shared purchase endpoint. Supplier Profile and Audit Credit both
   * call this with a PurchaseType discriminator.
   */
  submitPurchase(request: PurchaseRequest): Observable<PurchaseResponse> {
    const remaining = this.remainingLimitFor(request.purchaseType);
    const validation = this.validation.validateQuantity(
      request.quantity,
      remaining,
      request.purchaseType
    );

    if (!validation.valid) {
      return new Observable<PurchaseResponse>((subscriber) => {
        subscriber.error({
          status: 400,
          message: validation.error ?? 'Invalid purchase request.',
        });
      });
    }

    return new Observable<PurchaseResponse>((subscriber) => {
      const handle = setTimeout(() => {
        const latestRemaining = this.remainingLimitFor(request.purchaseType);

        if (request.quantity > latestRemaining) {
          subscriber.error({
            status: 409,
            message:
              'The remaining purchase limit changed due to another purchase. Refresh and try again.',
            remainingLimit: latestRemaining,
          });
          return;
        }

        this.applyPurchase(request);
        const summary = this.summarySubject.value;
        const newRemaining =
          request.purchaseType === PurchaseType.AuditCredit
            ? summary.auditCreditRemainingLimit
            : summary.supplierProfileRemainingLimit;

        const message =
          request.purchaseType === PurchaseType.AuditCredit
            ? 'Audit credits added successfully.'
            : 'Supplier profiles purchased successfully.';

        subscriber.next({
          success: true,
          message,
          remainingLimit: newRemaining,
          purchasedQuantity: request.quantity,
        });
        subscriber.complete();
      }, 450);

      return () => clearTimeout(handle);
    });
  }

  private applyPurchase(request: PurchaseRequest): void {
    const current = this.summarySubject.value;
    const quantity = request.quantity;

    if (request.purchaseType === PurchaseType.AuditCredit) {
      this.summarySubject.next({
        ...current,
        auditCreditsAvailable: current.auditCreditsAvailable + quantity,
        auditCreditRemainingLimit: Math.max(
          0,
          current.auditCreditRemainingLimit - quantity
        ),
      });
    } else {
      this.summarySubject.next({
        ...current,
        supplierProfilesPurchased:
          current.supplierProfilesPurchased + quantity,
        supplierProfileRemainingLimit: Math.max(
          0,
          current.supplierProfileRemainingLimit - quantity
        ),
      });
    }
  }
}
