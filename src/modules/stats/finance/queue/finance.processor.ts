import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '../../../../providers/logger';
import { FINANCE_QUEUE, FinanceQueueTaskNameEnum } from '../finance.const';
import { FinanceRootService } from '../service';

@Processor(FINANCE_QUEUE, {
  concurrency: 1,
  stalledInterval: 15000,
  drainDelay: 5,
  removeOnFail: { age: 60 * 60 * 24 * 3 },
  removeOnComplete: { age: 60 * 60 },
})
export class FinanceProcessor extends WorkerHost {
  constructor(private readonly service: FinanceRootService) {
    super();
  }

  @OnWorkerEvent('error')
  onError(ex: Error) {
    Logger.error(FinanceProcessor, 'Queue job error', ex);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job, error: any) {
    Logger.error(
      FinanceProcessor,
      `Queue job "${job.id}" error`,
      {
        jobId: job.id,
        jobData: job.data,
      },
      error?.originalError ?? error,
    );
  }

  async process(job: Job): Promise<void> {
    switch (job.name) {
      case FinanceQueueTaskNameEnum.JOB_UPDATE_USER_STATS:
        await this.service.jobUpdateUserStats(job.data);
        break;
      case FinanceQueueTaskNameEnum.CRONE_UPDATE_STATS:
        await this.service.croneUpdateStats();
        break;
    }
  }
}
