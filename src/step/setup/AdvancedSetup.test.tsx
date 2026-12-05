import { describe, expect, it, vi } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'
import { AdvancedCard, Board } from '../../types.ts'
import AdvancedSetup from './AdvancedSetup.tsx'
import { renderWithProviders } from '../../test/render.tsx'

const board: Board = {
    id: 0,
    name: 'Classic',
    minPlayers: 3,
    characters: ['Miss Scarlett', 'Professor Plum'],
    weapons: ['Candlestick', 'Dagger'],
    rooms: ['Kitchen', 'Ballroom'],
}

const baseProps = {
    players: ['Alice', 'Bob', 'Carol'],
    numCards: 18,
    numEach: 4,
    numLeftover: 2,
    numPlayers: 4,
    board,
    assignedCards: [0, 0, 0],
    setAssignedCards: vi.fn(),
    choice: AdvancedCard.PUBLIC,
    setChoice: vi.fn(),
    numToAssign: 0,
    publicCards: [] as string[],
    setPublicCards: vi.fn(),
}

describe('AdvancedSetup', () => {
    it('shows the cards that are already public as checked', () => {
        renderWithProviders(<AdvancedSetup {...baseProps} publicCards={['Miss Scarlett']} />)

        expect((screen.getByRole('checkbox', { name: 'Miss Scarlett' }) as HTMLInputElement).checked).toBe(true)
        expect((screen.getByRole('checkbox', { name: 'Professor Plum' }) as HTMLInputElement).checked).toBe(false)
    })

    it('adds a card to the public cards when it is selected', () => {
        const setPublicCards = vi.fn()
        renderWithProviders(<AdvancedSetup {...baseProps} setPublicCards={setPublicCards} />)

        fireEvent.click(screen.getByRole('checkbox', { name: 'Candlestick' }))

        expect(setPublicCards).toHaveBeenCalledTimes(1)
    })

    it('shows how many cards are left to assign', () => {
        renderWithProviders(
            <AdvancedSetup {...baseProps} choice={AdvancedCard.ASSIGN} numLeftover={3} numToAssign={1} />
        )

        expect(screen.getByText(/cards to assign/i).textContent).toBe('Cards to assign: 2')
    })
})
