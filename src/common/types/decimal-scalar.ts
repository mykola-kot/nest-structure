import { Decimal } from '@prisma/client/runtime/library';
import { Expose } from 'class-transformer';

// * It needs to enable excludeExtraneousValues from class-transformer
Expose({ toClassOnly: true })(Decimal, 'd');
Expose({ toClassOnly: true })(Decimal, 'e');
Expose({ toClassOnly: true })(Decimal, 's');

export class DecimalScalar extends Decimal {
  constructor(value: Decimal.Value) {
    if (value === undefined) {
      super(Number.NaN);
    } else {
      super(value);
    }

    // * This is to prevent the constructor from being overridden by the default Decimal constructor
    Object.defineProperty(this, 'constructor', {
      value: DecimalScalar,
      enumerable: false,
      writable: true,
      configurable: true,
    });
  }
}
