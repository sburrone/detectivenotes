import { create } from 'zustand/react'
import { devtools, persist } from 'zustand/middleware'
import { Board } from '../types.ts'

export type BoardInput = Omit<Board, 'id'>

export interface CustomBoardsStore {
    boards: Board[]
    addBoard: (board: BoardInput) => Board
    removeBoard: (id: number) => void
}

/**
 * Custom boards use negative ids so they can never clash with the bundled boards,
 * which use non-negative ids.
 */
const getNextBoardId = (boards: Board[]) => boards.reduce((lowest, board) => Math.min(lowest, board.id), 0) - 1

export const useCustomBoardsStore = create<CustomBoardsStore>()(
    devtools(
        persist(
            (set, get) => ({
                boards: [],
                addBoard: (board) => {
                    const newBoard: Board = { ...board, id: getNextBoardId(get().boards) }
                    set((state) => ({ boards: [...state.boards, newBoard] }))
                    return newBoard
                },
                removeBoard: (id) =>
                    set((state) => ({
                        boards: state.boards.filter((board) => board.id !== id),
                    })),
            }),
            {
                name: 'customBoards',
            }
        )
    )
)
