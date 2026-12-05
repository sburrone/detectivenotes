import { BoardIcon, GameBoardRow, UpdateItemPayload } from '../../types.ts'

export const MYSELF = '%myself%'
export const NOBODY = '%nobody%'

export interface IAssistantUpdateInput {
    /** The opponents in turn order, starting from the player to the local player's left. */
    players: string[]
    whoAsked: string
    whoAnswered: string
    suspectAsked: string
    weaponAsked: string
    roomAsked: string
    gameBoard?: GameBoardRow[]
    /** Allow the assistant to overwrite cells that already contain a mark. */
    forceAssistantUpdate: boolean
}

/**
 * Works out the list of cells to update after a suggestion was made.
 *
 * `players` follows the order of play (the local player is not part of it), which is what lets us
 * work out who was questioned before the suggestion was answered.
 */
export const getAssistantUpdates = ({
    players,
    whoAsked,
    whoAnswered,
    suspectAsked,
    weaponAsked,
    roomAsked,
    gameBoard,
    forceAssistantUpdate,
}: IAssistantUpdateInput): UpdateItemPayload[] => {
    if (players.length === 0) return []

    let playersToUpdate: string[] = []

    if (whoAsked === MYSELF) {
        // The local player asked: everyone questioned before the responder must have passed.
        if (whoAnswered === NOBODY) {
            playersToUpdate = [...players]
        } else {
            const answeredIndex = players.indexOf(whoAnswered)
            if (answeredIndex === -1) return []
            playersToUpdate = players.slice(0, answeredIndex)
        }
    } else if (whoAnswered === MYSELF) {
        // Another player asked and the local player answered. The asker and every opponent
        // questioned after them (up to the local player) can be ruled out.
        const askedIndex = players.indexOf(whoAsked)
        if (askedIndex === -1) return []
        playersToUpdate = players.slice(askedIndex)
    } else {
        const askedIndex = players.indexOf(whoAsked)
        if (askedIndex === -1) return []

        if (whoAnswered === NOBODY) {
            playersToUpdate = players.filter((p) => p !== whoAsked)
        } else {
            const answeredIndex = players.indexOf(whoAnswered)
            if (answeredIndex === -1) return []

            // Everyone strictly between the asker and the answerer, following the turn order.
            const n = players.length
            const result: string[] = []

            let i = (askedIndex + 1) % n
            while (i !== answeredIndex) {
                result.push(players[i])
                i = (i + 1) % n
                if (i === askedIndex) break
            }

            playersToUpdate = result
        }
    }

    const guesses = [suspectAsked, weaponAsked, roomAsked]
    const payload: UpdateItemPayload[] = []

    guesses.forEach((guess) => {
        const row = gameBoard?.find((row) => row.item === guess)
        if (row?.locked) return

        playersToUpdate.forEach((player) => {
            const playerIndex = players.indexOf(player)
            const badge = row?.values[playerIndex]?.badge ?? 0
            const icon = row?.values[playerIndex]?.icon ?? BoardIcon.RESET
            if (icon === BoardIcon.RESET || forceAssistantUpdate) {
                payload.push({ item: guess, playerIndex, value: BoardIcon.CROSS, badge, autocomplete: false })
            }
        })

        const whoAnsweredIndex = players.indexOf(whoAnswered)
        if (whoAnsweredIndex !== -1) {
            const badge = row?.values[whoAnsweredIndex]?.badge ?? 0
            const icon = row?.values[whoAnsweredIndex]?.icon
            if (icon !== BoardIcon.CROSS && icon !== BoardIcon.CHECK) {
                // If the answerer already has crosses on every other guessed card, this one must be theirs.
                const guessedRows = gameBoard?.filter((row) => guesses.includes(row.item))
                const crossedRows = guessedRows?.filter(
                    (row) => row?.values[whoAnsweredIndex]?.icon === BoardIcon.CROSS
                )
                const onlyOption =
                    crossedRows?.length === (guessedRows?.length ?? 0) - 1 &&
                    !crossedRows?.find((row) => row.item === guess)
                payload.push({
                    item: guess,
                    playerIndex: whoAnsweredIndex,
                    value: onlyOption ? BoardIcon.CHECK : BoardIcon.MAYBE,
                    badge: onlyOption ? 0 : badge + 1,
                    autocomplete: onlyOption,
                })
            }
        }
    })

    return payload
}
