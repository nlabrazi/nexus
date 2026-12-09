import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const targets = [
  path.join(webRoot, 'node_modules', 'capacitor-voice-recorder', 'android', 'build.gradle'),
]

for (const filePath of targets) {
  if (!fs.existsSync(filePath)) continue
  const content = fs.readFileSync(filePath, 'utf8')
  const updated = content.replaceAll(
    "getDefaultProguardFile('proguard-android.txt')",
    "getDefaultProguardFile('proguard-android-optimize.txt')",
  )
  if (updated !== content) {
    fs.writeFileSync(filePath, updated)
    console.log(`[patch-capacitor-agp9] Patched ${path.relative(webRoot, filePath)} for AGP 9`)
  }
}
