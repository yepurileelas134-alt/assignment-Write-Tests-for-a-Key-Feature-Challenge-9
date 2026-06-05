import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ErrorMessage from '../ErrorMessage';

describe('ErrorMessage', () => {
  describe('happy path', () => {
    test('renders the message prop text in the component', () => {
      // Protects against: Error message not being displayed to the user
      render(<ErrorMessage message="Network error" />);
      expect(screen.getByText(/network error/i)).toBeInTheDocument();
    });

    test('renders a Try again button when onRetry prop is provided and calls it when clicked', async () => {
      // Protects against: Retry functionality missing or not working
      const handleRetry = jest.fn();
      const user = userEvent.setup();

      render(<ErrorMessage message="Network error" onRetry={handleRetry} />);
      
      const retryButton = screen.getByRole('button', { name: /try again/i });
      expect(retryButton).toBeInTheDocument();
      
      await user.click(retryButton);
      expect(handleRetry).toHaveBeenCalledTimes(1);
    });
  });

  describe('edge cases', () => {
    test('does NOT render a retry button when onRetry prop is not provided', () => {
      // Protects against: Showing retry button when action is not available
      render(<ErrorMessage message="Network error" />);
      
      const retryButton = screen.queryByRole('button', { name: /try again/i });
      expect(retryButton).not.toBeInTheDocument();
    });
  });
});
