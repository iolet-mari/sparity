import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { selectEvents } from './parser.ts';
import type { StreamEvent } from './parser.ts';

export type CliOptions = {
  file: string;
  event: string;
  limit?: number;
  pretty: boolean;
  help: boolean;
};

export function parseArgs(argv: string[]): CliOptions {
  let file = '';
  let event = '';
  let limit: number | undefined;
  let pretty = false;
  let help = false;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--help' || arg === '-h') {
      help = true;
      continue;
    }
    if (arg === '--pretty') {
      pretty = true;
      continue;
    }
    if (arg === '--event') {
      const value = argv[index + 1];
      if (value === undefined) {
        throw new Error('--event requires a value');
      }
      event = value;
      index += 1;
      continue;
    }
    if (arg === '--limit') {
      const value = argv[index + 1];
      if (value === undefined) {
        throw new Error('--limit requires a value');
      }
      const parsed = Number(value);
      if (!Number.isInteger(parsed) || parsed < 0) {
        throw new Error('--limit must be a non-negative integer');
      }
      limit = parsed;
      index += 1;
      continue;
    }
    if (arg.startsWith('-')) {
      throw new Error(`unknown flag: ${arg}`);
    }
    if (file.length > 0) {
      throw new Error('only one input file is supported');
    }
    file = arg;
  }

  if (help) {
    return { file, event, limit, pretty, help };
  }
  if (file.length === 0) {
    throw new Error('input file is required');
  }
  if (event.length === 0) {
    throw new Error('--event is required');
  }
  return { file, event, limit, pretty, help };
}

export function formatRecords(records: StreamEvent[], pretty: boolean): string {
  if (pretty) {
    return JSON.stringify(records, null, 2);
  }
  return records.map((record) => JSON.stringify(record)).join('\n');
}

export function runCli(argv: string[]): number {
  const options = parseArgs(argv);
  if (options.help) {
    console.log('Usage: sparity <stream.log> --event <name> [--limit <n>] [--pretty]');
    return 0;
  }
  const input = readFileSync(resolve(options.file), 'utf8');
  const result = selectEvents(input, options.event, options.limit);
  const output = formatRecords(result.records, options.pretty);
  if (output.length > 0) {
    console.log(output);
  }
  if (result.malformed > 0 || result.ignored > 0 || result.truncated > 0) {
    console.error(`malformed=${result.malformed} ignored=${result.ignored} truncated=${result.truncated}`);
  }
  return 0;
}

const invokedPath = process.argv[1] ? pathToFileURL(process.argv[1]).href : '';
if (import.meta.url === invokedPath) {
  try {
    process.exitCode = runCli(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 2;
  }
}