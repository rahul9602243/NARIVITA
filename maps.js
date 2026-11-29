import { and, eq } from 'drizzle-orm';
import { env, isProduction } from '../config/env.js';
import { getDb } from '../db/index.js';
import { medicalShops } from '../db/schema.js';
const EARTH_RADIUS_KM = 6371;
function toRad(deg) {
    return (deg * Math.PI) / 180;
}
/**
 * Computes great-circle Haversine distance in kilometers between two coordinates.
 */
export function haversineKm(lat1, lng1, lat2, lng2) {
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(EARTH_RADIUS_KM * c * 100) / 100;
}
/**
 * Finds approved 24x7 medical shops within radiusKm (default 5 km), sorted by distance.
 */
export async function findNearbyEmergencyShops(params) {
    const db = getDb();
    const radiusKm = Math.min(25, Math.max(0.5, params.radiusKm ?? 5));
    const rows = await db
        .select()
        .from(medicalShops)
        .where(and(eq(medicalShops.is24x7, true), eq(medicalShops.status, 'approved')));
    const results = rows
        .map((shop) => ({
        id: shop.id,
        name: shop.name,
        address: shop.address,
        area: shop.area,
        city: shop.city,
        lat: shop.lat,
        lng: shop.lng,
        is24x7: shop.is24x7,
        delivers: shop.delivers,
        deliveryRadiusKm: shop.deliveryRadiusKm,
        phone: shop.phone,
        distanceKm: haversineKm(params.lat, params.lng, shop.lat, shop.lng),
        source: 'database',
    }))
        .filter((shop) => shop.is24x7 && shop.distanceKm <= radiusKm)
        .sort((a, b) => a.distanceKm - b.distanceKm);
    return {
        shops: results,
        mapsConfigured: Boolean(env.GOOGLE_MAPS_KEY),
    };
}
/**
 * Geocodes a street address using Google Geocoding API when GOOGLE_MAPS_KEY is set.
 * Falls back to Jaipur center coordinates in dev/offline mode.
 */
export async function geocodeAddress(address) {
    if (env.GOOGLE_MAPS_KEY) {
        try {
            const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
            url.searchParams.set('address', address);
            url.searchParams.set('key', env.GOOGLE_MAPS_KEY);
            const resp = await fetch(url);
            if (resp.ok) {
                const data = (await resp.json());
                const first = data.results?.[0];
                if (data.status === 'OK' && first) {
                    return {
                        lat: first.geometry.location.lat,
                        lng: first.geometry.location.lng,
                        formattedAddress: first.formatted_address,
                        provider: 'google-geocoding',
                    };
                }
            }
        }
        catch (err) {
            if (!isProduction()) {
                console.warn('[Maps:Geocoding] fallback:', err.message);
            }
        }
    }
    return {
        lat: 26.8851,
        lng: 75.8069,
        formattedAddress: address,
        provider: 'fallback',
    };
}
//# sourceMappingURL=maps.js.map