// 릴리스에 들어갈 변경사항을 모은다 — Actions 릴리스(release-notes.mjs)와 다음 버전 계산(resolve-release-version.mjs)이 함께 쓴다.
// 같은 함수를 쓰므로, 개발 서버에 보이는 '작업 중' 줄이 곧 main 에 머지했을 때 릴리즈 노트에 들어갈 내용이다.
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {parseDraftChanges} from './release-draft-parser.mjs'

// PATCH 는 0~9 한 자리만 쓰고, 9 다음은 MINOR 를 올린다. 예) v0.0.9 → v0.1.0 (kibo-ktop 과 같은 규칙)
export const nextVersion = (latestVersion) => {
    const match = /^v(\d+)\.(\d+)\.(\d+)$/.exec(latestVersion)
    if (!match) throw new Error(`잘못된 릴리스 버전입니다: ${latestVersion}`)
    const [major, minor, patch] = match.slice(1).map(Number)
    return patch >= 9 ? `v${major}.${minor + 1}.0` : `v${major}.${minor}.${patch + 1}`
}

const summarizeSubject = (subject) =>
    subject.replace(/^(?:feat|fix|docs|refactor|perf|test|build|ci|chore|style)(?:\([^)]*\))?!?:\s*/i, '').trim()

// 초안에 카드가 있으면 카드를, 비어 있으면 지난 태그 이후 커밋 제목(최대 8개)을 쓴다.
export const collectReleaseChanges = (repositoryRoot = process.cwd()) => {
    const git = (...args) => execFileSync('git', args, {cwd: repositoryRoot, encoding: 'utf8'}).trim()
    const draftChanges = parseDraftChanges(readFileSync(resolve(repositoryRoot, 'RELEASE_NOTES_DRAFT.md'), 'utf8'))
    if (draftChanges.length > 0) return {source: 'draft', changes: draftChanges}
    const previousTag = git('tag', '--list', 'v[0-9]*.[0-9]*.[0-9]*', '--sort=-v:refname').split('\n')[0]
    const commitSubjects = git('log', previousTag ? `${previousTag}..HEAD` : 'HEAD', '--format=%s', '--no-merges')
        .split('\n')
        .filter((subject) => subject && !subject.startsWith('chore(release):'))
    return {source: 'commits', changes: [...new Set(commitSubjects.map(summarizeSubject).filter(Boolean))].slice(0, 8)}
}
