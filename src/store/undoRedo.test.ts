import { beforeEach, describe, expect, it } from 'vitest'
import { Board, BoardIcon } from '../types.ts'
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

const temporal = () => useGameStore.temporal.getState()
const row = (item: string) => useGameStore.getState().gameBoard!.find((r) => r.item === item)!
const cell = (item: string, playerIndex: number) => row(item).values[playerIndex]

const update = (item: string, playerIndex: number, value: BoardIcon) =>
    useGameStore.getState().updateItem({ item, playerIndex, value, badge: 0, autocomplete: false })

beforeEach(() => {
    useGameStore.setState({
        ...blankGame,
        players,
        board,
        locked: false,
        gameBoard: initializeBoard(board, players),
    })
    temporal().clear()
})

describe('undo / redo', () => {
    it('starts with empty history', () => {
        expect(temporal().pastStates).toHaveLength(0)
        expect(temporal().futureStates).toHaveLength(0)
    })

    it('records one history entry per action', () => {
        update('Candlestick', 0, BoardIcon.CHECK)
        update('Dagger', 1, BoardIcon.CHECK)

        expect(temporal().pastStates).toHaveLength(2)
    })

    it('restores the previous state on undo and re-applies it on redo', () => {
        update('Candlestick', 0, BoardIcon.CHECK)
        expect(cell('Candlestick', 0).icon).toBe(BoardIcon.CHECK)

        temporal().undo()
        expect(cell('Candlestick', 0).icon).toBe(BoardIcon.RESET)
        expect(temporal().futureStates).toHaveLength(1)

        temporal().redo()
        expect(cell('Candlestick', 0).icon).toBe(BoardIcon.CHECK)
        expect(temporal().futureStates).toHaveLength(0)
    })

    it('steps back through several actions', () => {
        update('Candlestick', 0, BoardIcon.CHECK)
        update('Dagger', 0, BoardIcon.MAYBE)

        temporal().undo()
        expect(cell('Dagger', 0).icon).toBe(BoardIcon.RESET)
        expect(cell('Candlestick', 0).icon).toBe(BoardIcon.CHECK)

        temporal().undo()
        expect(cell('Candlestick', 0).icon).toBe(BoardIcon.RESET)
    })

    it('treats a multi-cell update as a single undo step', () => {
        useGameStore.getState().updateItem([
            { item: 'Candlestick', playerIndex: 0, value: BoardIcon.CROSS, badge: 0, autocomplete: false },
            { item: 'Dagger', playerIndex: 0, value: BoardIcon.CROSS, badge: 0, autocomplete: false },
            { item: 'Kitchen', playerIndex: 0, value: BoardIcon.CROSS, badge: 0, autocomplete: false },
        ])

        expect(temporal().pastStates).toHaveLength(1)

        temporal().undo()

        expect(cell('Candlestick', 0).icon).toBe(BoardIcon.RESET)
        expect(cell('Dagger', 0).icon).toBe(BoardIcon.RESET)
        expect(cell('Kitchen', 0).icon).toBe(BoardIcon.RESET)
    })

    it('undoes autocomplete together with the checked cell', () => {
        useGameStore
            .getState()
            .updateItem({ item: 'Dagger', playerIndex: 1, value: BoardIcon.CHECK, badge: 0, autocomplete: true })
        expect(cell('Dagger', 0).icon).toBe(BoardIcon.CROSS)

        temporal().undo()

        expect(cell('Dagger', 0).icon).toBe(BoardIcon.RESET)
        expect(cell('Dagger', 1).icon).toBe(BoardIcon.RESET)
    })

    it('undoes a lock toggle', () => {
        useGameStore.getState().lockItem('Dagger')
        expect(row('Dagger').locked).toBe(true)

        temporal().undo()
        expect(row('Dagger').locked).toBe(false)
    })

    it('drops the redo history as soon as a new action is made', () => {
        update('Candlestick', 0, BoardIcon.CHECK)
        temporal().undo()
        expect(temporal().futureStates).toHaveLength(1)

        update('Dagger', 0, BoardIcon.CHECK)

        expect(temporal().futureStates).toHaveLength(0)
    })

    it('clears both histories', () => {
        update('Candlestick', 0, BoardIcon.CHECK)
        temporal().undo()

        temporal().clear()

        expect(temporal().pastStates).toHaveLength(0)
        expect(temporal().futureStates).toHaveLength(0)
    })
})
