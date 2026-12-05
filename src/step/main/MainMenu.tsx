import { FC, useState } from 'react'
import { BoardModel } from './BoardModel.tsx'
import MainMenuButtons from './MainMenuButtons.tsx'
import { Step } from '../../types.ts'
import InstallBoardPrompt from './InstallBoardPrompt.tsx'

const MainMenu: FC<{
    setStep: (step: Step) => any
}> = ({ setStep }) => {
    const [hideUI, setHideUI] = useState(false)

    return (
        <>
            <BoardModel hideUI={hideUI} setHideUI={setHideUI} />
            <MainMenuButtons setStep={setStep} hideUI={hideUI} setHideUI={setHideUI} />
            <InstallBoardPrompt />
        </>
    )
}

export default MainMenu
