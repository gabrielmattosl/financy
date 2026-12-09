export type LogLevel = 'info' | 'warn' | 'error';

export type LogMeta = Record<string, unknown>;

export interface LogEntry {
  level: LogLevel;
  time: string;
  event: string;
  [key: string]: unknown;
}

function buildLogEntry(level: LogLevel, event: string, meta: LogMeta = {}): LogEntry {
  const { level: _level, time: _time, event: _event, ...safeMeta } = meta;

  return {
    level,
    time: new Date().toISOString(),
    event,
    ...safeMeta,
  };
}

function writeLog(level: LogLevel, event: string, meta?: LogMeta): void {
  const entry = buildLogEntry(level, event, meta);
  process.stdout.write(`${JSON.stringify(entry)}\n`);
}

function createLogWriter(level: LogLevel) {
  return (event: string, meta?: LogMeta): void => {
    writeLog(level, event, meta);
  };
}

export const logger = {
  info: createLogWriter('info'),
  warn: createLogWriter('warn'),
  error: createLogWriter('error'),
};
