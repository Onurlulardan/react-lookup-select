import { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// Custom render function
const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => {
  return {
    user: userEvent.setup(),
    ...render(ui, options),
  };
};

export { customRender as render };
export { userEvent };

// Test helpers
export const waitForModalToOpen = () =>
  new Promise((resolve) => setTimeout(resolve, 100));

export const waitForModalToClose = () =>
  new Promise((resolve) => setTimeout(resolve, 100));
