import os from "os";

let lastCpuTime = 0;
let lastCpuIdle = 0;

export function getCpuUsageSmooth(): number {
  const cpus = os.cpus();
  let totalIdle = 0;
  let totalTick = 0;

  for (const cpu of cpus) {
    const times = cpu.times;
    totalIdle += times.idle;
    totalTick += times.user + times.nice + times.sys + times.idle + times.irq;
  }

  if (lastCpuTime === 0) {
    lastCpuTime = totalTick;
    lastCpuIdle = totalIdle;
    return 0;
  }

  const idleDiff = totalIdle - lastCpuIdle;
  const tickDiff = totalTick - lastCpuTime;
  const usage = tickDiff > 0 ? (1 - idleDiff / tickDiff) * 100 : 0;

  lastCpuTime = totalTick;
  lastCpuIdle = totalIdle;

  return Math.max(0, Math.min(100, Math.round(usage * 10) / 10));
}

export function getRamUsage(): number {
  const total = os.totalmem();
  const free = os.freemem();
  const used = total - free;
  return Math.round((used / total) * 100 * 10) / 10;
}

export function getRamDetails(): { total: number; free: number; used: number } {
  const total = os.totalmem();
  const free = os.freemem();
  const used = total - free;
  return {
    total: Math.round(total / (1024 * 1024 * 1024) * 10) / 10,
    free: Math.round(free / (1024 * 1024 * 1024) * 10) / 10,
    used: Math.round(used / (1024 * 1024 * 1024) * 10) / 10,
  };
}
