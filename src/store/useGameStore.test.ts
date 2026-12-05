import { beforeEach, describe, expect, it } from 'vitest'
import { Board, BoardIcon, UpdateItemPayload } from '../types.ts'
import { initializeBoard } from '../utils.tsx'
import { blankGame, useGameStore } from './useGameStore.ts'

const board: Board = {
    id: 1,
    name: 'Test Board',
    minPlayers: 2,
    characters: ['Miss Scarlett', 'Colonel Mustard'],
    weapons: ['Candlestick', 'Dagger'],
    rooms: ['Kitchen', 'Ballroom'],
}

const players = ['Alice', 'Bob']

const resetGame = () => {
    useGameStore.setState({
        ...blankGame,
        players,
        board,
        locked: false,
        gameBoard: initializeBoard(board, players),
    })
    useGameStore.temporal.getState().clear()
}

const update = (payload: UpdateItemPayload | UpdateItemPayload[]) => useGameStore.getState().updateItem(payload)

const row = (item: string) => useGameStore.getState().gameBoard!.find((r) => r.item === item)!
const cell = (item: string, playerIndex: number) => row(item).values[playerIndex]

beforeEach(resetGame)

describe('updateItem', () => {
    it('writes the icon and badge to a single cell', () => {
        update({ item: 'Candlestick', playerIndex: 0, value: BoardIcon.MAYBE, badge: 2, autocomplete: false })

        expect(cell('Candlestick', 0)).toEqual({ icon: BoardIcon.MAYBE, badge: 2 })
        expect(cell('Candlestick', 1)).toEqual({ icon: BoardIcon.RESET, badge: 0 })
    })

    it('applies an array payload atomically', () => {
        update([
            { item: 'Dagger', playerIndex: 0, value: BoardIcon.CROSS, badge: 0, autocomplete: false },
            { item: 'Kitchen', playerIndex: 1, value: BoardIcon.CHECK, badge: 0, autocomplete: false },
        ])

        expect(cell('Dagger', 0).icon).toBe(BoardIcon.CROSS)
        expect(cell('Kitchen', 1).icon).toBe(BoardIcon.CHECK)
    })

    it('does not mutate the previous state', () => {
        const before = useGameStore.getState().gameBoard

        update({ item: 'Candlestick', playerIndex: 0, value: BoardIcon.CHECK, badge: 0, autocomplete: false })

        expect(useGameStore.getState().gameBoard).not.toBe(before)
        expect(before!.find((r) => r.item === 'Candlestick')!.values[0]).toEqual({
            icon: BoardIcon.RESET,
            badge: 0,
        })
    })

    it('ignores unknown items', () => {
        expect(() =>
            update({ item: 'Nonexistent', playerIndex: 0, value: BoardIcon.CHECK, badge: 0, autocomplete: false })
        ).not.toThrow()
        expect(useGameStore.getState().gameBoard!.some((r) => r.item === 'Nonexistent')).toBe(false)
    })

    describe('autocomplete', () => {
        it('crosses out every other player when a card is confirmed', () => {
            update({ item: 'Dagger', playerIndex: 1, value: BoardIcon.CHECK, badge: 0, autocomplete: true })

            expect(cell('Dagger', 1)).toEqual({ icon: BoardIcon.CHECK, badge: 0 })
            expect(cell('Dagger', 0)).toEqual({ icon: BoardIcon.CROSS, badge: 0 })
        })

        it('keeps the badges of the crossed out cells', () => {
            update({ item: 'Dagger', playerIndex: 0, value: BoardIcon.MAYBE, badge: 3, autocomplete: false })
            update({ item: 'Dagger', playerIndex: 1, value: BoardIcon.CHECK, badge: 0, autocomplete: true })

            expect(cell('Dagger', 0)).toEqual({ icon: BoardIcon.CROSS, badge: 3 })
        })

        it('does not touch the other players when disabled', () => {
            update({ item: 'Dagger', playerIndex: 1, value: BoardIcon.CHECK, badge: 0, autocomplete: false })

            expect(cell('Dagger', 0).icon).toBe(BoardIcon.RESET)
        })

        it('is not triggered by any icon other than a check', () => {
            update({ item: 'Dagger', playerIndex: 1, value: BoardIcon.CROSS, badge: 0, autocomplete: true })

            expect(cell('Dagger', 0).icon).toBe(BoardIcon.RESET)
        })
    })
})

describe('lockItem', () => {
    it('toggles the locked flag of the given item', () => {
        useGameStore.getState().lockItem('Dagger')
        expect(row('Dagger').locked).toBe(true)
        expect(row('Kitchen').locked).toBe(false)

        useGameStore.getState().lockItem('Dagger')
        expect(row('Dagger').locked).toBe(false)
    })

    it('accepts several items at once', () => {
        useGameStore.getState().lockItem(['Dagger', 'Kitchen'])
        expect(row('Dagger').locked).toBe(true)
        expect(row('Kitchen').locked).toBe(true)
    })
})

describe('updateGameBoardRow', () => {
    it('persists the updated row', () => {
        const updated = { ...row('Dagger'), locked: true, values: [{ icon: BoardIcon.CHECK, badge: 0 }, cell('Dagger', 1)] }

        useGameStore.getState().updateGameBoardRow(updated)

        expect(row('Dagger')).toEqual(updated)
    })

    it('leaves the other rows alone', () => {
        const updated = { ...row('Dagger'), locked: true }

        useGameStore.getState().updateGameBoardRow(updated)

        expect(row('Kitchen')).toEqual(initializeBoard(board, players).find((r) => r.item === 'Kitchen'))
    })
})
