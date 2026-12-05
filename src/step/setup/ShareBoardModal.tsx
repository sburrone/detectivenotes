import { Box, Stack, TextField, Typography, useTheme } from '@mui/material'
import { useIntl } from 'react-intl'
import QRCode from 'react-qr-code'
import { Check, ContentCopy, Share } from '@mui/icons-material'
import { CustomModal } from '../../components/CustomModal.tsx'
import { Button } from '../../components/CustomButtons.tsx'
import { Board } from '../../types.ts'
import { useBoardSharing } from '../../hooks/useBoardSharing.ts'

interface IShareBoardModalProps {
    board: Board
    open: boolean
    setOpen: (open: boolean) => void
}

// A QR code can hold at most 2,953 bytes at the lowest error correction level.
const QR_CODE_MAX_BYTES = 2_900

const ShareBoardModal = ({ board, open, setOpen }: IShareBoardModalProps) => {
    const { formatMessage } = useIntl()
    const theme = useTheme()
    const { shareUrl, canShare, copyLink, share, copied } = useBoardSharing(board)
    const qrCodeTooLarge = new TextEncoder().encode(shareUrl).length > QR_CODE_MAX_BYTES

    return (
        <CustomModal
            open={open}
            setOpen={setOpen}
            title={formatMessage({ id: 'customBoards.shareTitle' })}
            color={'tertiary'}
        >
            <Stack spacing={2} sx={{ alignItems: 'center' }}>
                <Typography>{formatMessage({ id: 'customBoards.shareDescription' }, { name: board.name })}</Typography>
                {qrCodeTooLarge ? (
                    <Typography color={'error'}>{formatMessage({ id: 'customBoards.qrTooLarge' })}</Typography>
                ) : (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            padding: 4,
                            backgroundColor: 'text.primary',
                            width: 'fit-content',
                        }}
                    >
                        <QRCode
                            value={shareUrl}
                            size={220}
                            level={'L'}
                            fgColor={theme.palette.background.paper}
                            bgColor={theme.palette.text.primary}
                        />
                    </Box>
                )}
                <TextField
                    fullWidth
                    label={formatMessage({ id: 'customBoards.shareLink' })}
                    value={shareUrl}
                    slotProps={{ input: { readOnly: true } }}
                    onFocus={(event) => event.currentTarget.select()}
                />
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
                    <Button
                        variant={'elevated'}
                        startIcon={copied ? <Check /> : <ContentCopy />}
                        onClick={() => void copyLink()}
                    >
                        {formatMessage({ id: copied ? 'customBoards.copied' : 'customBoards.copyLink' })}
                    </Button>
                    {canShare && (
                        <Button
                            variant={'tonal'}
                            startIcon={<Share />}
                            onClick={() =>
                                void share(
                                    board.name,
                                    formatMessage({ id: 'customBoards.shareText' }, { name: board.name })
                                )
                            }
                        >
                            {formatMessage({ id: 'customBoards.share' })}
                        </Button>
                    )}
                </Stack>
            </Stack>
        </CustomModal>
    )
}

export default ShareBoardModal
