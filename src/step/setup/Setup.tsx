import { FC, ReactNode, useEffect, useState } from 'react'
import { AdvancedCard, Board, Step } from '../../types.ts'
import { Box, Step as MUIStep, StepLabel, Stepper, Typography } from '@mui/material'
import UpperBar from '../../components/UpperBar.tsx'
import { ArrowBack, Settings } from '@mui/icons-material'
import ChooseBoard from './ChooseBoard.tsx'
import ChoosePlayers from './ChoosePlayers.tsx'
import AdvancedSetup from './AdvancedSetup.tsx'
import _ from 'lodash'
import { initializeBoard, getCardCounts } from '../../utils.tsx'
import { Button, IconButton } from '../../components/CustomButtons.tsx'
import { useGameStore } from '../../store/useGameStore.ts'
import { useIntl } from 'react-intl'
import { SettingsMenu } from '../../settings/SettingsMenu.tsx'

interface ISetupProps {
    setStep: (step: Step) => any
}

const Setup: FC<ISetupProps> = (props) => {
    const { setStep } = props

    const {
        setPlayers: setPlayersR,
        setOrToggleLocked,
        setBoard,
        setGameBoard,
        setAdvancedCardSetup,
        lockItem,
    } = useGameStore()
    const { clear } = useGameStore.temporal.getState()

    const [settingsOpen, setSettingsOpen] = useState(false)
    const [activeStep, setActiveStep] = useState(0)
    const [skipped, setSkipped] = useState(new Set<number>())

    //Step 1: Board
    const [selectedBoard, setSelectedBoard] = useState<Board>()

    //Step 2: Players
    const [players, setPlayers] = useState<string[]>(Array(3).fill(''))
    const [shelvedNames, setShelvedNames] = useState<string[]>(Array(6).fill(''))

    //Step 3: Advanced
    const [choice, setChoice] = useState<AdvancedCard>(AdvancedCard.UNDEFINED)
    const [assignedCards, setAssignedCards] = useState<number[]>(Array(players.length).fill(0))
    const [publicCards, setPublicCards] = useState<string[]>([])

    const { formatMessage } = useIntl()

    const { numCards, numPlayers, numEach, numLeftover } = selectedBoard
        ? getCardCounts(selectedBoard, players.length)
        : {
              numCards: undefined,
              numPlayers: players.length + 1,
              numEach: undefined,
              numLeftover: undefined,
          }
    const numAssigned = _.sum(assignedCards)

    useEffect(() => {
        setAssignedCards(Array(players.length).fill(0))
        setChoice(numLeftover ? AdvancedCard.UNDEFINED : AdvancedCard.NOT_NEEDED)
    }, [players.length, selectedBoard?.id, numLeftover])

    const steps = [
        formatMessage({ id: 'selectBoard' }),
        formatMessage({ id: 'whoIsPlaying' }),
        formatMessage({ id: 'advancedSetup' }),
    ]

    const isStepOptional = (step: number) => {
        return step === 2
    }

    const isStepSkipped = (step: number) => {
        return skipped.has(step)
    }

    const isNextDisabled =
        (activeStep === 1 && (players.includes('') || new Set(players).size !== players.length)) ||
        (activeStep === 2 &&
            (choice === AdvancedCard.UNDEFINED ||
                (choice === AdvancedCard.ASSIGN && numAssigned === 0) ||
                (choice === AdvancedCard.PUBLIC && publicCards.length !== numLeftover)))

    const onChooseBoard = (board: Board) => {
        setSelectedBoard(board)
        const playerLength = Math.min(board.maxPlayers ?? 6, Math.max(board.minPlayers - 1, players.length))
        setPlayers(shelvedNames.slice(0, playerLength))
    }

    const finishSetup = (chosenCard: AdvancedCard) => {
        if (!selectedBoard) return

        setBoard(selectedBoard)
        setGameBoard(initializeBoard(selectedBoard, players))
        setOrToggleLocked(false)
        setPlayersR(players)
        if (chosenCard === AdvancedCard.ASSIGN) setAdvancedCardSetup({ type: chosenCard, players: assignedCards })
        if (chosenCard === AdvancedCard.PUBLIC) {
            lockItem(publicCards)
        }

        clear()
        setStep(Step.GAME)
    }

    const handleNext = () => {
        let newSkipped = skipped
        if (isStepSkipped(activeStep)) {
            newSkipped = new Set(newSkipped.values())
            newSkipped.delete(activeStep)
        }

        setSkipped(newSkipped)

        if (activeStep === steps.length - 1) {
            finishSetup(choice)
            return
        }

        setActiveStep((prevActiveStep) => prevActiveStep + 1)
    }

    const handleBack = () => {
        // if (activeStep === 2) {
        //     setPlayers()
        // }
        setActiveStep((prevActiveStep) => prevActiveStep - 1)
    }

    const handleSkip = () => {
        if (!isStepOptional(activeStep)) {
            // You probably want to guard against something like this,
            // it should never occur unless someone's actively trying to break something.
            throw new Error("You can't skip a step that isn't optional.")
        }

        setSkipped((prevSkipped) => {
            const newSkipped = new Set(prevSkipped.values())
            newSkipped.add(activeStep)
            return newSkipped
        })
        setChoice(AdvancedCard.UNDEFINED)

        if (activeStep === steps.length - 1) {
            finishSetup(AdvancedCard.UNDEFINED)
            return
        }

        setActiveStep((prevActiveStep) => prevActiveStep + 1)
    }

    return (
        <div>
            <Box
                sx={{
                    position: 'sticky',
                    top: 0,
                    zIndex: (theme) => theme.zIndex.appBar,
                    backgroundColor: 'background.default',
                }}
            >
                <UpperBar>
                    <IconButton variant={'text'} onClick={() => setStep(Step.MAIN)}>
                        <ArrowBack />
                    </IconButton>
                    <Typography variant={'h6'} sx={{ flexGrow: 1 }}>
                        {formatMessage({ id: 'newGame' })}
                    </Typography>
                    <IconButton variant={'text'} onClick={() => setSettingsOpen(true)}>
                        <Settings />
                    </IconButton>
                </UpperBar>
                <Box sx={{ padding: '1em 1em 2em' }}>
                    <Stepper alternativeLabel activeStep={activeStep} sx={{ maxWidth: '50em', margin: 'auto' }}>
                        {steps.map((label, index) => {
                            const stepProps: { completed?: boolean } = {}
                            const labelProps: {
                                optional?: ReactNode
                            } = {}
                            if (isStepOptional(index)) {
                                labelProps.optional = (
                                    <Typography variant="caption">{formatMessage({ id: 'optional' })}</Typography>
                                )
                            }
                            if (isStepSkipped(index)) {
                                stepProps.completed = false
                            }
                            return (
                                <MUIStep key={label} {...stepProps}>
                                    <StepLabel {...labelProps}>{label}</StepLabel>
                                </MUIStep>
                            )
                        })}
                    </Stepper>
                </Box>
            </Box>
            <Box sx={{ padding: '1em' }}>
                {activeStep === 0 && <ChooseBoard handleChange={onChooseBoard} activeBoard={selectedBoard} />}
                {activeStep === 1 && (
                    <ChoosePlayers
                        players={players}
                        setPlayers={setPlayers}
                        board={selectedBoard}
                        shelvedNames={shelvedNames}
                        setShelvedNames={setShelvedNames}
                    />
                )}
                {activeStep === 2 && selectedBoard && (
                    <AdvancedSetup
                        board={selectedBoard}
                        players={players}
                        assignedCards={assignedCards}
                        choice={choice}
                        setAssignedCards={setAssignedCards}
                        numCards={numCards}
                        numEach={numEach}
                        numToAssign={numAssigned}
                        numLeftover={numLeftover}
                        setChoice={setChoice}
                        numPlayers={numPlayers}
                        publicCards={publicCards}
                        setPublicCards={setPublicCards}
                    />
                )}
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'row',
                        marginTop: 16,
                    }}
                >
                    <Button
                        color="inherit"
                        variant={'text'}
                        disabled={activeStep === 0}
                        onClick={handleBack}
                        sx={{ mr: 1 }}
                    >
                        {formatMessage({ id: 'back' })}
                    </Button>
                    <Box sx={{ flex: '1 1 auto' }} />
                    {isStepOptional(activeStep) && numLeftover !== 0 && (
                        <Button variant={'text'} color="inherit" onClick={handleSkip} sx={{ mr: 1 }}>
                            {formatMessage({ id: 'skip' })}
                        </Button>
                    )}
                    <Button variant={'elevated'} onClick={handleNext} disabled={isNextDisabled}>
                        {formatMessage({ id: activeStep === steps.length - 1 ? 'finish' : 'next' })}
                    </Button>
                </Box>
            </Box>

            <SettingsMenu open={settingsOpen} setOpen={setSettingsOpen} />
        </div>
    )
}

export default Setup
