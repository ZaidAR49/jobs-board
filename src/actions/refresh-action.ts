"use server";

import { revalidatePath } from "next/cache";

export async function refreshJobs() {
  revalidatePath("/");
}
