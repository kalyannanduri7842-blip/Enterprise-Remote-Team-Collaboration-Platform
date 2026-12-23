import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import authReducer from '../store/authSlice';
import { App } from '../App';

describe('WorkSync App', () => {
  it('renders multi-tenant collaboration login portal and role cards', () => {
    const store = configureStore({ reducer: { auth: authReducer } });
    render(
      <Provider store={store}>
        <App />
      </Provider>
    );
    expect(screen.getByText('WORKSYNC')).toBeInTheDocument();
    expect(screen.getByText('Workspace Owner')).toBeInTheDocument();
    expect(screen.getByText('Enter Workspace')).toBeInTheDocument();
  });
});
