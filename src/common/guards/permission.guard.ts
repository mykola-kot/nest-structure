import { CanActivate, ExecutionContext, Injectable, UseGuards } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { T_PermissionKey } from '../constants';
import { ApiCode, ApiException } from '../exceptions';

export const PermissionGuard = (...permissionKeys: T_PermissionKey[]) => {
  @Injectable()
  class PermissionGuard extends AuthGuard('root-access') implements CanActivate {
    async canActivate(context: ExecutionContext) {
      await super.canActivate(context);
      const request = context.switchToHttp().getRequest();

      const admin = request.user as any;// T_RequestAdmin;

      if (admin.isSuperAdmin) {
        return true;
      }

      const hasPermission = admin.permissions.some((permission: T_PermissionKey) =>
        permissionKeys.includes(permission),
      );

      if (!hasPermission) {
        throw new ApiException(ApiCode.INSUFFICIENT_PERMISSIONS);
      }

      return true;
    }
  }

  return PermissionGuard;
};

export function PermissionGuardAndApiOperation(...permissions: T_PermissionKey[]) {
  return function(target: any, key: string, descriptor: PropertyDescriptor) {
    ApiOperation({ summary: `Permission: ${permissions.join(', ')}` })(target, key, descriptor);
    UseGuards(PermissionGuard(...permissions))(target, key, descriptor);
  };
}
