import { Controller, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
// import { AccessRootGuard, BanRootGuard } from '../guards';

export function RootController(path: string, name: string) {
  return (target: Function) => {
    ApiBearerAuth('access-token')(target);
    // UseGuards(AccessRootGuard, BanRootGuard)(target);
    Controller(`roots/${path}`)(target);
    ApiTags(`${name} [root]`)(target);
  };
}
