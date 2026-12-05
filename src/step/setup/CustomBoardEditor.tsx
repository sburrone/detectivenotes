import { ChangeEvent, useState } from 'react'
import { Stack, TextField, Typography } from '@mui/material'
import { useIntl } from 'react-intl'
import { CustomModal } from '../../components/CustomModal.tsx'
import { Button } from '../../components/CustomButtons.tsx'
import { useCustomBoardsStore } from '../../store/useCustomBoardsStore.ts'
import { CUSTOM_BOARD_MAX_ITEMS, CUSTOM_BOARD_MAX_PLAYERS, CUSTOM_BOARD_MIN_PLAYERS } from '../../customBoards.ts'
import { Item } from '../../types.ts'

const itemLabelKeys: Record<Item, string> = {
    [Item.SUSPECT]: 'suspects',
    [Item.WEAPON]: 'weapons',
    [Item.ROOM]: 'rooms',
}

interface ICustomBoardEditorProps {
    open: boolean
    setOpen: (open: boolean) => void
}

const splitItems = (value: string) =>
    value
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean)

const CustomBoardEditor = ({ open, setOpen }: ICustomBoardEditorProps) => {
    const { formatMessage } = useIntl()
    const addBoard = useCustomBoardsStore((state) => state.addBoard)

    const [name, setName] = useState('')
    const [minPlayers, setMinPlayers] = useState(String(CUSTOM_BOARD_MIN_PLAYERS))
    const [maxPlayers, setMaxPlayers] = useState(String(CUSTOM_BOARD_MAX_PLAYERS))
    const [characters, setCharacters] = useState('')
    const [weapons, setWeapons] = useState('')
    const [rooms, setRooms] = useState('')

    const characterItems = splitItems(characters)
    const weaponItems = splitItems(weapons)
    const roomItems = splitItems(rooms)

    const minPlayersNumber = Number(minPlayers)
    const maxPlayersNumber = Number(maxPlayers)
    const playerRangeValid =
        Number.isInteger(minPlayersNumber) &&
        Number.isInteger(maxPlayersNumber) &&
        minPlayersNumber >= CUSTOM_BOARD_MIN_PLAYERS &&
        maxPlayersNumber <= CUSTOM_BOARD_MAX_PLAYERS
    const playerOrderValid = minPlayersNumber <= maxPlayersNumber
    const playerError = !playerRangeValid
        ? formatMessage(
              { id: 'customBoards.error.playerRange' },
              { min: CUSTOM_BOARD_MIN_PLAYERS, max: CUSTOM_BOARD_MAX_PLAYERS }
          )
        : !playerOrderValid
          ? formatMessage({ id: 'customBoards.error.playerOrder' })
          : undefined

    const itemsValid = [characterItems, weaponItems, roomItems].every(
        (items) => items.length >= 1 && items.length <= CUSTOM_BOARD_MAX_ITEMS
    )
    const isValid = !!name.trim() && playerRangeValid && playerOrderValid && itemsValid

    const getItemsHelperText = (items: string[]) => {
        if (items.length === 0) return formatMessage({ id: 'customBoards.error.atLeastOne' })
        if (items.length > CUSTOM_BOARD_MAX_ITEMS) {
            return formatMessage({ id: 'customBoards.error.tooMany' }, { max: CUSTOM_BOARD_MAX_ITEMS })
        }

        return formatMessage({ id: 'customBoards.itemsHint' }, { count: items.length, max: CUSTOM_BOARD_MAX_ITEMS })
    }

    const handleSave = () => {
        if (!isValid) return

        addBoard({
            name: name.trim(),
            minPlayers: minPlayersNumber,
            maxPlayers: maxPlayersNumber,
            characters: characterItems,
            weapons: weaponItems,
            rooms: roomItems,
        })
        setOpen(false)
    }

    const itemFields: { item: Item; value: string; setValue: (value: string) => void; items: string[] }[] = [
        { item: Item.SUSPECT, value: characters, setValue: setCharacters, items: characterItems },
        { item: Item.WEAPON, value: weapons, setValue: setWeapons, items: weaponItems },
        { item: Item.ROOM, value: rooms, setValue: setRooms, items: roomItems },
    ]

    return (
        <CustomModal
            open={open}
            setOpen={setOpen}
            title={formatMessage({ id: 'customBoards.addTitle' })}
            color={'primary'}
        >
            <Stack spacing={2}>
                <Typography>{formatMessage({ id: 'customBoards.addDescription' })}</Typography>
                <TextField
                    autoFocus
                    required
                    fullWidth
                    label={formatMessage({ id: 'customBoards.name' })}
                    value={name}
                    error={!!name && !name.trim()}
                    onChange={(event: ChangeEvent<HTMLInputElement>) => setName(event.target.value)}
                />
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                    <TextField
                        required
                        fullWidth
                        type={'number'}
                        label={formatMessage({ id: 'customBoards.minPlayers' })}
                        value={minPlayers}
                        error={!!playerError}
                        helperText={playerError}
                        onChange={(event: ChangeEvent<HTMLInputElement>) => setMinPlayers(event.target.value)}
                        slotProps={{ htmlInput: { min: CUSTOM_BOARD_MIN_PLAYERS, max: CUSTOM_BOARD_MAX_PLAYERS } }}
                    />
                    <TextField
                        required
                        fullWidth
                        type={'number'}
                        label={formatMessage({ id: 'customBoards.maxPlayers' })}
                        value={maxPlayers}
                        error={!!playerError}
                        onChange={(event: ChangeEvent<HTMLInputElement>) => setMaxPlayers(event.target.value)}
                        slotProps={{ htmlInput: { min: CUSTOM_BOARD_MIN_PLAYERS, max: CUSTOM_BOARD_MAX_PLAYERS } }}
                    />
                </Stack>
                {itemFields.map(({ item, value, setValue, items }) => (
                    <TextField
                        key={item}
                        required
                        fullWidth
                        multiline
                        minRows={3}
                        label={formatMessage({ id: itemLabelKeys[item] })}
                        value={value}
                        error={items.length > CUSTOM_BOARD_MAX_ITEMS}
                        helperText={getItemsHelperText(items)}
                        onChange={(event: ChangeEvent<HTMLInputElement>) => setValue(event.target.value)}
                    />
                ))}
                <Stack direction={'row'} justifyContent={'flex-end'} spacing={1}>
                    <Button variant={'text'} onClick={() => setOpen(false)}>
                        {formatMessage({ id: 'cancel' })}
                    </Button>
                    <Button variant={'elevated'} disabled={!isValid} onClick={handleSave}>
                        {formatMessage({ id: 'customBoards.save' })}
                    </Button>
                </Stack>
            </Stack>
        </CustomModal>
    )
}

export default CustomBoardEditor
