import { useMemo } from 'react'
import { Board } from './types.ts'
import { useIntl } from 'react-intl'
import boardsIT from './strings/boards-it.json'
import boardsEN from './strings/boards-en.json'
import { useCustomBoardsStore } from './store/useCustomBoardsStore.ts'

export const useBoards = (): Board[] => {
    const { locale } = useIntl()
    const customBoards = useCustomBoardsStore((state) => state.boards)

    return useMemo(() => {
        const localizedBoards = (locale === 'it' ? boardsIT : boardsEN) as Board[]

        return [...localizedBoards, ...customBoards]
    }, [customBoards, locale])
}
