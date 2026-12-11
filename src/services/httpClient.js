import { APP_CONFIG } from '../config/appConfig';

export async function executeService(fn, latency = APP_CONFIG.simulatedLatencyMs) {
  if (latency > 0) {
    await new Promise((resolve) => setTimeout(resolve, latency));
  }
  return fn();
}
