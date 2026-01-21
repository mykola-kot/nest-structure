import { applyDecorators } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, TransformFnParams, Type } from 'class-transformer';
import {
  registerDecorator,
  ValidateBy,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { ApiCode, ApiException } from '../exceptions';
import { DecimalScalar } from '../types';
import { Decimal } from '@prisma/client/runtime/library';

@ValidatorConstraint({ async: false })
export class IsDecimalConstraint implements ValidatorConstraintInterface {
  validate(value: unknown, _args: ValidationArguments) {
    if (value === undefined || value === null) {
      return true;
    }
    return value instanceof Decimal && !value.isNaN();
  }

  defaultMessage(args: ValidationArguments) {
    return `${args.property} (${args.value}) is not a valid decimal number`;
  }
}

function IsDecimalNative(validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsDecimalConstraint,
    });
  };
}

const makeDeserializeDecimal = (required: boolean) => {
  return (args: TransformFnParams) => {
    if (!required && args.value === undefined) {
      return undefined;
    }

    if (!required && args.value === null) {
      return null;
    }

    if (args.value instanceof Decimal) {
      return args.value;
    }

    if (typeof args.value !== 'string') {
      throw new ApiException(
        ApiCode.BAD_REQUEST,
        `Type of the ${args.key} is a ${typeof args.value}, but it should be a string`,
      );
    }

    try {
      return new Decimal(args.value);
    } catch (error) {
      if (error instanceof Error && error.message.startsWith('[DecimalError] Invalid argument: ')) {
        throw new ApiException(ApiCode.BAD_REQUEST, `${args.key} (${args.value}) is not a valid decimal number`);
      }

      throw error;
    }
  };
};

export function IsDecimal(required: boolean = true, validationOptions?: ValidationOptions, example: string = '1.25') {
  return applyDecorators(
    Type(() => DecimalScalar),
    Transform(makeDeserializeDecimal(required), {
      toClassOnly: true,
    }),
    Transform((args) => args.value?.toString(), { toPlainOnly: true }),
    IsDecimalNative(validationOptions),
    ApiProperty({ type: String, example, required }),
  );
}

function isNonNegativeDecimal(validationOptions?: ValidationOptions) {
  return ValidateBy(
    {
      name: 'isNonNegativeDecimal',
      validator: {
        validate(value: Decimal): boolean {
          return value ? value.gte(0) : true;
        },
      },
    },
    {
      message: (args: ValidationArguments) =>
        `Value (${args.value}) of the ${args.property} is not a valid non-negative decimal number`,
      ...validationOptions,
    },
  );
}

export function IsNonNegativeDecimal(required: boolean = true, validationOptions?: ValidationOptions) {
  return applyDecorators(IsDecimal(required, validationOptions), isNonNegativeDecimal(validationOptions));
}

export function MaxDecimal(max: number | string | Decimal, validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'MaxDecimal',
      target: object.constructor,
      propertyName,
      constraints: [max],
      options: validationOptions,
      validator: {
        validate(value: Decimal) {
          if (value === null || value === undefined) return true;

          try {
            const decimalValue = new Decimal(value);
            const maxValue = new Decimal(max);
            return decimalValue.lte(maxValue);
          } catch {
            return false;
          }
        },
        defaultMessage(args: ValidationArguments) {
          return `${args.property} must be less than or equal to ${args.constraints[0]}`;
        },
      },
    });
  };
}
