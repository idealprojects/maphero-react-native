import { NativeEventEmitter, NativeModules } from "react-native";

import { CameraMode } from "./types/CameraMode";

interface IMHRNModule {
  CameraModes: {
    Flight: CameraMode.Flight;
    Ease: CameraMode.Ease;
    Linear: CameraMode.Linear;
    None: CameraMode.None;
  };
  StyleURL: {
    Default: URL;
  };
  OfflinePackDownloadState: {
    Inactive: string | number;
    Active: string | number;
    Complete: string | number;
    Unknown?: string | number;
  };
  LineJoin: {
    Bevel: string | number;
    Round: string | number;
    Miter: string | number;
  };
  StyleSource: {
    DefaultSourceID: string;
  };

  setAccessToken(accessToken: string | null): Promise<string | null>;
  getAccessToken(): Promise<string>;
  setConnected(connected: boolean): void;
  setLiveTracking?(options: {
    token: string | null;
    apiUrl: string | null;
    reportErrors: boolean;
  }): void;
}

const MHRNModule: IMHRNModule = Object.create(NativeModules.MHRNModule);

export const {
  CameraModes,
  StyleURL,
  OfflinePackDownloadState,
  LineJoin,
  StyleSource,
  setAccessToken,
  getAccessToken,
  setConnected,
} = MHRNModule;

/** A Live Tracking project a map could not read. */
export interface LiveTrackingError {
  /** The project id named by the style's live source. */
  project: string;
  /** The HTTP status (401, 403, 404, 429, 5xx), or 0 when the server could not be reached. */
  status: number;
  /** What the server said, or the network error. */
  message: string;
}

let liveTrackingErrors: { remove(): void } | null = null;

/**
 * How maps read positions for the Live Tracking sources of their styles.
 *
 * A style can declare `{"type": "live", "project": "<project id>"}` as a source; the map fills it with
 * the project's positions and keeps them moving, and its layers draw them like any GeoJSON source.
 * With nothing set, the API key from {@link setAccessToken} is used, and it needs the
 * "Read locations" Live Tracking permission.
 *
 * `token` is a short-lived viewing token (`mh_lv_...`) your own server mints with a secret key; call
 * this again with a fresh one before it expires. `apiUrl` points at another host; leave it out to keep
 * the default. `onError` is called once when a map cannot read a project (a refused key, an expired
 * token, a deleted project); the map keeps retrying on its own. Each call replaces every earlier
 * setting. Needs MapHero Android/iOS 1.4.0 or later; with older native SDKs it does nothing.
 */
export function setLiveTracking(options: {
  token?: string | null;
  apiUrl?: string | null;
  onError?: (error: LiveTrackingError) => void;
}): void {
  liveTrackingErrors?.remove();
  liveTrackingErrors = null;
  const { onError } = options;
  if (onError && NativeModules.MLRNLogging) {
    liveTrackingErrors = new NativeEventEmitter(
      NativeModules.MLRNLogging,
    ).addListener("LiveTrackingError", (event: LiveTrackingError) =>
      onError(event),
    );
  }
  MHRNModule.setLiveTracking?.({
    token: options.token ?? null,
    apiUrl: options.apiUrl ?? null,
    reportErrors: !!onError,
  });
}
