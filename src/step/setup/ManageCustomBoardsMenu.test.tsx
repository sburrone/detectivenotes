import { afterEach, describe, expect, it } from 'vitest'
import { fireEvent, screen } from '@testing-library/react'
import ManageCustomBoardsMenu from './ManageCustomBoardsMenu.tsx'
import { renderWithProviders } from '../../test/render.tsx'
import { useCustomBoardsStore } from '../../store/useCustomBoardsStore.ts'

afterEach(() => useCustomBoardsStore.setState({ boards: [] }))

describe('ManageCustomBoardsMenu', () => {
    it('creates a custom board and adds it to the list', () => {
        renderWithProviders(<ManageCustomBoardsMenu open setOpen={() => {}} />)

        fireEvent.click(screen.getByRole('button', { name: 'Add board' }))

        const textFields = screen.getAllByRole('textbox')
        expect(textFields).toHaveLength(4)
        fireEvent.change(textFields[0], { target: { value: 'My board' } })
        fireEvent.change(textFields[1], { target: { value: 'Alice\nBob' } })
        fireEvent.change(textFields[2], { target: { value: 'Dagger' } })
        fireEvent.change(textFields[3], { target: { value: 'Kitchen' } })
        fireEvent.click(screen.getByRole('button', { name: 'Save board' }))

        expect(useCustomBoardsStore.getState().boards).toHaveLength(1)
        expect(useCustomBoardsStore.getState().boards[0]).toMatchObject({
            name: 'My board',
            minPlayers: 2,
            maxPlayers: 6,
            characters: ['Alice', 'Bob'],
            weapons: ['Dagger'],
            rooms: ['Kitchen'],
        })
        expect(screen.getByText('My board')).toBeTruthy()
    })

    it('asks for confirmation before deleting a board', () => {
        useCustomBoardsStore.getState().addBoard({
            name: 'My board',
            minPlayers: 2,
            maxPlayers: 6,
            characters: ['Alice'],
            weapons: ['Dagger'],
            rooms: ['Kitchen'],
        })

        renderWithProviders(<ManageCustomBoardsMenu open setOpen={() => {}} />)
        fireEvent.click(screen.getByRole('button', { name: 'Delete My board' }))

        expect(useCustomBoardsStore.getState().boards).toHaveLength(1)

        fireEvent.click(screen.getByRole('button', { name: 'Delete' }))

        expect(useCustomBoardsStore.getState().boards).toEqual([])
    })
})
