import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from '../pages/layout';

const Router = () => (
  <Routes>
    <Route path="/*" element={<Layout />} />
  </Routes>
);

export default Router;