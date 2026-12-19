import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

export function offlineBundle() {
  return {
    name: 'osaka-offline',
    apply: 'build',
    writeBundle({ dir }) {
      const files = readdirSync(dir, { recursive: true })
        .map(file => file.replaceAll('\\', '/'))
        .filter(file => /^(index\.html|manifest\.webmanifest|osaka-\d+\.png|(?:assets|covers|characters|splash)\/.+\.(?:js|css|woff2?|webp|png|jpg|svg))$/.test(file))
        .sort();
      const worker = readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
      const hash = createHash('sha256').update(worker);
      for (const file of files) hash.update(file).update(readFileSync(join(dir, file)));
      const config = { version: hash.digest('hex'), files };
      writeFileSync(join(dir, 'sw.js'), 'const build = ' + JSON.stringify(config) + ';\n' + worker);
    }
  };
}
