let accessToken: string | null = null;
let onSessionExpiredCallback: (() => void) | null = null;
let onTokenRefreshedCallback: ((token: string) => void) | null = null;

export const tokenStore = {
  getAccessToken(): string | null {
    return accessToken;
  },
  setAccessToken(token: string | null) {
    accessToken = token;
  },
  registerHandlers(handlers: {
    onTokenRefreshed: (token: string) => void;
    onSessionExpired: () => void;
  }) {
    onTokenRefreshedCallback = handlers.onTokenRefreshed;
    onSessionExpiredCallback = handlers.onSessionExpired;
  },
  notifyTokenRefreshed(token: string) {
    accessToken = token;
    onTokenRefreshedCallback?.(token);
  },
  notifySessionExpired() {
    accessToken = null;
    onSessionExpiredCallback?.();
  },
};
