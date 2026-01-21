import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

export function PublicController(path: string, tag: string) {
  return (target: Function) => {
    Controller(path)(target);
    ApiTags(`${tag} [public]`)(target);
  };
}
