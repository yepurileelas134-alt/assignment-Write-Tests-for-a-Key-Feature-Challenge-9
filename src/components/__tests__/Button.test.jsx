import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Button from '../Button';

describe('Button', () => {
  describe('happy path', () => {
    test('renders the correct label text from the label prop', () => {
      // Protects against: Label prop not being rendered or rendered incorrectly
      render(<Button label="Submit" />);
      expect(screen.getByRole('button', { name: /submit/i })).toBeInTheDocument();
    });

    test('calls the onClick handler exactly once when clicked', async () => {
      // Protects against: onClick prop not being attached to the button element
      const handleClick = jest.fn();
      const user = userEvent.setup();

      render(<Button label="Click me" onClick={handleClick} />);
      await user.click(screen.getByRole('button', { name: /click me/i }));

      expect(handleClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('edge cases', () => {
    test('is disabled and onClick is NOT called when disabled={true} prop is passed', async () => {
      // Protects against: Disabled prop not correctly disabling the button or preventing clicks
      const handleClick = jest.fn();
      const user = userEvent.setup();

      render(<Button label="Submit" onClick={handleClick} disabled={true} />);
      const button = screen.getByRole('button', { name: /submit/i });
      
      expect(button).toBeDisabled();
      await user.click(button);
      expect(handleClick).not.toHaveBeenCalled();
    });
  });
});
