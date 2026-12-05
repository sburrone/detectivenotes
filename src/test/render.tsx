import { ReactElement } from 'react'
import { render } from '@testing-library/react'
import { IntlProvider } from 'react-intl'
import { createTheme, ThemeOptions, ThemeProvider } from '@mui/material'
import { ColorMode } from '../types.ts'
import { themes } from '../themes.ts'
import en from '../strings/en.json'

/** Renders a component with the theme and the translations the app normally provides. */
export const renderWithProviders = (ui: ReactElement) => {
    const theme = createTheme(themes[ColorMode.LIGHT] as unknown as ThemeOptions)

    return render(
        <ThemeProvider theme={theme}>
            <IntlProvider locale="en" messages={en}>
                {ui}
            </IntlProvider>
        </ThemeProvider>
    )
}
