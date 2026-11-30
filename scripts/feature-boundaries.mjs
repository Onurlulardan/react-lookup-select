const rootEntry = 'src/index.ts';
const styleEntry = 'src/styles.css';

function featureOf(file) {
  return /^src\/features\/([^/]+)\//.exec(file)?.[1];
}

function isFeatureEntry(file, feature) {
  return /^index\.[cm]?[jt]sx?$/.test(file.slice(`src/features/${feature}/`.length));
}

function isTest(file) {
  return file.includes('/__tests__/') || /\.(test|spec)\.[cm]?[jt]sx?$/.test(file);
}

function importRule(file, dependency, from, to) {
  // CSS's public manifest explicitly owns the order of feature stylesheets.
  if (file === styleEntry && dependency.endsWith('.css')) return undefined;

  if (file.startsWith('src/shared/') && (to || dependency === rootEntry || dependency === styleEntry ||
      dependency.startsWith('src/testing/'))) {
    return 'Shared modules must stay independent of features and test infrastructure.';
  }
  if (from && (dependency === rootEntry || dependency === styleEntry || (from !== 'lookup-select' && to === 'lookup-select'))) {
    return 'Features must not depend on the composition layer or a package entry point.';
  }
  if (from && !isTest(file) && dependency.startsWith('src/testing/')) {
    return 'Production features must not depend on test infrastructure.';
  }
  if (file.startsWith('stories/') && dependency.startsWith('src/') && dependency !== rootEntry && dependency !== styleEntry) {
    return 'Stories must use the package source entry points.';
  }
  if (to && file.startsWith('src/')) {
    const isEntry = isFeatureEntry(dependency, to);
    if (from === to && isEntry) return 'Files within a feature must use direct sibling imports.';
    if (from !== to && !isEntry) return 'Cross-feature imports must use the destination feature entry point.';
  }
}

export function collectFeatureBoundaries(graph) {
  const issues = [];
  const features = new Map();
  for (const [file, dependencies] of graph) {
    const from = featureOf(file);
    if (file.startsWith('src/') && !from && file !== rootEntry && file !== styleEntry &&
        !file.startsWith('src/shared/') && !file.startsWith('src/testing/')) {
      issues.push(`${file}: Source files must belong to a feature, shared primitives, or testing.`);
    }
    if (from && !features.has(from)) features.set(from, new Set());
    for (const dependency of dependencies) {
      const to = featureOf(dependency);
      const rule = importRule(file, dependency, from, to);
      if (rule) issues.push(`${file} → ${dependency}: ${rule}`);
      if (from && to && from !== to && !isTest(file)) features.get(from).add(to);
    }
  }
  return { issues, features };
}
