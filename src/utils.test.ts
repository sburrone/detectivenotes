import { describe, expect, it } from 'vitest'
import { Board, BoardIcon } from './types.ts'
import { getBoardItems, getCardCounts, initializeBoard } from './utils.tsx'

const board: Board = {
    id: 0,
    name: 'Classic',
    minPlayers: 3,
    characters: ['a', 'b', 'c', 'd', 'e', 'f'],
    weapons: ['g', 'h', 'i', 'j', 'k', 'l'],
    rooms: ['m', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u'],
}

describe('getBoardItems', () => {
    it('lists characters, then weapons, then rooms', () => {
        expect(getBoardItems(board)).toEqual([...board.characters, ...board.weapons, ...board.rooms])
    })
})

describe('getCardCounts', () => {
    it('removes the 3 envelope cards and splits the deck between the players', () => {
        expect(getCardCounts(board, 3)).toEqual({
            numCards: 18,
            numPlayers: 4,
            numEach: 4,
            numLeftover: 2,
        })
    })

    it('reports no leftovers when the deck divides evenly', () => {
        expect(getCardCounts(board, 2)).toEqual({
            numCards: 18,
            numPlayers: 3,
            numEach: 6,
            numLeftover: 0,
        })
    })
})

describe('initializeBoard', () => {
    it('creates one unlocked row per item with one reset value per player', () => {
        const players = ['Alice', 'Bob', 'Carol']
        const gameBoard = initializeBoard(board, players)

        expect(gameBoard).toHaveLength(getBoardItems(board).length)

        gameBoard.forEach((row) => {
            expect(row.locked).toBe(false)
            expect(row.values).toHaveLength(players.length)
            row.values.forEach((value) => expect(value).toEqual({ icon: BoardIcon.RESET, badge: 0 }))
        })
    })

    it('does not share a single value object between the players', () => {
        const [row] = initializeBoard(board, ['Alice', 'Bob'])

        expect(row.values[0]).not.toBe(row.values[1])
    })
})
