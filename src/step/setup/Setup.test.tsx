import { describe, expect, it, vi } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'
import { Step } from '../../types.ts'
import { useGameStore } from '../../store/useGameStore.ts'
import Setup from './Setup.tsx'
import { renderWithProviders } from '../../test/render.tsx'

/** Walks the wizard up to the last step, picking the first board and three players. */
const goToAdvancedStep = (setStep: (step: Step) => void) => {
    renderWithProviders(<Setup setStep={setStep} />)

    fireEvent.click(screen.getAllByRole('button', { name: 'Use this' })[0])
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))

    const nameFields = screen.getAllByRole('textbox')
    expect(nameFields).toHaveLength(3)
    ;['Alice', 'Bob', 'Carol'].forEach((name, index) =>
        fireEvent.change(nameFields[index], { target: { value: name } })
    )
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
}

describe('Setup', () => {
    it('finishes the setup when the optional advanced step is skipped', () => {
        const setStep = vi.fn()
        goToAdvancedStep(setStep)

        fireEvent.click(screen.getByRole('button', { name: 'Skip' }))

        expect(setStep).toHaveBeenCalledWith(Step.GAME)
    })

    it('starts the game with the chosen public cards locked', () => {
        const setStep = vi.fn()
        goToAdvancedStep(setStep)

        fireEvent.click(screen.getByText('Public'))
        fireEvent.click(screen.getByRole('checkbox', { name: 'Miss Scarlett' }))
        fireEvent.click(screen.getByRole('checkbox', { name: 'Professor Plum' }))
        fireEvent.click(screen.getByRole('button', { name: 'Finish' }))

        expect(setStep).toHaveBeenCalledWith(Step.GAME)
        const gameBoard = useGameStore.getState().gameBoard!
        expect(gameBoard.find((r) => r.item === 'Miss Scarlett')?.locked).toBe(true)
        expect(gameBoard.find((r) => r.item === 'Professor Plum')?.locked).toBe(true)
        expect(gameBoard.find((r) => r.item === 'Kitchen')?.locked).toBe(false)
    })
})
