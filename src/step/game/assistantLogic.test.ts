import { describe, expect, it } from 'vitest'
import { Board, BoardIcon, GameBoardRow } from '../../types.ts'
import { initializeBoard } from '../../utils.tsx'
import { getAssistantUpdates, MYSELF, NOBODY } from './assistantLogic.ts'

const board: Board = {
    id: 1,
    name: 'Test Board',
    minPlayers: 2,
    characters: ['Miss Scarlett', 'Colonel Mustard'],
    weapons: ['Candlestick', 'Dagger'],
    rooms: ['Kitchen', 'Ballroom'],
}

/** Opponents in turn order, starting from the player to the local player's left. */
const players = ['Alice', 'Bob', 'Carol']
const [SUSPECT, WEAPON, ROOM] = ['Miss Scarlett', 'Candlestick', 'Kitchen']

const run = (overrides: Partial<Parameters<typeof getAssistantUpdates>[0]> = {}) =>
    getAssistantUpdates({
        players,
        whoAsked: MYSELF,
        whoAnswered: NOBODY,
        suspectAsked: SUSPECT,
        weaponAsked: WEAPON,
        roomAsked: ROOM,
        gameBoard: initializeBoard(board, players),
        forceAssistantUpdate: false,
        ...overrides,
    })

const withCell = (gameBoard: GameBoardRow[], item: string, playerIndex: number, icon: BoardIcon, badge = 0) =>
    gameBoard.map((row) =>
        row.item === item
            ? { ...row, values: row.values.map((value, i) => (i === playerIndex ? { icon, badge } : value)) }
            : row
    )

const names = (payload: { playerIndex: number }[]) => payload.map((p) => players[p.playerIndex])

describe('getAssistantUpdates', () => {
    it('returns nothing when there are no opponents', () => {
        expect(run({ players: [] })).toEqual([])
    })

    it('returns nothing when the responder is unknown', () => {
        expect(run({ whoAnswered: 'Dave' })).toEqual([])
        expect(run({ whoAsked: 'Dave', whoAnswered: MYSELF })).toEqual([])
    })

    it('rules out every opponent when the local player asks and nobody answers', () => {
        const payload = run()
        expect(payload).toHaveLength(9)
        expect(payload.every((p) => p.value === BoardIcon.CROSS)).toBe(true)
        expect(new Set(payload.map((p) => p.item))).toEqual(new Set([SUSPECT, WEAPON, ROOM]))
    })

    it('rules out the opponents before the responder when the local player asks', () => {
        const payload = run({ whoAnswered: 'Carol' })

        const crosses = payload.filter((p) => p.value === BoardIcon.CROSS)
        expect(names(crosses)).toEqual(['Alice', 'Bob', 'Alice', 'Bob', 'Alice', 'Bob'])

        const maybes = payload.filter((p) => p.value === BoardIcon.MAYBE)
        expect(maybes).toHaveLength(3)
        expect(maybes.every((p) => p.playerIndex === 2 && p.badge === 1)).toBe(true)
    })

    it('rules out the asker and everyone questioned before the local player', () => {
        const payload = run({ whoAsked: 'Alice', whoAnswered: MYSELF })

        expect(payload).toHaveLength(9)
        expect(payload.every((p) => p.value === BoardIcon.CROSS)).toBe(true)
        expect(new Set(names(payload))).toEqual(new Set(['Alice', 'Bob', 'Carol']))
    })

    it('rules out only the asker when nobody else was questioned before the local player', () => {
        // Carol sits immediately before the local player in the turn order, so nobody passed.
        const payload = run({ whoAsked: 'Carol', whoAnswered: MYSELF })

        expect(payload).toHaveLength(3)
        expect(payload.every((p) => p.value === BoardIcon.CROSS && players[p.playerIndex] === 'Carol')).toBe(true)
    })

    it('rules out everyone but the asker when another player asks and nobody answers', () => {
        const payload = run({ whoAsked: 'Alice', whoAnswered: NOBODY })

        expect(payload).toHaveLength(6)
        expect(names(payload)).not.toContain('Alice')
        expect(new Set(names(payload))).toEqual(new Set(['Bob', 'Carol']))
    })

    it('rules out only the opponents between the asker and the responder', () => {
        const payload = run({ whoAsked: 'Alice', whoAnswered: 'Carol' })

        const crosses = payload.filter((p) => p.value === BoardIcon.CROSS)
        expect(names(crosses)).toEqual(['Bob', 'Bob', 'Bob'])

        const maybes = payload.filter((p) => p.value === BoardIcon.MAYBE)
        expect(maybes).toHaveLength(3)
        expect(maybes.every((p) => p.playerIndex === 2)).toBe(true)
    })

    it('skips locked rows', () => {
        const gameBoard = initializeBoard(board, players).map((row) =>
            row.item === WEAPON ? { ...row, locked: true } : row
        )

        const payload = run({ gameBoard })

        expect(payload.some((p) => p.item === WEAPON)).toBe(false)
        expect(payload.filter((p) => p.item === SUSPECT)).toHaveLength(3)
    })

    it('does not overwrite existing marks unless forced', () => {
        const gameBoard = withCell(initializeBoard(board, players), SUSPECT, 0, BoardIcon.CHECK)

        const kept = run({ gameBoard })
        expect(
            kept
                .filter((p) => p.item === SUSPECT)
                .map((p) => p.playerIndex)
                .sort()
        ).toEqual([1, 2])

        const forced = run({ gameBoard, forceAssistantUpdate: true })
        expect(
            forced
                .filter((p) => p.item === SUSPECT)
                .map((p) => p.playerIndex)
                .sort()
        ).toEqual([0, 1, 2])
    })

    it('keeps incrementing the badge of a repeated "maybe"', () => {
        const gameBoard = withCell(initializeBoard(board, players), SUSPECT, 2, BoardIcon.RESET, 4)

        const payload = run({ whoAnswered: 'Carol', gameBoard })
        const suspect = payload.find((p) => p.item === SUSPECT && p.playerIndex === 2)

        expect(suspect?.value).toBe(BoardIcon.MAYBE)
        expect(suspect?.badge).toBe(5)
    })

    it('deduces the last remaining card as confirmed', () => {
        let gameBoard = initializeBoard(board, players)
        gameBoard = withCell(gameBoard, WEAPON, 2, BoardIcon.CROSS)
        gameBoard = withCell(gameBoard, ROOM, 2, BoardIcon.CROSS)

        const payload = run({ whoAnswered: 'Carol', gameBoard })
        const suspect = payload.find((p) => p.item === SUSPECT && p.playerIndex === 2)

        expect(suspect?.value).toBe(BoardIcon.CHECK)
        expect(suspect?.badge).toBe(0)
        expect(suspect?.autocomplete).toBe(true)
    })

    it('does not deduce a card when more than one option is still possible', () => {
        const gameBoard = withCell(initializeBoard(board, players), WEAPON, 2, BoardIcon.CROSS)

        const payload = run({ whoAnswered: 'Carol', gameBoard })
        const suspect = payload.find((p) => p.item === SUSPECT && p.playerIndex === 2)

        expect(suspect?.value).toBe(BoardIcon.MAYBE)
        expect(suspect?.autocomplete).toBe(false)
    })
})
