import { CustomModal } from '../../components/CustomModal.tsx'
import { MenuItem, Stack, Typography } from '@mui/material'
import { useIntl } from 'react-intl'
import { useGameStore } from '../../store/useGameStore.ts'
import { CustomSelect } from '../../components/CustomSelect.tsx'
import { useState } from 'react'
import TextWithIcon from '../../components/TextWithIcon.tsx'
import { Check, House, PersonSearch, Swords } from '@nine-thirty-five/material-symbols-react/sharp'
import { Button } from '../../components/CustomButtons.tsx'
import { useSettingsStore } from '../../store/useSettingsStore.ts'
import { getAssistantUpdates } from './assistantLogic.ts'

export interface IAssistantMenuProps {
    open: boolean
    setOpen: (open: boolean) => void
    disableModal?: boolean
}

export const AssistantMenu = ({ open, setOpen, disableModal }: IAssistantMenuProps) => {
    const { players, board, updateItem, gameBoard } = useGameStore()
    const { forceAssistantUpdate } = useSettingsStore()

    const { formatMessage } = useIntl()

    const [whoAsked, setWhoAsked] = useState<string>('')
    const [suspectAsked, setSuspectAsked] = useState<string>('')
    const [weaponAsked, setWeaponAsked] = useState<string>('')
    const [roomAsked, setRoomAsked] = useState<string>('')
    const [whoAnswered, setWhoAnswered] = useState<string>('')

    const handleOpen = (open: boolean) => {
        if (!open) {
            setWeaponAsked('')
            setRoomAsked('')
            setSuspectAsked('')
            setWhoAsked('')
            setWhoAnswered('')
        }
        setOpen(open)
    }

    const assistantUpdate = () => {
        if (!players || players.length === 0) return

        updateItem(
            getAssistantUpdates({
                players,
                whoAsked,
                whoAnswered,
                suspectAsked,
                weaponAsked,
                roomAsked,
                gameBoard,
                forceAssistantUpdate,
            })
        )
        handleOpen(false)
    }

    return (
        <CustomModal
            open={open}
            setOpen={handleOpen}
            title={formatMessage({ id: 'assistant' })}
            color={'tertiary'}
            disabled={disableModal}
            disableClose={disableModal}
        >
            <Stack direction={'column'} spacing={4}>
                <Stack direction={'column'} spacing={1}>
                    <Typography color={'primary'} align={'center'} variant={'h5'}>
                        {formatMessage({ id: 'assistant.whoAsked' })}
                    </Typography>
                    <CustomSelect value={whoAsked} onChange={(e) => setWhoAsked(e.target.value as string)}>
                        <MenuItem value={'%myself%'}>{formatMessage({ id: 'myself' })}</MenuItem>
                        {players?.map((value, key) => (
                            <MenuItem value={value} key={key}>
                                {value}
                            </MenuItem>
                        ))}
                    </CustomSelect>
                </Stack>
                <Stack direction={'column'} spacing={1}>
                    <Typography color={'primary'} align={'center'} variant={'h5'}>
                        {formatMessage({ id: 'assistant.whatAsked' })}
                    </Typography>
                    <TextWithIcon
                        icon={<PersonSearch />}
                        text={formatMessage({ id: 'suspect' })}
                        textProps={{ fontSize: '1.125rem', marginInlineStart: 4 }}
                    />
                    <CustomSelect value={suspectAsked} onChange={(e) => setSuspectAsked(e.target.value as string)}>
                        {board?.characters?.map((value, key) => (
                            <MenuItem value={value} key={key}>
                                {value}
                            </MenuItem>
                        ))}
                    </CustomSelect>
                    <TextWithIcon
                        icon={<Swords />}
                        text={formatMessage({ id: 'weapon' })}
                        textProps={{ fontSize: '1.125rem', marginInlineStart: 4 }}
                    />
                    <CustomSelect value={weaponAsked} onChange={(e) => setWeaponAsked(e.target.value as string)}>
                        {board?.weapons?.map((value, key) => (
                            <MenuItem value={value} key={key}>
                                {value}
                            </MenuItem>
                        ))}
                    </CustomSelect>
                    <TextWithIcon
                        icon={<House />}
                        text={formatMessage({ id: 'room' })}
                        textProps={{ fontSize: '1.125rem', marginInlineStart: 4 }}
                    />
                    <CustomSelect value={roomAsked} onChange={(e) => setRoomAsked(e.target.value as string)}>
                        {board?.rooms?.map((value, key) => (
                            <MenuItem value={value} key={key}>
                                {value}
                            </MenuItem>
                        ))}
                    </CustomSelect>
                </Stack>
                <Stack direction={'column'} spacing={1}>
                    <Typography color={'primary'} align={'center'} variant={'h5'}>
                        {formatMessage({ id: 'assistant.whoAnswered' })}
                    </Typography>
                    <CustomSelect value={whoAnswered} onChange={(e) => setWhoAnswered(e.target.value as string)}>
                        <MenuItem value={'%myself%'}>{formatMessage({ id: 'myself' })}</MenuItem>
                        {players?.map((value, key) => (
                            <MenuItem value={value} key={key}>
                                {value}
                            </MenuItem>
                        ))}
                        <MenuItem value={'%nobody%'}>{formatMessage({ id: 'nobody' })}</MenuItem>
                    </CustomSelect>
                </Stack>
                <Button
                    disabled={
                        !(
                            weaponAsked.length &&
                            suspectAsked.length &&
                            roomAsked.length &&
                            whoAnswered.length &&
                            whoAsked.length
                        )
                    }
                    onClick={() => assistantUpdate()}
                    startIcon={<Check />}
                >
                    {formatMessage({ id: 'confirm' })}
                </Button>
            </Stack>
        </CustomModal>
    )
}
