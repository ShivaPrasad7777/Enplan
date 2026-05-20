import React from 'react';
import { render, screen } from '@testing-library/react';
import ProvidersContainer from '../../../src/components/settingsAndConfig/ProvidersContainer';

describe('ProvidersContainer re-export', () => {
  test('renders children via the re-exported ProvidersContainer', () => {
    render(
      <ProvidersContainer>
        <span data-testid="child">hello</span>
      </ProvidersContainer>
    );

    // the mock ProvidersContainer renders a wrapper with this test id
    expect(screen.getByTestId('providers-container-mock')).toBeInTheDocument();
    expect(screen.getByTestId('child')).toHaveTextContent('hello');
  });

  test('module can be required and default export is renderable', () => {
    jest.isolateModules(() => {
      // require the module fresh to exercise module evaluation
      // and ensure the default export is a component
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const mod = require('../../../src/components/settingsAndConfig/ProvidersContainer');
      const Comp = mod && mod.default ? mod.default : null;
      expect(typeof Comp).toBe('function');

      render(
        <Comp>
          <span data-testid="child2">world</span>
        </Comp>
      );

      expect(screen.getByTestId('providers-container-mock')).toBeInTheDocument();
      expect(screen.getByTestId('child2')).toHaveTextContent('world');
    });
  });

  test('dynamic import returns module with default export', async () => {
    const mod = await import('../../../src/components/settingsAndConfig/ProvidersContainer');
    const Comp = mod && (mod as any).default;
    expect(typeof Comp).toBe('function');
    render(
      <Comp>
        <span data-testid="child3">dyn</span>
      </Comp>
    );
    expect(screen.getByTestId('providers-container-mock')).toBeInTheDocument();
    expect(screen.getByTestId('child3')).toHaveTextContent('dyn');
  });
});
