import { Board } from './types.ts'

export const CUSTOM_BOARD_QUERY_PARAM = 'installBoard'
export const CUSTOM_BOARD_DEFAULT_MIN_PLAYERS = 2
export const CUSTOM_BOARD_DEFAULT_MAX_PLAYERS = 6
export const CUSTOM_BOARD_MIN_PLAYERS = 2
export const CUSTOM_BOARD_MAX_PLAYERS = 20
export const CUSTOM_BOARD_MIN_ITEMS = 1
export const CUSTOM_BOARD_MAX_ITEMS = 50

export type SharedBoard = Omit<Board, 'id'>

const encodeBase64Url = (value: string) => {
    const bytes = new TextEncoder().encode(value)
    let binary = ''

    for (const byte of bytes) {
        binary += String.fromCharCode(byte)
    }

    return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
}

const decodeBase64Url = (value: string) => {
    const base64 = value.replaceAll('-', '+').replaceAll('_', '/')
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    const binary = atob(padded)
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0))

    return new TextDecoder().decode(bytes)
}

const normalizeItems = (value: unknown): string[] | undefined => {
    if (!Array.isArray(value)) return undefined

    const items = value
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter(Boolean)

    if (items.length < CUSTOM_BOARD_MIN_ITEMS || items.length > CUSTOM_BOARD_MAX_ITEMS) return undefined

    return items
}

const normalizeBoard = (value: unknown): SharedBoard | undefined => {
    if (!value || typeof value !== 'object') return undefined

    const candidate = value as Record<string, unknown>
    const name = typeof candidate.name === 'string' ? candidate.name.trim() : ''
    const minPlayers = candidate.minPlayers
    const maxPlayers = candidate.maxPlayers ?? CUSTOM_BOARD_MAX_PLAYERS
    const characters = normalizeItems(candidate.characters)
    const weapons = normalizeItems(candidate.weapons)
    const rooms = normalizeItems(candidate.rooms)

    if (!name) return undefined
    if (!Number.isInteger(minPlayers) || !Number.isInteger(maxPlayers)) return undefined
    if ((minPlayers as number) < CUSTOM_BOARD_MIN_PLAYERS || (minPlayers as number) > CUSTOM_BOARD_MAX_PLAYERS) {
        return undefined
    }
    if ((maxPlayers as number) < (minPlayers as number) || (maxPlayers as number) > CUSTOM_BOARD_MAX_PLAYERS) {
        return undefined
    }
    if (!characters || !weapons || !rooms) return undefined

    return {
        name,
        minPlayers: minPlayers as number,
        maxPlayers: maxPlayers as number,
        characters,
        weapons,
        rooms,
    }
}

/** Encodes the shareable part of a board as a URL-safe Base64 string. */
export const encodeBoard = (board: Board | SharedBoard): string => {
    const sharedBoard: SharedBoard = {
        name: board.name,
        minPlayers: board.minPlayers,
        maxPlayers: board.maxPlayers ?? CUSTOM_BOARD_MAX_PLAYERS,
        characters: board.characters,
        weapons: board.weapons,
        rooms: board.rooms,
    }

    return encodeBase64Url(JSON.stringify(sharedBoard))
}

/** Decodes and validates a shared board, returning undefined when it is not valid. */
export const decodeBoard = (encoded: string): SharedBoard | undefined => {
    try {
        // A '+' that went through URLSearchParams may have been turned into a space.
        const normalized = encoded.trim().replaceAll(' ', '+')

        return normalizeBoard(JSON.parse(decodeBase64Url(normalized)))
    } catch {
        return undefined
    }
}

export const createBoardShareUrl = (board: Board | SharedBoard, baseUrl = window.location.href): string => {
    const url = new URL(baseUrl)
    url.searchParams.set(CUSTOM_BOARD_QUERY_PARAM, encodeBoard(board))

    return url.toString()
}

const extractEncodedBoard = (input: string) => {
    const marker = `${CUSTOM_BOARD_QUERY_PARAM}=`
    const markerIndex = input.indexOf(marker)

    if (markerIndex === -1) return input

    const value = input.slice(markerIndex + marker.length)
    const endIndex = value.search(/[&#]/)
    const encoded = endIndex === -1 ? value : value.slice(0, endIndex)

    try {
        return decodeURIComponent(encoded)
    } catch {
        return encoded
    }
}

/**
 * Accepts a full share URL, a query string, an `installBoard=...` pair, or the bare
 * encoded board value.
 */
export const parseBoardImport = (input: string): SharedBoard | undefined => {
    const trimmed = input.trim()
    if (!trimmed) return undefined

    return decodeBoard(extractEncodedBoard(trimmed))
}
