import { existsSync } from 'node:fs';
import { isBuiltin } from 'node:module';
import { dirname, extname, relative, resolve } from 'node:path';
import ts from 'typescript';
import { scriptExtensions } from './source-files.mjs';

function matchesAlias(specifier, pattern) {
  const wildcard = pattern.indexOf('*');
  if (wildcard === -1) return specifier === pattern;
  return specifier.startsWith(pattern.slice(0, wildcard)) &&
    specifier.endsWith(pattern.slice(wildcard + 1)) &&
    specifier.length >= pattern.length - 1;
}

function packageName(specifier) {
  const parts = specifier.split('/');
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

/** Resolve source edges, including configured TypeScript aliases; never drop missing internal imports. */
export function createImportResolver(root, sources, resolveRelative) {
  const configPath = resolve(root, 'tsconfig.json');
  const config = ts.readConfigFile(configPath, ts.sys.readFile);
  if (config.error) throw new Error(ts.flattenDiagnosticMessageText(config.error.messageText, '\n'));
  const { options } = ts.parseJsonConfigFileContent(config.config, ts.sys, dirname(configPath));
  const aliases = Object.keys(options.paths ?? {});
  const cache = ts.createModuleResolutionCache(root, (file) => file, options);
  const localPath = (file) => relative(root, file).replaceAll('\\', '/');
  const isSource = (file) => [...scriptExtensions, '.css'].includes(extname(file));

  return (file, rawSpecifier) => {
    const specifier = rawSpecifier.split(/[?#]/)[0] || rawSpecifier;
    const direct = resolveRelative(file, specifier, sources);
    if (direct) return { dependency: direct };
    if (isBuiltin(specifier) || /^https?:\/\//.test(specifier)) return {};

    const relativeImport = specifier.startsWith('.');
    const aliasImport = aliases.some((pattern) => matchesAlias(specifier, pattern));
    const internal = relativeImport || aliasImport || specifier.startsWith('/') ||
      specifier.startsWith('#') || specifier === 'react-lookup-select' ||
      specifier.startsWith('react-lookup-select/');

    if (relativeImport) {
      const asset = resolve(root, dirname(file), specifier);
      // Markdown documentation, JSON and other real non-source assets are not graph nodes.
      if (!isSource(asset) && ts.sys.fileExists(asset)) return {};
    }

    const resolved = ts.resolveModuleName(specifier, resolve(root, file), options, ts.sys, cache).resolvedModule;
    if (resolved) {
      const path = localPath(resolved.resolvedFileName);
      if (sources.has(path)) return { dependency: path };
      if (!internal && (resolved.isExternalLibraryImport || path.split('/').includes('node_modules'))) return {};
    }

    // Some installed packages intentionally expose assets or JS without TS declarations.
    // Their bare imports are external, unlike configured aliases and relative source paths.
    if (!internal && existsSync(resolve(root, 'node_modules', packageName(specifier), 'package.json'))) return {};
    return { issue: internal ? 'Unresolved internal import.' : 'Unresolved module or unconfigured path alias.' };
  };
}
