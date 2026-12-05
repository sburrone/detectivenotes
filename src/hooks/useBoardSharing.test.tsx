import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { Board } from '../types.ts'
import { decodeBoard } from '../customBoards.ts'
import { useBoardSharing } from './useBoardSharing.ts'

const board: Board = {
    id: -1,
    name: 'Test board',
    minPlayers: 2,
    maxPlayers: 6,
    characters: ['Alice', 'Bob'],
    weapons: ['Candlestick', 'Dagger'],
    rooms: ['Kitchen', 'Hall'],
}

const originalClipboard = navigator.clipboard
const originalShare = navigator.share

const setNavigatorValue = (key: 'clipboard' | 'share', value: unknown) =>
    Object.defineProperty(navigator, key, {
        configurable: true,
        writable: true,
        value,
    })

afterEach(() => {
    setNavigatorValue('clipboard', originalClipboard)
    setNavigatorValue('share', originalShare)
})

describe('useBoardSharing', () => {
    it('creates a share url with the encoded board', () => {
        const { result } = renderHook(() => useBoardSharing(board))
        const url = new URL(result.current.shareUrl)

        expect(url.origin).toBe(window.location.origin)
        expect(decodeBoard(url.searchParams.get('installBoard')!)).toEqual({
            name: board.name,
            minPlayers: board.minPlayers,
            maxPlayers: board.maxPlayers,
            characters: board.characters,
            weapons: board.weapons,
            rooms: board.rooms,
        })
    })

    it('copies the share url and reports success', async () => {
        const writeText = vi.fn().mockResolvedValue(undefined)
        setNavigatorValue('clipboard', { writeText })

        const { result } = renderHook(() => useBoardSharing(board))
        let copied = false
        await act(async () => {
            copied = await result.current.copyLink()
        })

        expect(copied).toBe(true)
        expect(writeText).toHaveBeenCalledWith(result.current.shareUrl)
        expect(result.current.copied).toBe(true)
    })

    it('reports a failed copy without marking the link as copied', async () => {
        const writeText = vi.fn().mockRejectedValue(new Error('denied'))
        setNavigatorValue('clipboard', { writeText })

        const { result } = renderHook(() => useBoardSharing(board))
        let copied = true
        await act(async () => {
            copied = await result.current.copyLink()
        })

        expect(copied).toBe(false)
        expect(result.current.copied).toBe(false)
    })

    it('only exposes sharing when navigator.share exists', () => {
        setNavigatorValue('share', undefined)
        const { result } = renderHook(() => useBoardSharing(board))

        expect(result.current.canShare).toBe(false)
    })

    it('shares the url with a title and subtitle', async () => {
        const share = vi.fn().mockResolvedValue(undefined)
        setNavigatorValue('share', share)

        const { result } = renderHook(() => useBoardSharing(board))
        let shared = false
        await act(async () => {
            shared = await result.current.share('Test board', 'A subtitle')
        })

        expect(shared).toBe(true)
        expect(result.current.canShare).toBe(true)
        expect(share).toHaveBeenCalledWith({
            title: 'Test board',
            text: 'A subtitle',
            url: result.current.shareUrl,
        })
    })
})
