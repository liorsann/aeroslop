import { useGetSessionQuery } from '../api/api';

/** The logged-in user, or null. */
export const useUser = () => useGetSessionQuery().data?.user ?? null;
