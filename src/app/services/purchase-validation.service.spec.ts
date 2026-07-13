import { PurchaseType } from '../models/purchase-type';
import { PurchaseValidationService } from './purchase-validation.service';

describe('PurchaseValidationService', () => {
  const service = new PurchaseValidationService();

  it('rejects empty values', () => {
    const result = service.validateQuantity('', 48, PurchaseType.AuditCredit);
    expect(result.valid).toBeFalse();
  });

  it('rejects zero', () => {
    const result = service.validateQuantity('0', 48, PurchaseType.AuditCredit);
    expect(result.valid).toBeFalse();
  });

  it('rejects decimals', () => {
    const result = service.validateQuantity('1.5', 48, PurchaseType.AuditCredit);
    expect(result.valid).toBeFalse();
  });

  it('rejects negatives', () => {
    const result = service.validateQuantity('-3', 48, PurchaseType.AuditCredit);
    expect(result.valid).toBeFalse();
  });

  it('rejects values above remaining limit', () => {
    const result = service.validateQuantity('49', 48, PurchaseType.AuditCredit);
    expect(result.valid).toBeFalse();
    expect(result.error).toContain('48');
  });

  it('accepts positive whole numbers within limit', () => {
    const result = service.validateQuantity('12', 48, PurchaseType.AuditCredit);
    expect(result.valid).toBeTrue();
  });
});
