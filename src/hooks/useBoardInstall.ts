import { useCallback, useState } from 'react'
import { CUSTOM_BOARD_QUERY_PARAM, decodeBoard, SharedBoard } from '../customBoards.ts'
import { useCustomBoardsStore } from '../store/useCustomBoardsStore.ts'

const getBoardFromUrl = (): SharedBoard | undefined => {
    const encoded = new URL(window.location.href).searchParams.get(CUSTOM_BOARD_QUERY_PARAM)

    return encoded ? decodeBoard(encoded) : undefined
}

const removeBoardFromUrl = () => {
    const url = new URL(window.location.href)
    if (!url.searchParams.has(CUSTOM_BOARD_QUERY_PARAM)) return

    url.searchParams.delete(CUSTOM_BOARD_QUERY_PARAM)
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
}

export const useBoardInstall = () => {
    const [board, setBoard] = useState<SharedBoard | undefined>(getBoardFromUrl)
    const addBoard = useCustomBoardsStore((state) => state.addBoard)

    const dismiss = useCallback(() => {
        removeBoardFromUrl()
        setBoard(undefined)
    }, [])

    const install = useCallback(() => {
        if (!board) return

        addBoard(board)
        removeBoardFromUrl()
        setBoard(undefined)
    }, [addBoard, board])

    return { board, open: !!board, install, dismiss }
}
