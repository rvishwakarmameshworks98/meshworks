import {
  Component,
  OnDestroy,
  OnInit,
  DestroyRef,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  Subject,
  Subscription,
  debounceTime,
  distinctUntilChanged,
  map,
  switchMap,
  tap,
} from 'rxjs';
import {
  SortField,
  Supplier,
  SupplierSearchParams,
  ViewMode,
} from '../../models/supplier';
import { PurchaseType } from '../../models/purchase-type';
import { PurchaseSummary } from '../../models/summary';
import { SupplierService } from '../../services/supplier.service';
import { PurchaseService } from '../../services/purchase.service';
import { PurchaseDialogComponent } from '../purchase-dialog/purchase-dialog.component';

@Component({
  selector: 'app-supplier-explorer',
  standalone: true,
  imports: [CommonModule, FormsModule, PurchaseDialogComponent],
  templateUrl: './supplier-explorer.component.html',
  styleUrl: './supplier-explorer.component.css',
})
export class SupplierExplorerComponent implements OnInit, OnDestroy {
  readonly PurchaseType = PurchaseType;

  viewMode: ViewMode = 'list';
  searchText = '';
  categoryFilter = '';
  sortField: SortField = 'name';

  suppliers: Supplier[] = [];
  shortlistedCount = 0;
  totalCount = 0;
  listLoading = false;
  summaryLoading = false;

  summary: PurchaseSummary | null = null;

  dialogOpen = false;
  activePurchaseType: PurchaseType = PurchaseType.AuditCredit;
  selectedSupplier: Supplier | null = null;

  private readonly searchTrigger$ = new Subject<void>();
  private searchSub?: Subscription;
  private readonly destroyRef = inject(DestroyRef);

  constructor(
    private readonly supplierService: SupplierService,
    private readonly purchaseService: PurchaseService
  ) {}

  ngOnInit(): void {
    this.purchaseService.summary$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((summary) => {
        this.summary = summary;
      });

    // Debounced search: one API call updates suppliers + Shortlisted count.
    this.searchSub = this.searchTrigger$
      .pipe(
        map(() => this.currentSearchParams()),
        debounceTime(400),
        distinctUntilChanged(
          (a, b) =>
            a.query === b.query &&
            a.category === b.category &&
            a.sort === b.sort
        ),
        tap(() => {
          this.listLoading = true;
        }),
        switchMap((params) => this.supplierService.search(params))
      )
      .subscribe({
        next: (response) => {
          this.suppliers = response.suppliers;
          this.shortlistedCount = response.shortlistedCount;
          this.totalCount = response.totalCount;
          // Keep summary Shortlisted count in sync from the same response.
          this.purchaseService.patchShortlistedCount(response.shortlistedCount);
          this.listLoading = false;
        },
        error: () => {
          this.listLoading = false;
        },
      });

    this.runSearch();
  }

  ngOnDestroy(): void {
    this.searchSub?.unsubscribe();
  }

  trackBySupplierId(_index: number, supplier: Supplier): string {
    return supplier.id;
  }

  onSearchInput(value: string): void {
    this.searchText = value;
    this.runSearch();
  }

  onCategoryChange(value: string): void {
    this.categoryFilter = value;
    this.runSearch();
  }

  onSortChange(value: string): void {
    this.sortField = value as SortField;
    this.runSearch();
  }

  setViewMode(mode: ViewMode): void {
    // Preserve search, filters, and sort when switching Map/List.
    this.viewMode = mode;
  }

  runSearch(): void {
    this.searchTrigger$.next();
  }

  private currentSearchParams(): SupplierSearchParams {
    return {
      query: this.searchText,
      category: this.categoryFilter || undefined,
      sort: this.sortField,
      viewMode: this.viewMode,
    };
  }

  get showAddAuditCredit(): boolean {
    return (this.summary?.auditCreditRemainingLimit ?? 0) > 0;
  }

  openAuditCredit(): void {
    this.selectedSupplier = null;
    this.activePurchaseType = PurchaseType.AuditCredit;
    this.dialogOpen = true;
  }

  openPurchaseProfile(supplier: Supplier): void {
    this.selectedSupplier = supplier;
    this.activePurchaseType = PurchaseType.SupplierProfile;
    this.dialogOpen = true;
  }

  closeDialog(): void {
    this.dialogOpen = false;
    this.selectedSupplier = null;
  }

  /**
   * After purchase: refresh summary/counts only — do not reload the
   * full supplier list, and keep the current Map/List view + filters.
   */
  onPurchased(_type: PurchaseType): void {
    this.summaryLoading = true;
    this.purchaseService.refreshSummary().subscribe({
      next: () => {
        this.summaryLoading = false;
      },
      error: () => {
        this.summaryLoading = false;
      },
    });
  }

  remainingLimitForDialog(): number {
    if (!this.summary) {
      return 0;
    }
    return this.activePurchaseType === PurchaseType.AuditCredit
      ? this.summary.auditCreditRemainingLimit
      : this.summary.supplierProfileRemainingLimit;
  }
}
