import { afterEach, describe, expect, it } from 'vitest'
import { useCustomBoardsStore } from './useCustomBoardsStore.ts'

const boardInput = {
    name: 'Custom board',
    minPlayers: 2,
    maxPlayers: 6,
    characters: ['Alice'],
    weapons: ['Dagger'],
    rooms: ['Kitchen'],
}

afterEach(() => useCustomBoardsStore.setState({ boards: [] }))

describe('useCustomBoardsStore', () => {
    it('assigns negative ids so custom boards cannot clash with bundled boards', () => {
        const first = useCustomBoardsStore.getState().addBoard(boardInput)
        const second = useCustomBoardsStore.getState().addBoard({ ...boardInput, name: 'Another board' })

        expect(first.id).toBe(-1)
        expect(second.id).toBe(-2)
        expect(useCustomBoardsStore.getState().boards).toEqual([first, second])
    })

    it('removes a board by id', () => {
        const board = useCustomBoardsStore.getState().addBoard(boardInput)

        useCustomBoardsStore.getState().removeBoard(board.id)

        expect(useCustomBoardsStore.getState().boards).toEqual([])
    })
})
