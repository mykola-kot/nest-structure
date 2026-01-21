import { UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AccessGuard } from '../guards';
import { CanActivate } from '@nestjs/common/interfaces';

export function AuthAccessAction(...guards: (CanActivate | Function)[]) {
  return function (target: object, key: string, descriptor: PropertyDescriptor) {
    ApiBearerAuth('access-token')(target, key, descriptor);
    UseGuards(AccessGuard, ...guards)(target, key, descriptor);
  };
}

export function AuthAccessController(...guards: (CanActivate | Function)[]) {
  return (target: Function) => {
    ApiBearerAuth('access-token')(target);
    UseGuards(AccessGuard, ...guards)(target);
  };
}
