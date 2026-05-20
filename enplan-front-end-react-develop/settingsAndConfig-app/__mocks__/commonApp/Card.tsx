import React from 'react';

interface CardProps {
  size?: string;
  width?: string;
  minHeight?: string;
  variant?: string;
  showMenuButton?: boolean;
  actions?: any[];
  content?: React.ReactNode;
}

const MockCard: React.FC<CardProps> = ({ content }) => (
  React.createElement('div', { 'data-testid': 'mock-card' }, content)
);

export default MockCard;
