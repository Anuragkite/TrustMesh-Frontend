import { create } from 'zustand';
import { profileService } from '../services/profileService';

// ============================================================
// SAFE JSON PARSING
// ============================================================

function parse(value, fallback) {
  try {
    return JSON.parse(value ?? 'null') ?? fallback;
  } catch {
    return fallback;
  }
}

// ============================================================
// SESSION INITIALIZATION
// ============================================================

// Read authentication data from one consistent storage source.

const source = sessionStorage.getItem('tm_token')
  ? sessionStorage
  : localStorage;

const initialToken = source.getItem('tm_token');

let generation = 0;
let pending = null;

const keys = [
  'tm_token',
  'tm_role',
  'tm_userId',
  'tm_profile',
];

// Restore the complete saved session into the current tab.
// This ensures compatibility with axiosClient.js.

if (initialToken && source === localStorage) {
  for (const key of keys) {
    const value = source.getItem(key);

    if (value === null) {
      sessionStorage.removeItem(key);
    } else {
      sessionStorage.setItem(key, value);
    }
  }
}

// ============================================================
// TRUSTMESH AUTHENTICATION STORE
// ============================================================

export const useAuthStore = create((set, get) => ({

  // ==========================================================
  // AUTHENTICATION STATE
  // ==========================================================

  token: initialToken || null,

  role: initialToken
    ? source.getItem('tm_role') || 'CLIENT'
    : 'CLIENT',

  userId: initialToken
    ? source.getItem('tm_userId')
    : null,

  profile: initialToken
    ? parse(source.getItem('tm_profile'), null)
    : null,

  // Preserve existing milestone data.

  milestoneCache: parse(
    localStorage.getItem('tm_milestones'),
    {}
  ),

  // ==========================================================
  // SET AUTHENTICATION
  // ==========================================================

  setAuth: (
    token,
    role,
    userId,
    initialProfile = null
  ) => {

    // Validate authentication response.

    if (
      typeof token !== 'string' ||
      !token.trim() ||
      !['CLIENT', 'FREELANCER'].includes(role)
    ) {
      throw new Error(
        'Invalid authentication response'
      );
    }

    // Invalidate previous profile requests.

    generation++;
    pending = null;

    // Clear previous account information
    // before storing the new session.

    for (const storage of [
      sessionStorage,
      localStorage
    ]) {

      keys.forEach(
        key => storage.removeItem(key)
      );

      storage.setItem('tm_token', token);

      storage.setItem('tm_role', role);

      if (userId != null) {

        storage.setItem(
          'tm_userId',
          String(userId)
        );

      }

      if (initialProfile) {

        storage.setItem(
          'tm_profile',
          JSON.stringify(initialProfile)
        );

      }

    }

    // Update global authentication state.

    set({
      token,
      role,
      userId: userId ?? null,
      profile: initialProfile,
    });

    // Fetch authenticated profile from backend.

    return get().fetchProfile();

  },

  // ==========================================================
  // UPDATE USER PROFILE
  // ==========================================================

  setProfile: (profile) => {

    // Profile information requires authentication.

    if (!get().token) return;

    for (const storage of [
      sessionStorage,
      localStorage
    ]) {

      // Prevent overwriting another account's
      // stored profile.

      if (
        storage.getItem('tm_token') === get().token
      ) {

        storage.setItem(
          'tm_profile',
          JSON.stringify(profile)
        );

      }

    }

    // Update the global profile.

    set({
      profile,
    });

  },

  // ==========================================================
  // FETCH AUTHENTICATED PROFILE FROM BACKEND
  // ==========================================================

  fetchProfile: () => {

    const { token, role } = get();

    // Prevent unauthenticated profile requests.

    if (!token) {

      return Promise.resolve(null);

    }

    // Prevent duplicate simultaneous requests.

    if (pending?.generation === generation) {

      return pending.promise;

    }

    const current = generation;

    const promise = Promise.resolve().then(
      async () => {

        try {

          // Fetch profile according to account role.

          const res = role === 'CLIENT'
            ? await profileService.getClientMe()
            : await profileService.getFreelancerMe();

          // Ignore outdated responses after logout
          // or switching accounts.

          if (
            generation !== current ||
            get().token !== token
          ) {

            return null;

          }

          // Store authenticated profile.

          if (res?.data) {

            get().setProfile(res.data);

            return res.data;

          }

        } catch (err) {

          console.warn(
            'Failed to fetch profile:',
            err
          );

        } finally {

          // Clear completed pending request.

          if (pending?.generation === current) {

            pending = null;

          }

        }

        return null;

      }
    );

    pending = {
      generation: current,
      promise,
    };

    return promise;

  },

  // ==========================================================
  // MILESTONE CACHE
  // ==========================================================

  cacheMilestones: (contractId, milestones) => {

    // Preserve previously cached milestone records.

    const updated = {
      ...get().milestoneCache,
      [contractId]: milestones,
    };

    localStorage.setItem(
      'tm_milestones',
      JSON.stringify(updated)
    );

    set({
      milestoneCache: updated,
    });

  },

  // ==========================================================
  // LOGOUT
  // ==========================================================

  logout: () => {

    // Invalidate pending authentication requests.

    generation++;
    pending = null;

    const token = get().token;

    // Clear current tab authentication.

    keys.forEach(
      key => sessionStorage.removeItem(key)
    );

    // Clear shared authentication only if it belongs
    // to the currently authenticated account.

    if (
      localStorage.getItem('tm_token') === token
    ) {

      keys.forEach(
        key => localStorage.removeItem(key)
      );

    }

    // Reset global authentication state.

    set({
      token: null,
      role: 'CLIENT',
      userId: null,
      profile: null,
    });

  },

}));