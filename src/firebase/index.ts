'use client';

export * from './config';
export * from './provider';
export * from './auth/use-user';
export * from './firestore/use-collection';
export * from './firestore/use-doc';

import { app, auth, db } from './config';
export const initializeFirebase = () => ({ app, auth, db });
