import { redirect } from "next/navigation";
import { managerRoutes } from "@/routes/manager";

export default function ManagerWorkRequestAliasRoute() {
  redirect(managerRoutes.workRequests);
}
