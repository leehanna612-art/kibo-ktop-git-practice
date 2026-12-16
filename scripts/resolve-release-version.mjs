// 최신 태그를 받아 다음 릴리스 버전을 출력한다 — kibo-ktop 과 같은 규칙.
// PATCH 는 0~9 한 자리만 쓰고, 9 다음은 MINOR 를 올린다. 예) v0.0.9 → v0.1.0
import {nextVersion} from './release-changes.mjs'

const latestVersion = process.argv[2]

if (!latestVersion) {
    throw new Error('최신 릴리스 버전(vX.Y.Z)을 인자로 전달해야 합니다.')
}

console.log(nextVersion(latestVersion))
