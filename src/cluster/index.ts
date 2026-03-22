import cluster from "node:cluster";
import os from "node:os";
import { startPrimary } from "./primary.js";
import { startWorker } from "./worker.js";

const workersCount = os.availableParallelism() - 1;

if (cluster.isPrimary) {
  await startPrimary(workersCount);
} else {
  await startWorker();
}
