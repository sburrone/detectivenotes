import { FC, useState } from 'react'
import { Box } from '@mui/material'
import { DashboardCustomize } from '@mui/icons-material'
import { useIntl } from 'react-intl'
import { Board } from '../../types.ts'
import SetupBoardElement from '../../components/SetupBoardElement.tsx'
import { useBoards } from '../../useBoards.ts'
import { Button } from '../../components/CustomButtons.tsx'
import ManageCustomBoardsMenu from './ManageCustomBoardsMenu.tsx'

interface IChooseBoardProps {
    handleChange: (board: Board) => void
    activeBoard: Board | undefined
    boards?: Board[]
}

const ChooseBoard: FC<IChooseBoardProps> = (props) => {
    const { activeBoard, handleChange, boards } = props

    const boardHook = useBoards()
    const { formatMessage } = useIntl()
    const [manageOpen, setManageOpen] = useState(false)

    return (
        <>
            <div
                style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    height: '100%',
                }}
            >
                {(boards || boardHook).map((board, index) => (
                    <SetupBoardElement
                        board={board}
                        key={index}
                        style={{ margin: '1em' }}
                        selected={activeBoard?.id === board.id}
                        onClick={() => {
                            handleChange(board)
                        }}
                    />
                ))}
            </div>
            <Box sx={{ display: 'flex', justifyContent: 'center', margin: '1em' }}>
                <Button variant={'tonal'} startIcon={<DashboardCustomize />} onClick={() => setManageOpen(true)}>
                    {formatMessage({ id: 'customBoards.manage' })}
                </Button>
            </Box>
            <ManageCustomBoardsMenu open={manageOpen} setOpen={setManageOpen} />
        </>
    )
}

export default ChooseBoard
