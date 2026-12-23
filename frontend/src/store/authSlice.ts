import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface WorkspaceMembership {
  workspaceId: number;
  workspaceName: string;
  slug: string;
  brandColor: string;
  subscriptionPlan: string;
  roleName: string;
}

export interface WorkSyncUser {
  id: number;
  fullName: string;
  email: string;
  platformSuperAdmin: boolean;
  department?: string;
  jobDesignation?: string;
  timezone: string;
  workspaces: WorkspaceMembership[];
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: WorkSyncUser | null;
  activeWorkspaceId: number | null;
  darkMode: boolean;
}

const savedUser = localStorage.getItem('ws_user');
const parsedUser: WorkSyncUser | null = savedUser ? JSON.parse(savedUser) : null;
const savedWsId = localStorage.getItem('ws_active_id');

const initialState: AuthState = {
  accessToken: localStorage.getItem('ws_access_token'),
  refreshToken: localStorage.getItem('ws_refresh_token'),
  user: parsedUser,
  activeWorkspaceId: savedWsId ? Number(savedWsId) : parsedUser?.workspaces?.[0]?.workspaceId ?? null,
  darkMode: localStorage.getItem('ws_theme') !== 'light',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuth(state, action: PayloadAction<{ accessToken: string; refreshToken: string; user: WorkSyncUser }>) {
      state.accessToken = action.payload.accessToken;
      state.refreshToken = action.payload.refreshToken;
      state.user = action.payload.user;
      const firstWs = action.payload.user.workspaces?.[0]?.workspaceId ?? null;
      state.activeWorkspaceId = firstWs;
      localStorage.setItem('ws_access_token', action.payload.accessToken);
      localStorage.setItem('ws_refresh_token', action.payload.refreshToken);
      localStorage.setItem('ws_user', JSON.stringify(action.payload.user));
      if (firstWs) localStorage.setItem('ws_active_id', String(firstWs));
    },
    switchWorkspace(state, action: PayloadAction<number>) {
      state.activeWorkspaceId = action.payload;
      localStorage.setItem('ws_active_id', String(action.payload));
    },
    addWorkspace(state, action: PayloadAction<WorkspaceMembership>) {
      if (state.user) {
        state.user.workspaces = [...state.user.workspaces, action.payload];
        state.activeWorkspaceId = action.payload.workspaceId;
        localStorage.setItem('ws_user', JSON.stringify(state.user));
        localStorage.setItem('ws_active_id', String(action.payload.workspaceId));
      }
    },
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
      localStorage.setItem('ws_theme', state.darkMode ? 'dark' : 'light');
    },
    logout(state) {
      state.accessToken = null;
      state.refreshToken = null;
      state.user = null;
      state.activeWorkspaceId = null;
      localStorage.removeItem('ws_access_token');
      localStorage.removeItem('ws_refresh_token');
      localStorage.removeItem('ws_user');
      localStorage.removeItem('ws_active_id');
    },
  },
});

export const { setAuth, switchWorkspace, addWorkspace, toggleDarkMode, logout } = authSlice.actions;
export default authSlice.reducer;
