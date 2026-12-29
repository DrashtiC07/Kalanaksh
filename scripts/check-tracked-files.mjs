import { execFileSync } from 'node:child_process'

// Read the Git index so a local pre-commit check sees exactly what CI will see.
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' })
const ignored = git('ls-files', '-ci', '-z', '--exclude-from=.gitignore')
  .split('\0').filter(Boolean)
if (ignored.length) {
  console.error('Remove ignored files from the Git index before committing:', ignored)
  process.exitCode = 1
}

// The public template may document keys, but must leave credentials blank.
const template = git('show', ':.env.example')
for (const line of template.split(/\r?\n/)) {
  const match = line.match(/^\s*(?:export\s+)?([\w]+)\s*=(.*)$/)
  if (match && /TOKEN|SECRET|PASSWORD|API_KEY|PRIVATE_KEY|REDIS_REST_URL/i.test(match[1])
      && !['', '""', "''"].includes(match[2].trim())) {
    console.error('Leave this field empty in .env.example:', match[1])
    process.exitCode = 1
  }
}
