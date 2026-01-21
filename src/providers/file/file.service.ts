import { Bucket, Storage } from '@google-cloud/storage';
import { Injectable } from '@nestjs/common';
import crypto from 'crypto';
import sharp from 'sharp';

import { AppConfigService } from '../../core/config';
import { FileTypeEnum } from './file.enum';
import { AppCacheService } from '../cache';

@Injectable()
export class FileService {
  private bucket: Bucket;
  private storage: Storage;

  constructor(
    private readonly configService: AppConfigService,
    private readonly cacheService: AppCacheService,
  ) {
    this.storage = new Storage();
    this.bucket = this.storage.bucket(configService.get('GOOGLE_BUCKET_NAME'));
  }

  public async uploadFile(type: FileTypeEnum, file: Buffer, nameFile?: string): Promise<string> {
    const key: string = `${type}/${nameFile || crypto.randomUUID()}.webp`;
    const bucketFile = this.bucket.file(key);
    await bucketFile.save(await sharp(file).webp().toBuffer());

    return this.fileUrl(key);
  }

  fileUrl(key: string) {
    if (this.configService.get('IMG_DOMAIN')) {
      return `${this.configService.get('IMG_DOMAIN')}/${key}`;
    }

    return `https://storage.googleapis.com/${this.bucket.name}/${key}`;
  }
}
