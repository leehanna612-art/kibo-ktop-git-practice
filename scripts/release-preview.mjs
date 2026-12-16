// 릴리즈 노트 미리보기 — kibo-ktop 에서 "커밋 · 푸시 말고 릴리즈 노트 쓰고 프리뷰 보여줘" 할 때와 같은 상태를 만든다.
//   npm run preview        초안(비어 있으면 커밋 제목)을 다음 버전 줄로 릴리즈 노트 파일에 써 넣는다.
//                          npm run dev 화면을 새로고침하면 버전 업데이트 표 맨 위에 '미리보기' 줄이 보인다.
//                          → git status 에 내가 작업하지 않은 파일 2개가 바뀜으로 나온다(이것이 미리보기 결과).
//   npm run preview:clean  미리보기 결과를 main 의 내용으로 되돌린다.
//                          커밋 전이면 바뀜이 사라지고, 실수로 커밋 · push 했다면 되돌림이 바뀜으로 남으니 커밋 · push 한다.
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {nextVersion} from './release-changes.mjs'

export const PREVIEW_FILES = ['src/content/release-notes.generated.json', 'src/content/release-notes-archive.generated.json']

const git = (...args) => execFileSync('git', args, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']}).trim()
const changedPreviewFiles = () => git('status', '--porcelain', '--', ...PREVIEW_FILES).split('\n').filter(Boolean)

if (process.argv.includes('--clean')) {
    // 기준은 main — 릴리즈 노트 파일은 Actions 만 바꾸므로, work 의 이 파일들은 항상 main 과 같아야 한다.
    let source = 'origin/main'
    try {
        git('fetch', '--quiet', 'origin', 'main')
    } catch {
        source = 'main'
    }
    git('checkout', source, '--', ...PREVIEW_FILES)
    git('reset', '--quiet', '--', ...PREVIEW_FILES)
    const left = changedPreviewFiles()
    if (left.length === 0) {
        console.log('✅ 미리보기 결과를 지웠습니다. git status 에는 내가 작업한 파일만 남습니다.')
    } else {
        console.log(
            [
                '✅ 미리보기 결과를 main 내용으로 되돌렸습니다.',
                '⚠️  미리보기 결과가 이미 커밋돼 있었습니다. 아래 두 파일의 되돌림을 커밋하고 push 하세요.',
                ...PREVIEW_FILES.map((file) => `   ${file}`),
                '',
                `   git add ${PREVIEW_FILES.join(' ')}`,
                '   git commit -m "chore(release-notes): 미리보기 결과 되돌림"',
                '   git push',
            ].join('\n'),
        )
    }
} else {
    const {version} = JSON.parse(readFileSync('src/content/version.generated.json', 'utf8'))
    const previewVersion = nextVersion(version)
    execFileSync('node', ['scripts/release-notes.mjs'], {
        stdio: 'inherit',
        env: {...process.env, RELEASE_VERSION: previewVersion, RELEASE_PREVIEW: 'true'},
    })
    console.log(
        [
            `✅ ${previewVersion} 미리보기를 만들었습니다 — npm run dev 화면을 새로고침하면 버전 업데이트 표 맨 위에 보입니다.`,
            '',
            '   git status 에 아래 파일이 바뀜으로 나옵니다. 내가 작업한 것이 아니라 미리보기 결과입니다.',
            ...PREVIEW_FILES.map((file) => `     ${file}`),
            '   초안 확인이 끝나면 커밋하기 전에 꼭 지우세요:  npm run preview:clean',
        ].join('\n'),
    )
}
