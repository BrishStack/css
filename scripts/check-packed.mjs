#!/usr/bin/env node
// Installs the packed package into an empty project and checks what a user gets.
//
//   npm run build && npm run check:packed
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const { name, exports } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const temp = mkdtempSync(join(tmpdir(), 'brishstack-css-packed-'));
const app = join(temp, 'app');
const failures = [];

function report(label, passed, detail = '') {
  console.log(`${passed ? 'PASS' : 'FAIL'}  ${label}`);
  if (!passed) failures.push(`${label}\n${detail}`);
}

try {
  mkdirSync(app);
  execFileSync('npm', ['pack', '--pack-destination', temp], { cwd: root, stdio: 'pipe' });
  const tarball = readdirSync(temp).find((file) => file.endsWith('.tgz'));
  writeFileSync(join(app, 'package.json'), JSON.stringify({ name: 'app', private: true, type: 'module' }));
  execFileSync('npm', ['install', '--no-audit', '--no-fund', join(temp, tarball)], { cwd: app, stdio: 'pipe' });

  for (const key of Object.keys(exports)) {
    const entry = `${name}${key.slice(1)}`;
    // A stylesheet entry is resolved, not run.
    const code = entry.endsWith('.css')
      ? `import { readFileSync } from 'node:fs'; readFileSync(new URL(import.meta.resolve('${entry}')));`
      : `await import('${entry}');`;
    const { status, stderr } = spawnSync(process.execPath, ['--input-type=module', '-e', code], {
      cwd: app,
      encoding: 'utf8',
    });
    report(`${entry} resolves`, status === 0, stderr);
  }

  // Through the link npm makes: the command is called `bscss` there, not `cli.js`.
  const bscss = (...args) => spawnSync(join(app, 'node_modules/.bin/bscss'), args, { cwd: app, encoding: 'utf8' });
  const help = bscss('--help');
  report('bscss --help prints the usage', help.status === 0 && help.stdout.includes('Usage:'), help.stderr);
  writeFileSync(
    join(app, 'input.css'),
    '@import "@brishstack/css";\n@import "@brishstack/css/presets/tailwind-colors.css";\n',
  );
  writeFileSync(join(app, 'index.html'), '<p class="flex bg-cobalt-600 text-blue-600">Hi</p>\n');
  const build = bscss('build', 'input.css', '-o', 'out.css');
  const css = readdirSync(app).includes('out.css') ? readFileSync(join(app, 'out.css'), 'utf8') : '';
  report('bscss build writes the stylesheet', build.status === 0 && css.includes('.flex'), build.stderr);
  const colours = css.includes('--color-cobalt-600:') && css.includes('--color-blue-600: oklch(54.6% 0.245 262.881)');
  report(
    'bscss build knows our colours and the Tailwind preset',
    colours && !css.includes('@import'),
    css.slice(0, 300),
  );
  mkdirSync(join(app, 'node_modules/kit/dist'), { recursive: true });
  writeFileSync(join(app, 'node_modules/kit/package.json'), '{"name":"kit","version":"1.0.0"}');
  writeFileSync(join(app, 'node_modules/kit/theme.css'), '@theme { --color-kit: #123456; }\n@source "./dist";\n');
  writeFileSync(join(app, 'node_modules/kit/dist/a.js'), 'export const c = "bg-kit";');
  writeFileSync(join(app, 'kit.css'), '@import "@brishstack/css";\n@import "kit/theme.css";\n');
  const kit = bscss('build', 'kit.css').stdout;
  report("bscss build reads a library's theme and files", kit.includes('.bg-kit') && kit.includes('#123456'), kit);
  report('bscss fails on an unknown command', bscss('bogus').status === 1);
} finally {
  rmSync(temp, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error(`\n${failures.join('\n\n')}`);
  process.exit(1);
}
