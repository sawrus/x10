import { gzipSync } from 'node:zlib'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'

const dist = path.resolve(import.meta.dirname, '..', 'dist')
const html = await readFile(path.join(dist, 'index.html'), 'utf8')
const entry = html.match(/src="\.\/assets\/([^"]+\.js)"/)?.[1] ?? html.match(/src="\/game\/assets\/([^"]+\.js)"/)?.[1]
if (!entry) throw new Error(`Unable to locate initial JavaScript entry in ${await readdir(dist)}`)
const bytes = gzipSync(await readFile(path.join(dist, 'assets', entry))).byteLength
const limit = 200 * 1024
if (bytes > limit) throw new Error(`Initial game bundle is ${(bytes / 1024).toFixed(2)} KiB gzip; limit is 200 KiB`)
process.stdout.write(`initial game bundle: ${(bytes / 1024).toFixed(2)} KiB gzip (limit 200 KiB)\n`)
