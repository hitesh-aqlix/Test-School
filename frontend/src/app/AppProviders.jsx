import { CssBaseline, ThemeProvider } from "@mui/material";
import { Provider } from "react-redux";

import { store } from "../store";
import appTheme from "../theme/appTheme";

const AppProviders = ({ children }) => (
  <Provider store={store}>
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  </Provider>
);

export default AppProviders;

