import React from 'react';
import { useParams } from 'react-router-dom';
import AddNewMaster from './AddNewMaster';

const DuplicateMaster: React.FC = () => {
  const { id } = useParams();
  return <AddNewMaster editId={id} duplicateMode />;
};

export default DuplicateMaster;
