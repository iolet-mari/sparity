export type StreamEvent = {
  event: string;
  id?: string;
  ts?: string;
  payload?: unknown;
  [key: string]: unknown;
};

export type SelectResult = {
  records: StreamEvent[];
  malformed: number;
  ignored: number;
  truncated: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isStreamEvent(value: unknown): value is StreamEvent {
  return isRecord(value) && typeof value.event === 'string';
}

export function parseStream(input: string): { events: StreamEvent[]; malformed: number } {
  const events: StreamEvent[] = [];
  let malformed = 0;

  for (const rawLine of input.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.length === 0) {
      continue;
    }

    try {
      const value: unknown = JSON.parse(line);
      if (isStreamEvent(value)) {
        events.push(value);
      } else {
        malformed += 1;
      }
    } catch {
      malformed += 1;
    }
  }

  return { events, malformed };
}

export function selectEvents(input: string, event: string, limit?: number): SelectResult {
  if (event.length === 0) {
    throw new Error('event name must not be empty');
  }
  if (limit !== undefined && (!Number.isInteger(limit) || limit < 0)) {
    throw new Error('limit must be a non-negative integer');
  }

  const parsed = parseStream(input);
  const matched = parsed.events.filter((item) => item.event === event);
  const records = limit === undefined ? matched : matched.slice(0, limit);
  const truncated = matched.length - records.length;
  const ignored = parsed.events.length - matched.length;

  return {
    records,
    malformed: parsed.malformed,
    ignored,
    truncated,
  };
}

export function formatEvent(record: StreamEvent): string {
  return JSON.stringify(record);
}