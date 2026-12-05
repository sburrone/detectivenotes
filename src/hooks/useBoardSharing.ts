import { useCallback, useMemo, useState } from 'react'
import { Board } from '../types.ts'
import { createBoardShareUrl } from '../customBoards.ts'

export const useBoardSharing = (board: Board | undefined) => {
    const [copied, setCopied] = useState(false)

    const shareUrl = useMemo(() => (board ? createBoardShareUrl(board) : ''), [board])
    const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

    const copyLink = useCallback(async () => {
        if (!shareUrl) return false

        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(shareUrl)
            } else {
                const textArea = document.createElement('textarea')
                textArea.value = shareUrl
                textArea.style.position = 'fixed'
                textArea.style.opacity = '0'
                document.body.appendChild(textArea)
                textArea.select()

                try {
                    document.execCommand('copy')
                } finally {
                    document.body.removeChild(textArea)
                }
            }
            setCopied(true)
            return true
        } catch {
            setCopied(false)
            return false
        }
    }, [shareUrl])

    const share = useCallback(
        async (title: string, text?: string) => {
            if (!shareUrl || !canShare) return false

            try {
                await navigator.share({ title, text, url: shareUrl })
                return true
            } catch {
                return false
            }
        },
        [canShare, shareUrl]
    )

    return { shareUrl, canShare, copyLink, share, copied }
}
