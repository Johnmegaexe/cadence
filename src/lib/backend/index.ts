import { isDevMockEnabled } from '../env';
import { devMockBackend } from './devMockBackend';
import { supabaseBackend } from './supabaseBackend';
import type { BackendAdapter } from './types';

let activeBackend: BackendAdapter = isDevMockEnabled ? devMockBackend : supabaseBackend;

export function getBackend(): BackendAdapter {
  return activeBackend;
}

/** Used strictly by automated tests to inject the isolated mock backend. */
export function setBackendForTests(adapter: BackendAdapter) {
  activeBackend = adapter;
}

export type { BackendAdapter, AuthResult, AuthChangeEvent } from './types';
