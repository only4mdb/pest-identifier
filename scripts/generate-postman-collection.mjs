#!/usr/bin/env node

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DEFAULTS = {
  input: 'http://127.0.0.1:3000/docs/json',
  output: 'postman/pest-identifier.postman_collection.json',
  environmentOutput: 'postman/pest-identifier.postman_environment.json',
  baseUrl: 'http://localhost:3000',
  collectionName: 'Pest Identifier API',
  environmentName: 'Pest Identifier Local',
};

const OPERATIONS_IN_ORDER = ['get', 'post', 'put', 'patch', 'delete', 'options', 'head'];

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const spec = await loadJson(options.input);

  const collection = buildCollection(spec, options);
  const environment = buildEnvironment(options);

  await writeJson(options.output, collection);
  await writeJson(options.environmentOutput, environment);

  console.log(`Wrote ${path.normalize(options.output)}`);
  console.log(`Wrote ${path.normalize(options.environmentOutput)}`);
}

function parseArgs(argv) {
  const options = { ...DEFAULTS };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg.startsWith('--')) continue;

    const [flag, inlineValue] = arg.split('=', 2);
    const nextValue = inlineValue ?? argv[index + 1];
    if (inlineValue === undefined && nextValue && !nextValue.startsWith('--')) {
      index += 1;
    }

    switch (flag) {
      case '--input':
        options.input = nextValue ?? options.input;
        break;
      case '--output':
        options.output = nextValue ?? options.output;
        break;
      case '--environment-output':
        options.environmentOutput = nextValue ?? options.environmentOutput;
        break;
      case '--base-url':
        options.baseUrl = nextValue ?? options.baseUrl;
        break;
      case '--collection-name':
        options.collectionName = nextValue ?? options.collectionName;
        break;
      case '--environment-name':
        options.environmentName = nextValue ?? options.environmentName;
        break;
      case '--help':
      case '-h':
        printHelpAndExit();
        break;
      default:
        throw new Error(`Unknown flag: ${flag}`);
    }
  }

  return options;
}

function printHelpAndExit() {
  console.log(
    [
      'Usage: node scripts/generate-postman-collection.mjs [options]',
      '',
      'Options:',
      '  --input <url|path>               Swagger/OpenAPI source',
      '  --output <path>                  Collection output path',
      '  --environment-output <path>      Environment output path',
      '  --base-url <url>                 Default API base URL for the collection/environment',
      '  --collection-name <name>         Collection name',
      '  --environment-name <name>        Environment name',
    ].join('\n'),
  );
  process.exit(0);
}

async function loadJson(source) {
  if (/^https?:\/\//i.test(source)) {
    const response = await fetch(source);
    if (!response.ok) {
      throw new Error(
        `Unable to fetch OpenAPI document from ${source} (HTTP ${response.status})`,
      );
    }

    return response.json();
  }

  const contents = await readFile(source, 'utf8');
  return parseJson(contents, source);
}

function parseJson(contents, sourceLabel) {
  try {
    return JSON.parse(contents.replace(/^\uFEFF/, ''));
  } catch (error) {
    const suffix = error instanceof Error ? `: ${error.message}` : '';
    throw new Error(`Unable to parse JSON from ${sourceLabel}${suffix}`);
  }
}

function buildCollection(spec, options) {
  const grouped = new Map();

  for (const [route, operations] of Object.entries(spec.paths ?? {})) {
    for (const method of OPERATIONS_IN_ORDER) {
      const operation = operations?.[method];
      if (!operation) continue;

      const folderName = toTitleCase(operation.tags?.[0] ?? 'default');
      const folder = grouped.get(folderName) ?? [];
      folder.push(...buildOperationItems(spec, route, method, operation, options.baseUrl));
      grouped.set(folderName, folder);
    }
  }

  return {
    info: {
      name: options.collectionName,
      description:
        'Generated from the Swagger JSON exposed by this API. Re-run the generator after adding or changing endpoints so the collection stays aligned with the spec.',
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
    },
    item: [...grouped.entries()].map(([name, items]) => ({ name, item: items })),
    variable: [
      { key: 'baseUrl', value: options.baseUrl },
      { key: 'id', value: '00000000-0000-0000-0000-000000000000' },
      { key: 'cursor', value: '' },
    ],
  };
}

function buildOperationItems(spec, route, method, operation, baseUrl) {
  const requestBodies = operation.requestBody?.content ?? {};
  const supportedBodies = Object.entries(requestBodies).filter(([contentType]) =>
    isSupportedContentType(contentType),
  );

  if (supportedBodies.length === 0) {
    return [buildRequestItem(spec, route, method, operation, null, baseUrl)];
  }

  return supportedBodies.map(([contentType, content]) =>
    buildRequestItem(spec, route, method, operation, { contentType, content }, baseUrl),
  );
}

function buildRequestItem(spec, route, method, operation, bodySpec, baseUrl) {
  const summary = operation.summary?.trim() || `${method.toUpperCase()} ${route}`;
  const request = {
    method: method.toUpperCase(),
    header: buildHeaders(bodySpec),
    url: buildUrl(spec, route, baseUrl),
  };

  const query = buildQuery(operation);
  if (query.length > 0) request.url.query = query;

  if (bodySpec) {
    request.body = buildBody(spec, bodySpec.contentType, bodySpec.content);
  }

  if (operation.description) {
    request.description = operation.description;
  }

  return {
    name:
      bodySpec?.contentType && bodySpec.contentType !== 'application/json'
        ? `${summary} (${bodySpec.contentType})`
        : summary,
    request,
    response: [],
  };
}

function buildUrl(spec, route, baseUrl) {
  const raw = `${baseUrl}${route.replace(/\{([^}]+)\}/g, '{{$1}}')}`;
  const pathItems = route
    .replace(/^\//, '')
    .split('/')
    .filter(Boolean)
    .map((segment) => segment.replace(/\{([^}]+)\}/g, '{{$1}}'));

  const parameters = operationPathParameters(spec, route);

  const url = {
    raw,
    host: [baseUrl],
    path: pathItems,
  };

  if (parameters.length > 0) {
    url.variable = parameters;
  }

  return url;
}

function operationPathParameters(spec, route) {
  const pathParameters = [];
  for (const operations of Object.values(spec.paths?.[route] ?? {})) {
    for (const parameter of operations?.parameters ?? []) {
      if (parameter.in !== 'path') continue;
      pathParameters.push({
        key: parameter.name,
        value: stringifyExample(exampleFromSchema(parameter.schema, parameter.name)),
        description: parameter.description,
      });
    }
  }
  return pathParameters;
}

function buildQuery(operation) {
  return (operation.parameters ?? [])
    .filter((parameter) => parameter.in === 'query')
    .map((parameter) => ({
      key: parameter.name,
      value: stringifyExample(exampleFromSchema(parameter.schema, parameter.name)),
      description: parameter.description,
    }));
}

function buildHeaders(bodySpec) {
  if (!bodySpec) return [];

  if (bodySpec.contentType.includes('json')) {
    return [{ key: 'Content-Type', value: 'application/json' }];
  }

  if (bodySpec.contentType === 'application/x-www-form-urlencoded') {
    return [{ key: 'Content-Type', value: 'application/x-www-form-urlencoded' }];
  }

  return [];
}

function buildBody(spec, contentType, content) {
  const schema = resolveSchema(spec, content.schema);

  if (contentType === 'multipart/form-data') {
    return {
      mode: 'formdata',
      formdata: buildFormData(spec, schema),
    };
  }

  if (contentType.includes('json')) {
    return {
      mode: 'raw',
      raw: JSON.stringify(exampleFromSchema(spec, schema, 'body'), null, 2),
      options: { raw: { language: 'json' } },
    };
  }

  if (contentType === 'application/x-www-form-urlencoded') {
    return {
      mode: 'urlencoded',
      urlencoded: buildUrlEncoded(spec, schema),
    };
  }

  return { mode: 'raw', raw: '' };
}

function buildFormData(spec, schema) {
  if (!schema?.properties) return [];

  return Object.entries(schema.properties).map(([key, property]) => {
    const resolved = resolveSchema(spec, property);
    const isFile = resolved.format === 'binary' || resolved.contentEncoding === 'binary';

    return isFile
      ? {
          key,
          type: 'file',
          src: '',
          description: resolved.description,
        }
      : {
          key,
          value: stringifyExample(exampleFromSchema(spec, resolved, key)),
          type: 'text',
          description: resolved.description,
        };
  });
}

function buildUrlEncoded(spec, schema) {
  if (!schema?.properties) return [];

  return Object.entries(schema.properties).map(([key, property]) => {
    const resolved = resolveSchema(spec, property);
    return {
      key,
      value: stringifyExample(exampleFromSchema(spec, resolved, key)),
      type: 'text',
      description: resolved.description,
    };
  });
}

function resolveSchema(spec, schema) {
  if (!schema) return {};

  if (schema.$ref) {
    return resolveRef(spec, schema.$ref);
  }

  if (schema.oneOf?.length > 0) {
    return resolveSchema(spec, schema.oneOf[0]);
  }

  if (schema.anyOf?.length > 0) {
    return resolveSchema(spec, schema.anyOf[0]);
  }

  if (schema.allOf?.length > 0) {
    return schema.allOf.reduce(
      (accumulator, part) => mergeSchemas(accumulator, resolveSchema(spec, part)),
      {},
    );
  }

  return schema;
}

function resolveRef(spec, ref) {
  if (!ref.startsWith('#/')) return {};

  const segments = ref.slice(2).split('/');
  let current = spec;

  for (const segment of segments) {
    current = current?.[segment];
  }

  return current ?? {};
}

function exampleFromSchema(spec, schema, propertyName = '') {
  if (!schema) return '';

  const resolved = resolveSchema(spec, schema);

  if (resolved.example !== undefined) return resolved.example;
  if (resolved.const !== undefined) return resolved.const;
  if (resolved.enum?.length > 0) return resolved.enum[0];
  if (resolved.default !== undefined) return resolved.default;

  if (resolved.type === 'array') {
    return [exampleFromSchema(spec, resolved.items ?? {}, propertyName)];
  }

  if (resolved.type === 'object' || resolved.properties) {
    return exampleObject(spec, resolved);
  }

  switch (resolved.type) {
    case 'integer':
    case 'number':
      return 1;
    case 'boolean':
      return true;
    case 'string':
      return exampleString(resolved, propertyName);
    default:
      return '';
  }
}

function exampleObject(spec, schema) {
  const properties = schema.properties ?? {};
  const required = new Set(schema.required ?? []);
  const entries = Object.entries(properties);

  if (entries.length === 0) return {};

  if (required.size === 0) {
    const primaryEntry = pickPrimaryProperty(entries);
    if (!primaryEntry) return {};

    return {
      [primaryEntry[0]]: exampleFromSchema(spec, primaryEntry[1], primaryEntry[0]),
    };
  }

  const result = {};
  for (const [key, property] of entries) {
    if (!required.has(key)) continue;
    result[key] = exampleFromSchema(spec, property, key);
  }

  return result;
}

function pickPrimaryProperty(entries) {
  return (
    entries.find(([key]) => /url$/i.test(key)) ??
    entries.find(([key]) => /image/i.test(key)) ??
    entries[0] ??
    null
  );
}

function exampleString(schema, propertyName) {
  if (/uuid/i.test(schema.format ?? '') || /id$/i.test(propertyName)) {
    return '00000000-0000-0000-0000-000000000000';
  }

  if (/url/i.test(propertyName) || schema.format === 'uri') {
    return 'https://example.com/leaf.jpg';
  }

  if (/base64/i.test(propertyName)) {
    return 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO2xM5UAAAAASUVORK5CYII=';
  }

  if (/cursor/i.test(propertyName)) {
    return '{{cursor}}';
  }

  if (/image/i.test(propertyName)) {
    return 'leaf.jpg';
  }

  return schema.enum?.[0] ?? 'example';
}

function stringifyExample(value) {
  return typeof value === 'string' ? value : JSON.stringify(value);
}

function mergeSchemas(left, right) {
  return {
    ...left,
    ...right,
    properties: {
      ...(left?.properties ?? {}),
      ...(right?.properties ?? {}),
    },
    required: [...new Set([...(left?.required ?? []), ...(right?.required ?? [])])],
  };
}

function buildEnvironment(options) {
  return {
    name: options.environmentName,
    values: [
      { key: 'baseUrl', value: options.baseUrl, enabled: true },
      { key: 'id', value: '00000000-0000-0000-0000-000000000000', enabled: true },
      { key: 'cursor', value: '', enabled: true },
    ],
    _postman_variable_scope: 'environment',
    _postman_exported_at: new Date().toISOString(),
    _postman_exported_using: 'Pest Identifier generator',
  };
}

async function writeJson(targetPath, value) {
  await mkdir(path.dirname(targetPath), { recursive: true });
  await writeFile(targetPath, `${JSON.stringify(value, null, 2)}\n`);
}

function isSupportedContentType(contentType) {
  return (
    contentType === 'multipart/form-data' ||
    contentType === 'application/x-www-form-urlencoded' ||
    contentType.includes('json')
  );
}

function toTitleCase(value) {
  return value
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(' ');
}