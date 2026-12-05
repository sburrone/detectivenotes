import { afterEach, describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { IntlProvider } from 'react-intl'
import { ReactNode } from 'react'
import en from './strings/en.json'
import { useCustomBoardsStore } from './store/useCustomBoardsStore.ts'
import { useBoards } from './useBoards.ts'

const wrapper = ({ children }: { children: ReactNode }) => (
    <IntlProvider locale="en" messages={en}>
        {children}
    </IntlProvider>
)

afterEach(() => useCustomBoardsStore.setState({ boards: [] }))

describe('useBoards', () => {
    it('adds saved custom boards to the bundled boards', () => {
        const { result } = renderHook(() => useBoards(), { wrapper })
        const bundledCount = result.current.length

        act(() => {
            useCustomBoardsStore.getState().addBoard({
                name: 'My board',
                minPlayers: 2,
                maxPlayers: 6,
                characters: ['Alice'],
                weapons: ['Dagger'],
                rooms: ['Kitchen'],
            })
        })

        expect(result.current).toHaveLength(bundledCount + 1)
        expect(result.current.at(-1)?.name).toBe('My board')
    })
})
