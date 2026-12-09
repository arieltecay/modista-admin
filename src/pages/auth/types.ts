/** What the login form sends; the page keeps its own shape instead of importing the service's. */
export interface LoginCredentials {
  email: string;
  password: string;
}
