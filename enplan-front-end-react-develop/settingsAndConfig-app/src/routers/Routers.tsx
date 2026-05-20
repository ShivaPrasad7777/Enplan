import React from "react";
import { Routes, Route } from "react-router-dom";
import SettingsAndConfig from "../pages/settingsAndConfig/SettingsAndConfig";

const Router = () => (
    <Routes>
      <Route path="/*" element={<SettingsAndConfig />} />
    </Routes>
);

export default Router;




