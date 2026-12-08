export type LogLevel = 'info' | 'warn' | 'error';

export type LogMeta = Record<string, unknown>;

export interface LogEntry {
  level: LogLevel;
  time: string;
  event: string;
  [key: string]: unknown;
}

function writeLog(level: LogLevel, event: string, meta?: LogMeta): void {
  const { level: _level, time: _time, event: _event, ...safeMeta } = meta ?? {};

  const entry: LogEntry = {
    level,
    time: new Date().toISOString(),
    event,
    ...safeMeta,
  };

  process.stdout.write(`${JSON.stringify(entry)}\n`);
}

export const logger = {
  info(event: string, meta?: LogMeta): void {
    writeLog('info', event, meta);
  },
  warn(event: string, meta?: LogMeta): void {
    writeLog('warn', event, meta);
  },
  error(event: string, meta?: LogMeta): void {
    writeLog('error', event, meta);
  },
};
