import { useState } from 'react'
import { Stack, TextField, Typography } from '@mui/material'
import { useIntl } from 'react-intl'
import { CustomModal } from '../../components/CustomModal.tsx'
import { Button } from '../../components/CustomButtons.tsx'
import { parseBoardImport } from '../../customBoards.ts'
import { useCustomBoardsStore } from '../../store/useCustomBoardsStore.ts'

interface IImportBoardModalProps {
    open: boolean
    setOpen: (open: boolean) => void
}

const ImportBoardModal = ({ open, setOpen }: IImportBoardModalProps) => {
    const { formatMessage } = useIntl()
    const addBoard = useCustomBoardsStore((state) => state.addBoard)

    const [value, setValue] = useState('')
    const [invalid, setInvalid] = useState(false)

    const handleImport = () => {
        const board = parseBoardImport(value)
        if (!board) {
            setInvalid(true)
            return
        }

        addBoard(board)
        setOpen(false)
    }

    return (
        <CustomModal
            open={open}
            setOpen={setOpen}
            title={formatMessage({ id: 'customBoards.importTitle' })}
            color={'secondary'}
        >
            <Stack spacing={2}>
                <Typography>{formatMessage({ id: 'customBoards.importDescription' })}</Typography>
                <TextField
                    autoFocus
                    fullWidth
                    multiline
                    minRows={3}
                    label={formatMessage({ id: 'customBoards.importPlaceholder' })}
                    value={value}
                    error={invalid}
                    helperText={invalid ? formatMessage({ id: 'customBoards.importInvalid' }) : undefined}
                    onChange={(event) => {
                        setValue(event.target.value)
                        setInvalid(false)
                    }}
                />
                <Stack direction={'row'} justifyContent={'flex-end'} spacing={1}>
                    <Button variant={'text'} onClick={() => setOpen(false)}>
                        {formatMessage({ id: 'cancel' })}
                    </Button>
                    <Button variant={'elevated'} disabled={!value.trim()} onClick={handleImport}>
                        {formatMessage({ id: 'customBoards.import' })}
                    </Button>
                </Stack>
            </Stack>
        </CustomModal>
    )
}

export default ImportBoardModal
