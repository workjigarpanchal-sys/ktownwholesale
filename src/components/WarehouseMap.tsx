import { useState, useEffect, useRef } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { MapPin, ExternalLink } from 'lucide-react';
import type { ContactPageContent } from '../types.ts';

interface WarehouseMapProps {
  businessName: string;
  contact: ContactPageContent;
  quotaExceeded: boolean;
}

interface InnerMapProps {
  businessName: string;
  addressQuery: string;
  fullAddress: string;
  directionsUrl: string;
  fallbackLat: number;
  fallbackLng: number;
}

function ResolvedWarehouseMap({
  businessName,
  addressQuery,
  fullAddress,
  directionsUrl,
  fallbackLat,
  fallbackLng,
}: InnerMapProps) {
  const placesLib = useMapsLibrary('places');
  const [infoOpen, setInfoOpen] = useState(true);
  const [resolvedPos, setResolvedPos] = useState<{ lat: number; lng: number } | null>(null);
  const lastFetchedKeyRef = useRef<string>('');

  useEffect(() => {
    if (!placesLib || !addressQuery.trim()) return;
    if (lastFetchedKeyRef.current === addressQuery) return;

    let cancelled = false;
    const PlaceCtor = placesLib.Place;
    if (!PlaceCtor || typeof PlaceCtor.searchByText !== 'function') {
      lastFetchedKeyRef.current = addressQuery;
      return;
    }

    PlaceCtor.searchByText({
      textQuery: addressQuery,
      fields: ['location', 'formattedAddress'],
      maxResultCount: 1,
    })
      .then((res: { places?: Array<{ location?: { lat: () => number; lng: () => number } }> }) => {
        if (cancelled) return;
        lastFetchedKeyRef.current = addressQuery;
        const loc = res.places?.[0]?.location;
        if (loc) {
          setResolvedPos({ lat: loc.lat(), lng: loc.lng() });
        }
      })
      .catch(() => {
        if (!cancelled) {
          lastFetchedKeyRef.current = addressQuery;
        }
      });

    return () => {
      cancelled = true;
    };
  }, [placesLib, addressQuery]);

  const position = resolvedPos ?? { lat: fallbackLat, lng: fallbackLng };

  return (
    <GoogleMap
      mapId="DEMO_MAP_ID"
      internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
      defaultCenter={position}
      center={position}
      defaultZoom={resolvedPos ? 15 : 12}
      gestureHandling="cooperative"
      disableDefaultUI={false}
      style={{ width: '100%', height: '100%' }}
    >
      <AdvancedMarker
        position={position}
        title={businessName}
        onClick={() => setInfoOpen(true)}
      >
        <Pin
          background="#0b2131"
          borderColor="#0077e6"
          glyphColor="#38bdf8"
        />
      </AdvancedMarker>

      {infoOpen && (
        <InfoWindow
          position={position}
          onCloseClick={() => setInfoOpen(false)}
          pixelOffset={[0, -34]}
        >
          <div className="max-w-[240px] p-1 text-left">
            <p className="text-sm font-semibold text-[#0b2131]">
              {businessName}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {fullAddress}
            </p>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[#0077e6] hover:underline"
            >
              Get Directions
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}

export function WarehouseMap({
  businessName,
  contact,
  quotaExceeded,
}: WarehouseMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  const fallbackLat = Number.isFinite(contact.latitude) ? contact.latitude : 35.9606;
  const fallbackLng = Number.isFinite(contact.longitude) ? contact.longitude : -83.9207;

  const fullAddress = `${contact.streetAddress}, ${contact.city}, ${contact.state} ${contact.zipCode}`;
  const fallbackDirections = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`;
  let directionsUrl = fallbackDirections;
  if (contact.googleMapsUrl) {
    try {
      const parsed = new URL(contact.googleMapsUrl.trim());
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        directionsUrl = parsed.toString();
      }
    } catch {
      directionsUrl = fallbackDirections;
    }
  }

  if (!apiKey || quotaExceeded) {
    return (
      <div className="flex h-[380px] flex-col items-center justify-center rounded-xl border border-slate-200 bg-[#f6f8fa] px-6 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#0b2131] text-white">
          <MapPin className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-semibold text-[#0b2131]">{businessName}</h3>
        <p className="mt-2 max-w-md text-sm text-slate-600">{fullAddress}</p>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#0077e6] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#005fc4]"
        >
          Open in Google Maps
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
      <div className="h-[380px] w-full sm:h-[420px]">
        <APIProvider apiKey={apiKey} language="en" region="US">
          <ResolvedWarehouseMap
            businessName={businessName}
            addressQuery={fullAddress}
            fullAddress={fullAddress}
            directionsUrl={directionsUrl}
            fallbackLat={fallbackLat}
            fallbackLng={fallbackLng}
          />
        </APIProvider>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
        <span>{contact.addressNote || fullAddress}</span>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 font-medium text-[#0077e6] hover:text-[#005fc4]"
        >
          Open Directions
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
