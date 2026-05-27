import { render, screen } from '@testing-library/react';
import App from './App';

beforeEach(() => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true });
});

afterEach(() => {
  jest.resetAllMocks();
});

test('renders the wallet entry action when the backend is available', async () => {
  render(<App />);

  expect(await screen.findByRole('button', { name: /get metamask/i })).toBeInTheDocument();
});

test('shows the backend unavailable state when the ping fails', async () => {
  global.fetch.mockResolvedValueOnce({ ok: false });

  render(<App />);

  expect(await screen.findByText(/can't access to backend api/i)).toBeInTheDocument();
});
