"use server";

import { getCustomer } from "@/lib/shopify/customer";
import type { Customer } from "@/lib/shopify/types";

export async function loadCustomerAction(): Promise<Customer | null> {
  try {
    return await getCustomer();
  } catch (error) {
    console.error("Could not load the customer:", error);
    return null;
  }
}
