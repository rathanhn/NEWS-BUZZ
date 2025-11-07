"use client";

import { useUser } from "@/firebase";

// This is a backward-compatible export to avoid breaking changes.
// The new useUser hook should be used instead.
const useAuth = useUser;

export { useAuth };
