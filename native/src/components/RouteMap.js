import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View, useWindowDimensions } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import AppText from './AppText';
import { MotionPreferenceContext } from '../context/MotionPreferenceContext';
import { getRoute, placesById, routeCoordinatesAtProgress } from '../data/rideData';
import { colors } from './ui';

const mapEasing = Easing.bezier(0.22, 0.9, 0.24, 1);
const initialRegion = {
  latitude: 17.44,
  longitude: 78.42,
  latitudeDelta: 0.16,
  longitudeDelta: 0.16,
};

function toMapCoordinates(coordinates) {
  return coordinates.map(([longitude, latitude]) => ({ latitude, longitude }));
}

function routeRegion(coordinates, width, height, coveredHeight) {
  if (!coordinates.length) return initialRegion;

  const latitudes = coordinates.map((point) => point[1]);
  const longitudes = coordinates.map((point) => point[0]);
  const minLatitude = Math.min(...latitudes);
  const maxLatitude = Math.max(...latitudes);
  const minLongitude = Math.min(...longitudes);
  const maxLongitude = Math.max(...longitudes);
  const visibleHeight = Math.max(height - coveredHeight - 92, 100);
  const aspect = Math.max(width / visibleHeight, 0.4);
  const latitudeSpan = Math.max(maxLatitude - minLatitude, 0.025) * 1.28;
  const longitudeSpan = Math.max(maxLongitude - minLongitude, 0.025) * 1.28;
  const latitudeDelta = Math.max(latitudeSpan, longitudeSpan / aspect);
  const longitudeDelta = Math.max(longitudeSpan, latitudeDelta * aspect);

  return {
    latitude: (minLatitude + maxLatitude) / 2 - latitudeDelta * 0.18,
    longitude: (minLongitude + maxLongitude) / 2,
    latitudeDelta,
    longitudeDelta,
  };
}

function EndpointMarker({ place, tone }) {
  if (!place) return null;

  return (
    <Marker
      anchor={{ x: 0.5, y: 1 }}
      coordinate={{ latitude: place.lat, longitude: place.lon }}
      tracksViewChanges={false}
    >
      <View style={styles.endpoint}>
        <View style={[styles.endpointDot, tone === 'drop' && styles.endpointDrop]} />
        <AppText style={styles.endpointLabel}>{place.name}</AppText>
      </View>
    </Marker>
  );
}

export default function RouteMap({ enabled, from, to, sheetMaxHeight = 0.78 }) {
  const reduceMotion = useContext(MotionPreferenceContext);
  const { width, height } = useWindowDimensions();
  const mapRef = useRef(null);
  const [routeProgress] = useState(() => new Animated.Value(0));
  const [mapReady, setMapReady] = useState(false);
  const [lineState, setLineState] = useState({ key: null, coordinates: [] });
  const route = useMemo(() => getRoute(from, to), [from, to]);
  const fromPlace = placesById[from];
  const toPlace = from !== to ? placesById[to] : null;
  const routeKey = `${from}:${to}:${enabled}:${sheetMaxHeight}`;

  useEffect(() => {
    if (!enabled || !mapReady) return undefined;

    routeProgress.stopAnimation();
    routeProgress.setValue(0);

    if (!route || route.coords.length < 2) {
      if (fromPlace) {
        mapRef.current?.animateToRegion(
          {
            latitude: fromPlace.lat,
            longitude: fromPlace.lon,
            latitudeDelta: 0.035,
            longitudeDelta: 0.035,
          },
          reduceMotion ? 0 : 450,
        );
      }
      return undefined;
    }

    const fullCoordinates = toMapCoordinates(route.coords);
    const coveredHeight = height * sheetMaxHeight;
    const region = routeRegion(route.coords, width, height, coveredHeight);
    mapRef.current?.animateToRegion(region, reduceMotion ? 0 : 450);

    if (reduceMotion) return undefined;

    let lastUpdate = 0;
    const listenerId = routeProgress.addListener(({ value }) => {
      const now = Date.now();
      if (now - lastUpdate < 24 && value < 1) return;
      lastUpdate = now;
      setLineState({
        key: routeKey,
        coordinates: toMapCoordinates(routeCoordinatesAtProgress(route, value)),
      });
    });
    const animation = Animated.timing(routeProgress, {
      toValue: 1,
      duration: 500,
      easing: mapEasing,
      useNativeDriver: false,
    });

    animation.start(({ finished }) => {
      if (finished) setLineState({ key: routeKey, coordinates: fullCoordinates });
    });

    return () => {
      routeProgress.removeListener(listenerId);
      routeProgress.stopAnimation();
    };
  }, [
    enabled,
    fromPlace,
    height,
    mapReady,
    reduceMotion,
    route,
    routeKey,
    routeProgress,
    sheetMaxHeight,
    width,
  ]);
  const visibleCoordinates =
    enabled && route && route.coords.length > 1
      ? reduceMotion
        ? toMapCoordinates(route.coords)
        : lineState.key === routeKey
          ? lineState.coordinates
          : []
      : [];

  return (
    <View pointerEvents={enabled ? 'auto' : 'none'} style={StyleSheet.absoluteFill}>
      <MapView
        ref={mapRef}
        initialRegion={initialRegion}
        loadingBackgroundColor="#F3F5F8"
        loadingEnabled
        mapPadding={{
          top: 72,
          right: 16,
          bottom: Math.round(height * sheetMaxHeight),
          left: 16,
        }}
        maxZoomLevel={16.5}
        minZoomLevel={9}
        onMapReady={() => setMapReady(true)}
        pitchEnabled={false}
        rotateEnabled={false}
        showsCompass={false}
        showsMyLocationButton={false}
        showsUserLocation={false}
        style={styles.map}
        toolbarEnabled={false}
      >
        {visibleCoordinates.length > 1 ? (
          <Polyline
            coordinates={visibleCoordinates}
            lineCap="round"
            lineJoin="round"
            strokeColor={colors.blue}
            strokeWidth={5}
          />
        ) : null}
        <EndpointMarker place={fromPlace} tone="pickup" />
        <EndpointMarker place={toPlace} tone="drop" />
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  map: { ...StyleSheet.absoluteFillObject },
  endpoint: { alignItems: 'center', gap: 4 },
  endpointDot: {
    backgroundColor: colors.blue,
    borderColor: colors.white,
    borderRadius: 11,
    borderWidth: 3,
    height: 22,
    width: 22,
  },
  endpointDrop: { backgroundColor: colors.green },
  endpointLabel: {
    backgroundColor: colors.white,
    borderRadius: 9,
    color: colors.ink,
    elevation: 4,
    fontSize: 11,
    fontWeight: '700',
    overflow: 'hidden',
    paddingHorizontal: 9,
    paddingVertical: 5,
    shadowColor: colors.ink,
    shadowOffset: { height: 1, width: 0 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
  },
});
