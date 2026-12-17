import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const read = file => JSON.parse(readFileSync(file, 'utf8'))
const { version, minAppVersion } = read('manifest.json')
const lock = read('package-lock.json')

assert.match(version, /^\d+\.\d+\.\d+(?:-[\w.-]+)?$/)
assert.ok(minAppVersion, 'Missing minimum Obsidian version')
assert.equal(read('package.json').version, version, 'package.json version')
assert.equal(lock.version, version, 'package-lock.json version')
assert.equal(lock.packages[''].version, version, 'package-lock.json root version')
assert.equal(read('versions.json')[version], minAppVersion, 'versions.json minimum version')

if (process.argv[2] !== undefined) {
  assert.equal(process.argv[2], version, 'Release tag must match manifest.json exactly')
  const bundle = readFileSync('main.js', 'utf8')
  assert.ok(bundle.trim() && readFileSync('styles.css', 'utf8').trim(), 'Missing release content')
  assert.doesNotMatch(bundle, /sourceMappingURL=data:/, 'Inline source map in production build')
}
