import React from 'react';
import { useParams } from 'react-router-dom';
import AddNewMaster from './AddNewMaster';

// This wrapper will fetch master data and pass it as props to AddNewMaster
const EditMaster: React.FC = () => {
  const { id } = useParams(); // expects route like /edit/:id
  // You will fetch master data here and pass as props
  // For now, just render AddNewMaster
  return <AddNewMaster editId={id} />;
};

export default EditMaster;
