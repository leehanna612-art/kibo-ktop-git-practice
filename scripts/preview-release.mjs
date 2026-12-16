// 로컬에서 "main 에 올리면 어떻게 될지" 미리 보는 스크립트. 저장소 파일은 바꾸지 않는다.
// .preview/ 에 현재 저장소를 복사해 릴리즈노트 생성 → handoff 생성까지 돌린다. 결과는 .preview/ 아래에서 확인.
import {appendFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join, resolve} from 'node:path'

const root = process.cwd()
const preview = resolve(root, '.preview')
const workspace = resolve(preview, 'repo')
const run = (command, args, options = {}) => execFileSync(command, args, {stdio: 'inherit', ...options})

rmSync(preview, {recursive: true, force: true})
mkdirSync(preview, {recursive: true})
// 저장소를 자기 안의 .preview/ 로 바로 복사할 수 없어서, 임시 폴더를 거쳐 옮긴다.
const staging = join(mkdtempSync(join(tmpdir(), 'release-preview-')), 'repo')
cpSync(root, staging, {recursive: true, filter: (source) => !source.startsWith(preview)})
cpSync(staging, workspace, {recursive: true})
rmSync(staging, {recursive: true, force: true})

// --sample: 카드 종류별 예시를 초안에 붙여, 릴리즈 카드가 어떻게 보이는지 확인한다.
if (process.argv.includes('--sample')) {
    appendFileSync(resolve(workspace, 'RELEASE_NOTES_DRAFT.md'), readFileSync(resolve(root, 'scripts/sample-release-notes.md'), 'utf8'))
}

const latest = execFileSync('git', ['tag', '--list', 'v[0-9]*.[0-9]*.[0-9]*', '--sort=-v:refname'], {encoding: 'utf8'}).split('\n')[0] || 'v0.0.0'
const next = execFileSync('node', ['scripts/resolve-release-version.mjs', latest], {encoding: 'utf8'}).trim()
console.log(`\n최신 태그 ${latest} → 다음 릴리스 ${next}\n`)

run('node', ['scripts/verify.mjs'], {cwd: workspace})
run('node', ['scripts/release-notes.mjs'], {cwd: workspace, env: {...process.env, RELEASE_VERSION: next}})
run('node', ['scripts/build-frontend-handoff.mjs', resolve(preview, 'frontend-handoff')], {cwd: workspace})
run('node', ['scripts/check-handoff.mjs'], {cwd: resolve(preview, 'frontend-handoff')})

console.log(`\n미리보기 완료 — 화면으로 보려면: node scripts/serve.mjs .preview/repo/src`)
