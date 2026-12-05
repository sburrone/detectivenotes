import { useState } from 'react'
import { List, ListItem, ListItemText, Stack, Typography } from '@mui/material'
import { Add, Delete, FileDownload, Share } from '@mui/icons-material'
import { useIntl } from 'react-intl'
import { CustomModal } from '../../components/CustomModal.tsx'
import { Button, IconButton } from '../../components/CustomButtons.tsx'
import { Board } from '../../types.ts'
import { useCustomBoardsStore } from '../../store/useCustomBoardsStore.ts'
import CustomBoardEditor from './CustomBoardEditor.tsx'
import ImportBoardModal from './ImportBoardModal.tsx'
import ShareBoardModal from './ShareBoardModal.tsx'

interface IManageCustomBoardsMenuProps {
    open: boolean
    setOpen: (open: boolean) => void
}

const ManageCustomBoardsMenu = ({ open, setOpen }: IManageCustomBoardsMenuProps) => {
    const { formatMessage } = useIntl()
    const boards = useCustomBoardsStore((state) => state.boards)
    const removeBoard = useCustomBoardsStore((state) => state.removeBoard)

    const [editorOpen, setEditorOpen] = useState(false)
    const [importOpen, setImportOpen] = useState(false)
    const [boardToShare, setBoardToShare] = useState<Board>()
    const [boardToDelete, setBoardToDelete] = useState<Board>()

    const handleDelete = () => {
        if (!boardToDelete) return

        removeBoard(boardToDelete.id)
        setBoardToDelete(undefined)
    }

    return (
        <>
            <CustomModal
                open={open}
                setOpen={setOpen}
                title={formatMessage({ id: 'customBoards.manageTitle' })}
                color={'primary'}
            >
                <Stack spacing={2}>
                    <Typography>{formatMessage({ id: 'customBoards.manageDescription' })}</Typography>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                        <Button variant={'elevated'} startIcon={<Add />} onClick={() => setEditorOpen(true)}>
                            {formatMessage({ id: 'customBoards.add' })}
                        </Button>
                        <Button variant={'tonal'} startIcon={<FileDownload />} onClick={() => setImportOpen(true)}>
                            {formatMessage({ id: 'customBoards.import' })}
                        </Button>
                    </Stack>
                    {boards.length === 0 ? (
                        <Typography align={'center'} sx={{ padding: '1em 0' }}>
                            {formatMessage({ id: 'customBoards.none' })}
                        </Typography>
                    ) : (
                        <List disablePadding>
                            {boards.map((board) => (
                                <ListItem
                                    key={board.id}
                                    divider
                                    secondaryAction={
                                        <Stack direction={'row'} spacing={1}>
                                            <IconButton
                                                sx={{ width: '40px', height: '40px' }}
                                                size={'small'}
                                                aria-label={formatMessage(
                                                    { id: 'customBoards.shareBoard' },
                                                    { name: board.name }
                                                )}
                                                onClick={() => setBoardToShare(board)}
                                            >
                                                <Share sx={{ width: '20px', height: '20px' }} />
                                            </IconButton>
                                            <IconButton
                                                sx={{ width: '40px', height: '40px' }}
                                                aria-label={formatMessage(
                                                    { id: 'customBoards.deleteBoard' },
                                                    { name: board.name }
                                                )}
                                                onClick={() => setBoardToDelete(board)}
                                            >
                                                <Delete sx={{ width: '20px', height: '20px' }} />
                                            </IconButton>
                                        </Stack>
                                    }
                                >
                                    <ListItemText
                                        primary={board.name}
                                        secondary={formatMessage(
                                            { id: 'customBoards.boardSummary' },
                                            {
                                                min: board.minPlayers,
                                                max: board.maxPlayers ?? 6,
                                                characters: board.characters.length,
                                                weapons: board.weapons.length,
                                                rooms: board.rooms.length,
                                            }
                                        )}
                                    />
                                </ListItem>
                            ))}
                        </List>
                    )}
                </Stack>
            </CustomModal>

            {editorOpen && <CustomBoardEditor open={editorOpen} setOpen={setEditorOpen} />}
            {importOpen && <ImportBoardModal open={importOpen} setOpen={setImportOpen} />}
            {boardToShare && (
                <ShareBoardModal
                    key={boardToShare.id}
                    board={boardToShare}
                    open={!!boardToShare}
                    setOpen={(open) => {
                        if (!open) setBoardToShare(undefined)
                    }}
                />
            )}
            {boardToDelete && (
                <CustomModal
                    open={!!boardToDelete}
                    setOpen={(open) => {
                        if (!open) setBoardToDelete(undefined)
                    }}
                    title={formatMessage({ id: 'customBoards.deleteTitle' })}
                    color={'tertiary'}
                >
                    <Stack spacing={2}>
                        <Typography>
                            {formatMessage({ id: 'customBoards.deleteConfirmation' }, { name: boardToDelete.name })}
                        </Typography>
                        <Stack direction={'row'} justifyContent={'flex-end'} spacing={1}>
                            <Button variant={'text'} onClick={() => setBoardToDelete(undefined)}>
                                {formatMessage({ id: 'cancel' })}
                            </Button>
                            <Button variant={'elevated'} color={'error'} onClick={handleDelete}>
                                {formatMessage({ id: 'customBoards.delete' })}
                            </Button>
                        </Stack>
                    </Stack>
                </CustomModal>
            )}
        </>
    )
}

export default ManageCustomBoardsMenu
