// RELEASE_NOTES_DRAFT.md 를 릴리스 카드 데이터로 바꾸는 파서 — kibo-ktop 의 compute-asset-versions.mjs 와 같은 규칙.
// release-notes.mjs(릴리스 생성)와 verify.mjs(형식 검사)가 함께 쓴다.

export const HANDOFF_MODES = {
    'Diff 확인': 'diff',
    '신규 추가': 'new',
    덮어쓰기: 'overwrite',
    삭제: 'delete',
}

export const stripComments = (draft) => draft.replace(/<!--[\s\S]*?-->/g, '')

export const parseDraftChanges = (draft) => {
    const changes = []
    const lines = stripComments(draft).split('\n')
    let handoffMode
    let handoff
    let handoffDetail

    const flushHandoff = () => {
        if (handoff !== undefined) changes.push(handoff)
        handoff = undefined
        handoffDetail = undefined
    }

    for (const line of lines) {
        // 작업 묶음 — '# 작업: 이름' 아래 카드들을 한 작업으로 묶는다. 묶음마다 '## [종류]' 로 다시 시작한다.
        const groupMatch = /^#\s+작업:\s*(.+)$/.exec(line.trim())
        if (groupMatch) {
            flushHandoff()
            handoffMode = undefined
            changes.push({type: 'group', title: groupMatch[1].trim()})
            continue
        }

        const modeMatch = /^##\s+\[(Diff 확인|신규 추가|덮어쓰기|삭제)\]\s*$/.exec(line.trim())
        if (modeMatch) {
            flushHandoff()
            handoffMode = HANDOFF_MODES[modeMatch[1]]
            continue
        }

        const titleMatch = /^###\s+(.+)$/.exec(line.trim())
        if (titleMatch && handoffMode !== undefined) {
            flushHandoff()
            handoff = {type: 'handoff', mode: handoffMode, title: titleMatch[1].trim(), details: []}
            continue
        }

        const nestedDetailMatch = /^\s{2,}-\s+(.+)$/.exec(line)
        if (nestedDetailMatch && handoffDetail !== undefined) {
            handoffDetail.value = [handoffDetail.value, nestedDetailMatch[1].trim()].filter(Boolean).join('\n')
            continue
        }

        const detailMatch = /^-\s+([^:]+):\s*(.*)$/.exec(line.trim())
        if (detailMatch && handoff !== undefined) {
            handoffDetail = {label: detailMatch[1].trim(), value: detailMatch[2].trim()}
            handoff.details.push(handoffDetail)
            continue
        }

        const changeMatch = /^-\s+(.+)$/.exec(line.trim())
        if (changeMatch && handoffMode === undefined) changes.push(changeMatch[1].trim())
    }

    flushHandoff()
    return changes
}
