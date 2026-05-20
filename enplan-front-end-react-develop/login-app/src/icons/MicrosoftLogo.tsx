import React from 'react';

const MicrosoftLogo: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    width={props.width ?? 16}
    height={props.height ?? 16}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path fillRule="evenodd" clipRule="evenodd" d="M1 1H11V11H1V1ZM13 1H23V11H13V1ZM11 13H1V23H11V13ZM13 13H23V23H13V13Z" fill="currentColor" />
  </svg>
);

export default MicrosoftLogo;
