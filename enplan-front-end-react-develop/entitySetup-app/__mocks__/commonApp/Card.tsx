import React from 'react';

interface CardProps {
  id?: string;
  data?: any;
  size?: string;
  width?: string;
  minHeight?: string;
  className?: string;
  actions?: any[];
  showMenuButton?: boolean;
  variant?: string;
  content?: React.ReactNode;
}

const MockCard: React.FC<CardProps> = ({ content }) => {
  return (
    React.createElement('div', { 'data-testid': 'mock-card' }, content)
  );
};

export default MockCard;
