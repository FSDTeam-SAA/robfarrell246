/** Loads the Google Maps JavaScript API once, with the browser key from the environment. */

export interface LatLng {
  lat: number;
  lng: number;
}

/** The small part of the Maps API this app uses. */
export interface MapInstance {
  setCenter(center: LatLng): void;
  panTo(center: LatLng): void;
  getZoom(): number | undefined;
  setZoom(zoom: number): void;
  fitBounds(bounds: MapBounds, padding?: number): void;
}
interface MapBounds {
  extend(point: LatLng): MapBounds;
}
interface MapListener {
  remove(): void;
}
export interface MapOverlay {
  setMap(map: MapInstance | null): void;
  addListener(event: string, handler: () => void): MapListener;
}
export interface MapInfoWindow {
  open(options: { map: MapInstance; anchor: MapOverlay }): void;
  close(): void;
  addListener(event: string, handler: () => void): MapListener;
}
export interface MapsApi {
  Map: new (element: HTMLElement, options: object) => MapInstance;
  Marker: new (options: object) => MapOverlay;
  Circle: new (options: object) => MapOverlay;
  InfoWindow: new (options: object) => MapInfoWindow;
  LatLngBounds: new () => MapBounds;
  Size: new (width: number, height: number) => object;
  Point: new (x: number, y: number) => object;
  importLibrary(name: "places"): Promise<PlacesLibrary>;
  importLibrary(name: "geocoding"): Promise<GeocodingLibrary>;
}
interface PlacesLibrary {
  AutocompleteSuggestion: {
    fetchAutocompleteSuggestions(request: object): Promise<{
      suggestions: { placePrediction: { text: { text: string } } | null }[];
    }>;
  };
}
interface GeocodingLibrary {
  Geocoder: new () => {
    geocode(request: { address: string }): Promise<{
      results: { geometry: { location: { lat(): number; lng(): number } } }[];
    }>;
  };
}

declare global {
  interface Window {
    google?: { maps: MapsApi };
    __vblMapsReady?: () => void;
    gm_authFailure?: () => void;
  }
}

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
export const hasMapsKey = API_KEY.length > 0;

let loading: Promise<MapsApi> | null = null;

export function loadGoogleMaps(): Promise<MapsApi> {
  loading ??= new Promise<MapsApi>((resolve, reject) => {
    window.__vblMapsReady = () => {
      if (window.google?.maps) resolve(window.google.maps);
      else reject(new Error("Google Maps did not load."));
    };
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(API_KEY)}&v=weekly&loading=async&callback=__vblMapsReady`;
    script.async = true;
    script.onerror = () => {
      loading = null;
      reject(new Error("Google Maps did not load."));
    };
    document.head.appendChild(script);
  });
  return loading;
}

/** US address suggestions while typing. Empty without a key or when Google refuses. */
export async function suggestAddresses(input: string): Promise<string[]> {
  if (!hasMapsKey || input.trim().length < 4) return [];
  try {
    const maps = await loadGoogleMaps();
    const { AutocompleteSuggestion } = await maps.importLibrary("places");
    const { suggestions } = await AutocompleteSuggestion.fetchAutocompleteSuggestions({
      input,
      includedRegionCodes: ["us"],
    });
    return suggestions.flatMap((item) => item.placePrediction?.text.text ?? []).slice(0, 5);
  } catch {
    return [];
  }
}

export async function geocodeAddress(address: string): Promise<LatLng | null> {
  if (!hasMapsKey || address.trim().length < 8) return null;
  try {
    const maps = await loadGoogleMaps();
    const { Geocoder } = await maps.importLibrary("geocoding");
    const { results } = await new Geocoder().geocode({ address });
    const location = results[0]?.geometry.location;
    return location ? { lat: location.lat(), lng: location.lng() } : null;
  } catch {
    return null;
  }
}
