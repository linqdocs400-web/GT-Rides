import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { cancelPendingBooking, findMatches } from '../data/rideData';

const STORAGE_KEY = 'gotogetherrides-native-v1';

const initialState = {
  commute: {
    from: 'kphb',
    to: 'hitec',
    time: 510,
    mode: 'Daily commute',
    vehicle: 'any',
    womenOnly: false,
    days: [true, true, true, true, true, false, false],
  },
  offerDraft: {
    from: 'kphb',
    to: 'hitec',
    time: 510,
    vehicle: 'petrol',
    seats: 2,
    womenOnly: false,
    days: [true, true, true, true, true, false, false],
    note: '',
  },
  profile: {
    name: 'Guest',
    phone: '',
    gender: 'Man',
    signedIn: false,
    verified: false,
  },
  bookings: [],
  offers: [],
};

const AppContext = createContext(null);
const isRecord = (value) => value && typeof value === 'object' && !Array.isArray(value);

export function AppProvider({ children }) {
  const [state, setState] = useState(initialState);
  const [matches, setMatches] = useState([]);
  const [pendingAction, setPendingAction] = useState(null);
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadSavedState() {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (active && saved) {
          const parsed = JSON.parse(saved);
          if (!isRecord(parsed)) throw new Error('Saved app data has an invalid shape.');
          setState((current) => ({
            ...current,
            ...parsed,
            commute: { ...current.commute, ...(isRecord(parsed.commute) ? parsed.commute : {}) },
            offerDraft: {
              ...current.offerDraft,
              ...(isRecord(parsed.offerDraft) ? parsed.offerDraft : {}),
            },
            profile: { ...current.profile, ...(isRecord(parsed.profile) ? parsed.profile : {}) },
            bookings: Array.isArray(parsed.bookings) ? parsed.bookings : current.bookings,
            offers: Array.isArray(parsed.offers) ? parsed.offers : current.offers,
          }));
        }
      } catch {
        if (active) setStorageError('Saved details could not be loaded. Changes may not persist.');
      } finally {
        if (active) setHydrated(true);
      }
    }

    loadSavedState();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return undefined;

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {
      setStorageError('Saved details could not be stored on this device.');
    });
    return undefined;
  }, [hydrated, state]);

  const value = useMemo(
    () => ({
      ...state,
      matches,
      pendingAction,
      hydrated,
      storageError,
      setCommute(updates) {
        setState((current) => ({
          ...current,
          commute: { ...current.commute, ...updates },
        }));
      },
      setOfferDraft(updates) {
        setState((current) => ({
          ...current,
          offerDraft: { ...current.offerDraft, ...updates },
        }));
      },
      setGender(gender) {
        setState((current) => ({
          ...current,
          profile: { ...current.profile, gender },
        }));
      },
      signIn(profile) {
        setState((current) => ({
          ...current,
          profile: { ...current.profile, ...profile, signedIn: true, verified: true },
        }));
      },
      signOut() {
        setState((current) => ({
          ...current,
          profile: { ...current.profile, signedIn: false, verified: false },
        }));
      },
      searchRides() {
        const results = findMatches({
          ...state.commute,
          gender: state.profile.gender,
        });
        setMatches(results);
        return results;
      },
      addBooking(ride) {
        const booking = {
          id: `booking-${Date.now()}`,
          rideId: ride.id,
          driver: ride.name,
          from: state.commute.from,
          to: state.commute.to,
          time: ride.time,
          farePaise: ride.farePaise,
          flow: { state: 'pending', seats: 1, log: [] },
          status: 'Waiting for driver',
        };
        setState((current) => ({ ...current, bookings: [booking, ...current.bookings] }));
        return booking;
      },
      cancelBooking(id) {
        setState((current) => ({
          ...current,
          bookings: current.bookings.map((booking) =>
            booking.id === id ? cancelPendingBooking(booking) : booking,
          ),
        }));
      },
      addOffer(offer) {
        const next = { ...offer, id: `offer-${Date.now()}`, status: 'Posted' };
        setState((current) => ({ ...current, offers: [next, ...current.offers] }));
        return next;
      },
      cancelOffer(id) {
        setState((current) => ({
          ...current,
          offers: current.offers.map((offer) =>
            offer.id === id ? { ...offer, status: 'Paused' } : offer,
          ),
        }));
      },
    }),
    [state, matches, pendingAction, hydrated, storageError],
  );

  return <AppContext.Provider value={{ ...value, setPendingAction }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
