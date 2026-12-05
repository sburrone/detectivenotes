import { Stack, Typography } from '@mui/material'
import { useIntl } from 'react-intl'
import { CustomModal } from '../../components/CustomModal.tsx'
import { Button } from '../../components/CustomButtons.tsx'
import SetupBoardElement from '../../components/SetupBoardElement.tsx'
import { useBoardInstall } from '../../hooks/useBoardInstall.ts'
import { Board } from '../../types.ts'

const InstallBoardPrompt = () => {
    const { formatMessage } = useIntl()
    const { board, open, install, dismiss } = useBoardInstall()

    if (!board) return null

    const previewBoard: Board = { ...board, id: -1 }

    return (
        <CustomModal
            open={open}
            setOpen={(open) => {
                if (!open) dismiss()
            }}
            title={formatMessage({ id: 'customBoards.installTitle' })}
            color={'secondary'}
        >
            <Stack spacing={2}>
                <Typography>
                    {formatMessage({ id: 'customBoards.installDescription' }, { name: board.name })}
                </Typography>
                <SetupBoardElement
                    board={previewBoard}
                    onClick={install}
                    actionLabel={formatMessage({ id: 'customBoards.installSave' })}
                    style={{ width: '100%', margin: 0, marginBlockStart: 12 }}
                />
                <Stack direction={'row'} justifyContent={'flex-end'}>
                    <Button variant={'text'} onClick={dismiss}>
                        {formatMessage({ id: 'customBoards.installDismiss' })}
                    </Button>
                </Stack>
            </Stack>
        </CustomModal>
    )
}

export default InstallBoardPrompt
