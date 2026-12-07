import { apiRoutes, routes } from "@/_lib/routes";

const LOGOUT_REDIRECT_URL = `${routes.login}?loggedOut=1`;

export async function logoutAndRedirect() {
  const response = await fetch(apiRoutes.auth.logout, {
    method: "POST",
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Logout failed with status ${response.status}`);
  }

  // Use hard navigation to fully reset UI state after auth changes.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(LOGOUT_REDIRECT_URL);
}
