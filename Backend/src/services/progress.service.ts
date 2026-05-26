import { EventEmitter } from "node:events";

type ProgressEvent =
  | {
      type: "job.queued" | "job.started" | "job.completed" | "job.failed";
      jobId: string;
      message: string;
      progress: number;
    }
  | {
      type: "document.started" | "document.completed" | "document.failed";
      jobId: string;
      documentId: string;
      documentName: string;
      message: string;
      progress: number;
      summary?: string;
      error?: string;
    };

class ProgressService {
  private readonly emitter = new EventEmitter();

  subscribe(jobId: string, listener: (event: ProgressEvent) => void) {
    this.emitter.on(jobId, listener);
    return () => {
      this.emitter.off(jobId, listener);
    };
  }

  publish(event: ProgressEvent) {
    this.emitter.emit(event.jobId, event);
  }
}

export const progressService = new ProgressService();
