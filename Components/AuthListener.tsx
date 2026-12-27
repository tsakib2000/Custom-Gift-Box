"use client";

import { useEffect } from "react";
import { useAuth } from "@/app/store";

export default function AuthListener() {
  useEffect(() => {
    useAuth.getState().loadCustomer();
  }, []);

  return null;
}
