import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { Queue } from 'bullmq';
import { Logger } from '../../../../providers/logger';
import { CronExpression } from '@nestjs/schedule';
import { FINANCE_QUEUE, FinanceQueueTaskNameEnum } from '../finance.const';
import { T_UpdateUserStats } from '../dto';

@Injectable()
export class FinanceProducer implements OnModuleInit {
  constructor(@InjectQueue(FINANCE_QUEUE) private readonly queue: Queue) {}

  public async onModuleInit() {
    await this.queue.upsertJobScheduler(FinanceQueueTaskNameEnum.CRONE_UPDATE_STATS, {
      pattern: CronExpression.EVERY_HOUR,
      immediately: false,
    });
  }

  pushUpdateUserStats(data: T_UpdateUserStats) {
    this.queue
      .add(FinanceQueueTaskNameEnum.JOB_UPDATE_USER_STATS, data, {
        jobId: `user-stats-${data.userId}`,
        attempts: 10,
        backoff: {
          type: 'exponential',
          delay: 500,
        },
      })
      .catch((error) => {
        Logger.error(FinanceProducer, `Error pushing to queue user top dropped: ${data.userId}`, { data }, error);
      });
  }
}
