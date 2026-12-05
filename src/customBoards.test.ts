import { describe, expect, it } from 'vitest'
import { Board } from './types.ts'
import {
    CUSTOM_BOARD_QUERY_PARAM,
    createBoardShareUrl,
    decodeBoard,
    encodeBoard,
    parseBoardImport,
} from './customBoards.ts'

const board: Board = {
    id: 12,
    name: 'École de magie',
    minPlayers: 2,
    maxPlayers: 6,
    characters: ['Harry', 'Hermione', 'Ron'],
    weapons: ['Baguette', 'Épée'],
    rooms: ['Grand Hall', 'Bibliothèque'],
}

const sharedBoard = {
    name: board.name,
    minPlayers: board.minPlayers,
    maxPlayers: board.maxPlayers,
    characters: board.characters,
    weapons: board.weapons,
    rooms: board.rooms,
}

describe('encodeBoard / decodeBoard', () => {
    it('round trips a board, including unicode characters', () => {
        expect(decodeBoard(encodeBoard(board))).toEqual(sharedBoard)
    })

    it('does not include the local board id in the shared value', () => {
        expect(decodeBoard(encodeBoard(board))).not.toHaveProperty('id')
    })

    it('rejects malformed or incomplete boards', () => {
        expect(decodeBoard('not base64 at all')).toBeUndefined()
        expect(decodeBoard(btoa(JSON.stringify({ ...sharedBoard, characters: [] })))).toBeUndefined()
        expect(decodeBoard(btoa(JSON.stringify({ ...sharedBoard, minPlayers: 21 })))).toBeUndefined()
        expect(decodeBoard(btoa(JSON.stringify({ ...sharedBoard, maxPlayers: 1 })))).toBeUndefined()
        expect(decodeBoard(btoa(JSON.stringify({ ...sharedBoard, name: '  ' })))).toBeUndefined()
    })

    it('accepts boards for up to twenty players', () => {
        expect(decodeBoard(encodeBoard({ ...board, minPlayers: 8, maxPlayers: 20 }))).toEqual({
            ...sharedBoard,
            minPlayers: 8,
            maxPlayers: 20,
        })
    })
})

describe('createBoardShareUrl', () => {
    it('adds the encoded board to the given url', () => {
        const url = new URL(createBoardShareUrl(board, 'https://example.com/play?foo=bar#section'))

        expect(url.origin).toBe('https://example.com')
        expect(url.pathname).toBe('/play')
        expect(url.searchParams.get('foo')).toBe('bar')
        expect(url.hash).toBe('#section')
        expect(decodeBoard(url.searchParams.get(CUSTOM_BOARD_QUERY_PARAM)!)).toEqual(sharedBoard)
    })
})

describe('parseBoardImport', () => {
    const encoded = encodeBoard(board)

    it('accepts a full share url', () => {
        const url = createBoardShareUrl(board, 'https://example.com/play')
        expect(parseBoardImport(url)).toEqual(sharedBoard)
    })

    it('accepts a query string and an installBoard pair', () => {
        expect(parseBoardImport(`?foo=bar&${CUSTOM_BOARD_QUERY_PARAM}=${encoded}`)).toEqual(sharedBoard)
        expect(parseBoardImport(`${CUSTOM_BOARD_QUERY_PARAM}=${encoded}`)).toEqual(sharedBoard)
    })

    it('accepts the encoded board on its own', () => {
        expect(parseBoardImport(encoded)).toEqual(sharedBoard)
    })

    it('returns undefined for invalid input', () => {
        expect(parseBoardImport('')).toBeUndefined()
        expect(parseBoardImport('https://example.com/play?foo=bar')).toBeUndefined()
        expect(parseBoardImport('definitely not a board')).toBeUndefined()
    })
})
