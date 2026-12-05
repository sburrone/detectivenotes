import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { Board } from '../types.ts'
import { CUSTOM_BOARD_QUERY_PARAM, encodeBoard } from '../customBoards.ts'
import { useCustomBoardsStore } from '../store/useCustomBoardsStore.ts'
import { useBoardInstall } from './useBoardInstall.ts'

const board: Board = {
    id: 3,
    name: 'Shared board',
    minPlayers: 2,
    maxPlayers: 6,
    characters: ['Alice'],
    weapons: ['Dagger'],
    rooms: ['Kitchen'],
}

const sharedBoard = {
    name: board.name,
    minPlayers: board.minPlayers,
    maxPlayers: board.maxPlayers,
    characters: board.characters,
    weapons: board.weapons,
    rooms: board.rooms,
}

const setUrl = (url: string) => window.history.replaceState({}, '', url)

beforeEach(() => {
    useCustomBoardsStore.setState({ boards: [] })
    setUrl('/')
})

afterEach(() => {
    useCustomBoardsStore.setState({ boards: [] })
    setUrl('/')
})

describe('useBoardInstall', () => {
    it('reads a board from the installBoard query parameter', () => {
        setUrl(`/?${CUSTOM_BOARD_QUERY_PARAM}=${encodeBoard(board)}`)

        const { result } = renderHook(() => useBoardInstall())

        expect(result.current.open).toBe(true)
        expect(result.current.board).toEqual(sharedBoard)
    })

    it('saves the board and removes the query parameter', () => {
        setUrl(`/?${CUSTOM_BOARD_QUERY_PARAM}=${encodeBoard(board)}`)
        const { result } = renderHook(() => useBoardInstall())

        act(() => result.current.install())

        expect(useCustomBoardsStore.getState().boards).toEqual([{ ...sharedBoard, id: -1 }])
        expect(new URL(window.location.href).searchParams.has(CUSTOM_BOARD_QUERY_PARAM)).toBe(false)
        expect(result.current.open).toBe(false)
        expect(result.current.board).toBeUndefined()
    })

    it('dismisses without saving and removes the query parameter', () => {
        setUrl(`/?${CUSTOM_BOARD_QUERY_PARAM}=${encodeBoard(board)}`)
        const { result } = renderHook(() => useBoardInstall())

        act(() => result.current.dismiss())

        expect(useCustomBoardsStore.getState().boards).toEqual([])
        expect(new URL(window.location.href).searchParams.has(CUSTOM_BOARD_QUERY_PARAM)).toBe(false)
        expect(result.current.open).toBe(false)
    })

    it('ignores an invalid board', () => {
        setUrl(`/?${CUSTOM_BOARD_QUERY_PARAM}=not-a-board`)

        const { result } = renderHook(() => useBoardInstall())

        expect(result.current.open).toBe(false)
        expect(result.current.board).toBeUndefined()
    })

    it('does not open when the query parameter is missing', () => {
        const { result } = renderHook(() => useBoardInstall())

        expect(result.current.open).toBe(false)
    })
})
