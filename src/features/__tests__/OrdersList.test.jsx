import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import OrdersList from '../OrdersList';
import * as api from '../../api/orders';

jest.mock('../../api/orders');

describe('OrdersList', () => {
  describe('happy path', () => {
    test('renders list of orders when API returns data', async () => {
      // Protects against: Orders not being displayed when data is available
      api.fetchOrders.mockResolvedValue([
        { id: 1, name: 'Order #1001', date: '2023-10-01', status: 'Delivered' },
        { id: 2, name: 'Order #1002', date: '2023-10-02', status: 'Processing' },
      ]);

      render(<OrdersList />);

      await waitFor(() => {
        expect(screen.getByText('Order #1001')).toBeInTheDocument();
        expect(screen.getByText('Order #1002')).toBeInTheDocument();
      });
    });
  });

  describe('edge cases', () => {
    test('shows empty state when API returns no orders', async () => {
      // Protects against: Not handling empty array properly
      api.fetchOrders.mockResolvedValue([]);

      render(<OrdersList />);

      await waitFor(() => {
        expect(screen.getByText(/no orders yet/i)).toBeInTheDocument();
      });
    });
  });

  describe('failure path', () => {
    test('shows error message when API call fails', async () => {
      // Protects against: Silent failures when fetching orders
      api.fetchOrders.mockRejectedValue(new Error('Network error'));

      render(<OrdersList />);

      await waitFor(() => {
        expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();
      });
    });
  });
});
