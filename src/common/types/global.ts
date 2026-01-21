import EventEmitter from 'events';
// import { SettingTypeEnum } from '@prisma/client';
// import { I_SettingConfig } from '../../modules/admins/setting/dto';

declare global {
  interface BigInt {
    /** Convert to BigInt to a number form in JSON.stringify */
    toJSON: () => string;
  }
}

// @ts-ignore
declare module 'unleash-client' {
  interface Unleash extends EventEmitter {}
}

declare global {
  namespace PrismaJson {
    // type SettingConfigMeta<T extends SettingTypeEnum> = I_SettingConfig<T>;
  }
}
