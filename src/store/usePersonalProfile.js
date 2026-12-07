import { useEffect, useState } from 'react';
import { useAuthStore } from './useAuthStore';

// ============================================================
// TRUSTMESH — PERSONAL PROFILE MANAGEMENT
// WITH UNDO & REDO SUPPORT
// ============================================================

const EVENT = 'tm-personal-profile-change';

const HISTORY_LIMIT = 10;

// Editable profile fields

const FIELDS = [
    'name',
    'title',
    'bio',
    'location',
    'website',
    'companyName',
    'skills',
    'avatarUrl',
    'coverUrl',
];

// ============================================================
// UNDO & REDO HISTORY
// ============================================================

let history = {
    key: null,
    token: null,
    past: [],
    future: [],
};

// ============================================================
// IDENTIFY AUTHENTICATED ACCOUNT
// ============================================================

function accountKey({
    token,
    role,
    userId,
    profile,
}) {

    const id =
        userId ??
        (
            role === 'CLIENT'
                ? profile?.clientId
                : profile?.freelancerId
        ) ??
        profile?.email;

    return token &&
        role &&
        id != null &&
        id !== ''

        ? 'tm_personal_profile_v1:' +
        role +
        ':' +
        encodeURIComponent(String(id))

        : null;

}

// ============================================================
// READ SAVED PROFILE
// ============================================================

function read(key) {

    if (!key) return {};

    try {

        const value = JSON.parse(
            localStorage.getItem(key) || '{}'
        );

        return Object.fromEntries(

            FIELDS
                .filter(
                    (field) =>
                        typeof value?.[field] === 'string'
                )
                .map(
                    (field) => [field, value[field]]
                )

        );

    } catch {

        return {};

    }

}

// ============================================================
// COMPARE PROFILE SNAPSHOTS
// ============================================================

function equal(a, b) {

    return FIELDS.every(
        (field) => a[field] === b[field]
    );

}

// ============================================================
// NOTIFY CONNECTED COMPONENTS
// ============================================================

function notify() {

    window.dispatchEvent(
        new Event(EVENT)
    );

}

// ============================================================
// RESET EDIT HISTORY
// ============================================================

function resetHistory(key, token) {

    history = {
        key,
        token,
        past: [],
        future: [],
    };

}

// ============================================================
// ACCOUNT ISOLATION
// Reset history on logout or account switching
// ============================================================

useAuthStore.subscribe((state, previous) => {

    if (

        state.token !== previous.token ||

        accountKey(state) !== accountKey(previous)

    ) {

        resetHistory(
            accountKey(state),
            state.token
        );

    }

});

// ============================================================
// MAIN PERSONAL PROFILE HOOK
// ============================================================

export function usePersonalProfile() {

    const state = useAuthStore();

    const {
        token,
        role,
        profile: account,
    } = state;

    // Account-specific storage key

    const key = accountKey(state);

    // Trigger components to update

    const [, refresh] = useState(0);

    // ==========================================================
    // LISTEN FOR PROFILE CHANGES
    // ==========================================================

    useEffect(() => {

        const update = () => {

            refresh((value) => value + 1);

        };

        // Handle changes from another browser tab

        const handleExternalChange = (event) => {

            if (
                event.key === key ||
                event.key === null
            ) {

                resetHistory(key, token);

                notify();

            }

        };

        window.addEventListener(
            EVENT,
            update
        );

        window.addEventListener(
            'storage',
            handleExternalChange
        );

        return () => {

            window.removeEventListener(
                EVENT,
                update
            );

            window.removeEventListener(
                'storage',
                handleExternalChange
            );

        };

    }, [key, token]);

    // ==========================================================
    // MERGE BACKEND AND LOCAL PROFILE DATA
    // ==========================================================

    const local = read(key);

    const profile = {
        ...account,
        ...local,
    };

    // ==========================================================
    // DETERMINE AVAILABLE HISTORY
    // ==========================================================

    const historyMatchesAccount =

        history.key === key &&

        history.token === token;

    const lastAction = historyMatchesAccount

        ? history.past.at(-1)

        : null;

    const nextAction = historyMatchesAccount

        ? history.future.at(-1)

        : null;

    // ==========================================================
    // VALIDATE CURRENT ACCOUNT
    // ==========================================================

    function assertCurrentAccount() {

        const current = useAuthStore.getState();

        if (

            !key ||

            current.token !== token ||

            accountKey(current) !== key

        ) {

            throw new Error(
                'Your account has changed or is still loading.'
            );

        }

        if (

            history.key !== key ||

            history.token !== token

        ) {

            resetHistory(key, token);

        }

    }

    // ==========================================================
    // SAVE PERSONAL PROFILE
    // ==========================================================

    function save(values) {

        assertCurrentAccount();

        // Store previous profile state

        const before = read(key);

        const after = {
            ...before,
        };

        // Only update permitted editable fields

        for (const field of FIELDS) {

            if (
                typeof values[field] === 'string'
            ) {

                after[field] = values[field];

            }

        }

        // Avoid creating unnecessary history entries

        if (equal(before, after)) {

            return;

        }

        // Persist updated profile

        localStorage.setItem(

            key,

            JSON.stringify(after)

        );

        // Add change to undo history

        history.past = [

            ...history.past,

            {
                before,
                after,
            },

        ].slice(-HISTORY_LIMIT);

        // A new edit clears redo history

        history.future = [];

        // Update navbar and profile components

        notify();

    }

    // ==========================================================
    // UNDO / REDO ENGINE
    // ==========================================================

    function move(direction) {

        assertCurrentAccount();

        const isUndo = direction === 'undo';

        const source = isUndo

            ? history.past

            : history.future;

        const entry = source.at(-1);

        // Nothing available to undo or redo

        if (!entry) {

            return false;

        }

        // Ensure the saved profile has not changed elsewhere

        const expectedProfile = isUndo

            ? entry.after

            : entry.before;

        if (!equal(read(key), expectedProfile)) {

            resetHistory(key, token);

            notify();

            throw new Error(
                'Profile changed elsewhere. Edit history has been cleared.'
            );

        }

        // Restore the appropriate profile state

        const restoredProfile = isUndo

            ? entry.before

            : entry.after;

        localStorage.setItem(

            key,

            JSON.stringify(restoredProfile)

        );

        // Remove completed action from the source history

        source.pop();

        // Move the action to the opposite history

        if (isUndo) {

            history.future.push(entry);

        } else {

            history.past.push(entry);

        }

        // Refresh connected UI components

        notify();

        return true;

    }

    // ==========================================================
    // UNDO
    // ==========================================================

    function undo() {

        return move('undo');

    }

    // ==========================================================
    // REDO
    // ==========================================================

    function redo() {

        return move('redo');

    }

    // ==========================================================
    // BUTTON AVAILABILITY
    // ==========================================================

    const canUndo = Boolean(

        lastAction &&

        equal(local, lastAction.after)

    );

    const canRedo = Boolean(

        nextAction &&

        equal(local, nextAction.before)

    );

    // ==========================================================
    // EXPORT PROFILE STATE AND FUNCTIONS
    // ==========================================================

    return {

        // Existing profile functionality

        profile,

        account,

        key,

        save,

        role,

        // Undo and Redo functionality

        undo,

        redo,

        canUndo,

        canRedo,

    };

}