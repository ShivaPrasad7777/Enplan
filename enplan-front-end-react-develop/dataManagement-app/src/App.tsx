import React from "react";
import { Provider } from "react-redux";
import { CssBaseline } from '@mui/material';
import store from "./store/configureStore";
import Router from "./routers/Routers";
import "./styles/reset.css";
import './App.scss';
import { attachGlobalAxiosHandlers } from './http/nifiClient';

const App = () => {
  // Attach global handlers so any direct axios calls to /nifi-api get CSRF + X-Requested-By
  attachGlobalAxiosHandlers();
  return (
    <Provider store={store}>
      <CssBaseline />
      <Router />
    </Provider>
  );
};

export default App;
