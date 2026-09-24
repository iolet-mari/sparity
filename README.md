# sparity

`sparity` parses newline-delimited webhook payloads and prints only the events that match a selected event name. It keeps valid JSON records, reports malformed lines, and works with Node 22's TypeScript stripping.

```sh
node --experimental-strip-types src/cli.ts stream.log --event delta --pretty
```

Use `--limit` to cap output. Drop `--pretty` to print compact JSON lines instead of an array.

Test with `npm test`.