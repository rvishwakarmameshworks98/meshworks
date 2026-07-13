import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PurchaseType } from '../../models/purchase-type';
import { PurchaseValidationService } from '../../services/purchase-validation.service';
import { PurchaseService } from '../../services/purchase.service';
import { ToastService } from '../../services/toast.service';

/**
 * Shared purchase dialog used for both Supplier Profile and Audit Credit.
 * Same confirmation UX for consistency across flows.
 */
@Component({
  selector: 'app-purchase-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './purchase-dialog.component.html',
  styleUrl: './purchase-dialog.component.css',
})
export class PurchaseDialogComponent {
  @Input({ required: true }) purchaseType!: PurchaseType;
  @Input() remainingLimit = 0;
  @Input() supplierName?: string;
  @Output() closed = new EventEmitter<void>();
  @Output() purchased = new EventEmitter<PurchaseType>();

  readonly PurchaseType = PurchaseType;

  quantityInput = '';
  confirmationOpen = false;
  saving = false;
  validationError = '';

  constructor(
    private readonly validation: PurchaseValidationService,
    private readonly purchaseService: PurchaseService,
    private readonly toast: ToastService
  ) {}

  get title(): string {
    return this.purchaseType === PurchaseType.AuditCredit
      ? 'Add Audit Credit'
      : 'Purchase Supplier Profile';
  }

  get remainingHint(): string {
    // Match product copy: remaining purchase limit shown under the quantity field.
    return `You can purchase up to ${this.remainingLimit} more profiles.`;
  }

  get canSave(): boolean {
    if (this.saving) {
      return false;
    }
    const result = this.validation.validateQuantity(
      this.quantityInput,
      this.remainingLimit,
      this.purchaseType
    );
    return result.valid;
  }

  onQuantityInput(value: string): void {
    // Allow only digits while typing; strip everything else.
    const digitsOnly = value.replace(/\D/g, '');
    this.quantityInput = digitsOnly;
    this.validationError = '';

    if (!digitsOnly) {
      return;
    }

    const result = this.validation.validateQuantity(
      digitsOnly,
      this.remainingLimit,
      this.purchaseType
    );
    if (!result.valid) {
      this.validationError = result.error ?? '';
    }
  }

  onSaveClick(): void {
    const result = this.validation.validateQuantity(
      this.quantityInput,
      this.remainingLimit,
      this.purchaseType
    );
    if (!result.valid) {
      this.validationError = result.error ?? '';
      return;
    }
    this.confirmationOpen = true;
  }

  cancelConfirmation(): void {
    this.confirmationOpen = false;
  }

  confirmPurchase(): void {
    if (this.saving || !this.canSave) {
      return;
    }

    const quantity = this.validation.parseQuantity(this.quantityInput);
    this.saving = true;
    this.validationError = '';

    this.purchaseService
      .submitPurchase({
        purchaseType: this.purchaseType,
        quantity,
      })
      .subscribe({
        next: (response) => {
          this.saving = false;
          this.confirmationOpen = false;
          this.toast.success(response.message);
          this.purchased.emit(this.purchaseType);
          this.closed.emit();
        },
        error: (err: { message?: string; remainingLimit?: number }) => {
          this.saving = false;
          this.confirmationOpen = false;
          if (typeof err.remainingLimit === 'number') {
            this.remainingLimit = err.remainingLimit;
          }
          this.validationError =
            err.message ?? 'Purchase failed. Please try again.';
          this.toast.error(this.validationError);
        },
      });
  }

  close(): void {
    if (this.saving) {
      return;
    }
    this.closed.emit();
  }
}
