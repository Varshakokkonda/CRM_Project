import { render, screen } from '@testing-library/react';
import React from 'react';

// Changed: mock the router in Jest because this CRA test setup is not resolving react-router-dom here.
jest.mock('react-router-dom', () => {
  const MockNavigate = ({ to }) => <div>Redirecting to {to}</div>;

  return {
    BrowserRouter: ({ children }) => <>{children}</>,
    Routes: ({ children }) => <>{children}</>,
    Route: ({ element }) => element,
    Navigate: MockNavigate,
    Link: ({ children, to, ...props }) => <a href={to} {...props}>{children}</a>,
    useNavigate: () => jest.fn(),
    useParams: () => ({}),
  };
}, { virtual: true });

import App from './App';

test('renders the login page when no user is authenticated', () => {
  // Changed: replace the default CRA placeholder test with one that matches this app.
  localStorage.clear();
  render(<App />);

  expect(screen.getByText(/admin login/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
});
