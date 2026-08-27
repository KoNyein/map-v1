import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Dimensions, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useQuery } from '@tanstack/react-query';
import { getEarthquakes, getVolcanoes, getStorms, getWildfires, getFloods, getDrought, getTsunamis } from '../api/disasters';
import { getFlights, getShips } from '../api/tracking';
import { DISASTER_COLORS, THEME } from '../utils/colors';
import FilterPanel from '../components/FilterPanel';
import SOSButton from '../components/SOSButton';
import DetailModal from '../components/DetailModal';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const [filters, setFilters] = useState({
    earthquakes: true, volcanoes: true, storms: true, wildfires: true,
    floods: true, drought: false, tsunamis: true, flights: true, ships: true,
  });
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [region, setRegion] = useState({ latitude: 16.8661, longitude: 96.1951, latitudeDelta: 8, longitudeDelta: 8 });

  const bbox = {
    west: region.longitude - region.longitudeDelta / 2,
    south: region.latitude - region.latitudeDelta / 2,
    east: region.longitude + region.longitudeDelta / 2,
    north: region.latitude + region.latitudeDelta / 2,
  };

  const { data: quakes } = useQuery({ queryKey: ['quakes'], queryFn: getEarthquakes, refetchInterval: 300000 });
  const { data: volcanoes } = useQuery({ queryKey: ['volcanoes'], queryFn: getVolcanoes, refetchInterval: 3600000 });
  const { data: storms } = useQuery({ queryKey: ['storms'], queryFn: getStorms, refetchInterval: 600000 });
  const { data: wildfires } = useQuery({ queryKey: ['wildfires'], queryFn: getWildfires, refetchInterval: 900000 });
  const { data: floods } = useQuery({ queryKey: ['floods'], queryFn: getFloods, refetchInterval: 600000 });
  const { data: drought } = useQuery({ queryKey: ['drought'], queryFn: getDrought, refetchInterval: 3600000 });
  const { data: tsunamis } = useQuery({ queryKey: ['tsunamis'], queryFn: getTsunamis, refetchInterval: 300000 });
  const { data: flights } = useQuery({ queryKey: ['flights', bbox], queryFn: () => getFlights(bbox), refetchInterval: 15000 });
  const { data: ships } = useQuery({ queryKey: ['ships'], queryFn: getShips, refetchInterval: 30000 });

  const onRegionChange = useCallback((r) => setRegion(r), []);

  const toggleFilter = (key) => setFilters(prev => ({ ...prev, [key]: !prev[key] }));

  const renderMarkers = () => {
    const markers = [];

    if (filters.earthquakes && quakes?.features) {
      quakes.features.forEach((q, i) => {
        const [lon, lat] = q.geometry?.coordinates || [];
        const mag = q.properties?.mag || 0;
        if (lat && lon) {
          markers.push(
            <Marker key={`q-${i}`} coordinate={{ latitude: lat, longitude: lon }}
              onPress={() => setSelectedEvent({ type: 'earthquake', data: q.properties, coordinate: { latitude: lat, longitude: lon } })}>
              <View style={[styles.marker, { backgroundColor: DISASTER_COLORS.earthquake, width: 10 + mag * 4, height: 10 + mag * 4 }]}>
                <Text style={styles.markerText}>{mag.toFixed(1)}</Text>
              </View>
            </Marker>
          );
        }
      });
    }

    if (filters.volcanoes && volcanoes?.features) {
      volcanoes.features.forEach((v, i) => {
        const [lon, lat] = v.geometry?.coordinates || [];
        if (lat && lon) {
          markers.push(
            <Marker key={`v-${i}`} coordinate={{ latitude: lat, longitude: lon }}
              onPress={() => setSelectedEvent({ type: 'volcano', data: v.properties, coordinate: { latitude: lat, longitude: lon } })}>
              <View style={[styles.marker, { backgroundColor: DISASTER_COLORS.volcano, borderRadius: 0 }]}>
                <Text style={styles.markerText}>🌋</Text>
              </View>
            </Marker>
          );
        }
      });
    }

    if (filters.storms && storms?.features) {
      storms.features.forEach((s, i) => {
        const [lon, lat] = s.geometry?.coordinates || [];
        if (lat && lon) {
          markers.push(
            <Marker key={`s-${i}`} coordinate={{ latitude: lat, longitude: lon }}
              onPress={() => setSelectedEvent({ type: 'storm', data: s.properties, coordinate: { latitude: lat, longitude: lon } })}>
              <View style={[styles.marker, { backgroundColor: DISASTER_COLORS.storm }]}>
                <Text style={styles.markerText}>🌀</Text>
              </View>
            </Marker>
          );
        }
      });
    }

    if (filters.wildfires && wildfires?.features) {
      wildfires.features.forEach((w, i) => {
        const [lon, lat] = w.geometry?.coordinates || [];
        if (lat && lon) {
          markers.push(
            <Marker key={`w-${i}`} coordinate={{ latitude: lat, longitude: lon }}
              onPress={() => setSelectedEvent({ type: 'wildfire', data: w.properties, coordinate: { latitude: lat, longitude: lon } })}>
              <View style={[styles.marker, { backgroundColor: DISASTER_COLORS.wildfire }]}>
                <Text style={styles.markerText}>🔥</Text>
              </View>
            </Marker>
          );
        }
      });
    }

    if (filters.floods && floods?.features) {
      floods.features.forEach((f, i) => {
        const [lon, lat] = f.geometry?.coordinates || [];
        if (lat && lon) {
          markers.push(
            <Marker key={`f-${i}`} coordinate={{ latitude: lat, longitude: lon }}
              onPress={() => setSelectedEvent({ type: 'flood', data: f.properties, coordinate: { latitude: lat, longitude: lon } })}>
              <View style={[styles.marker, { backgroundColor: DISASTER_COLORS.flood }]}>
                <Text style={styles.markerText}>🌊</Text>
              </View>
            </Marker>
          );
        }
      });
    }

    if (filters.flights && Array.isArray(flights)) {
      flights.slice(0, 200).forEach((f, i) => {
        if (f.lat && f.lon) {
          markers.push(
            <Marker key={`fl-${i}`} coordinate={{ latitude: f.lat, longitude: f.lon }}
              onPress={() => setSelectedEvent({ type: 'flight', data: f, coordinate: { latitude: f.lat, longitude: f.lon } })}>
              <View style={[styles.marker, { backgroundColor: 'transparent', transform: [{ rotate: `${f.track || 0}deg` }] }]}>
                <Text style={{ fontSize: 18 }}>✈️</Text>
              </View>
            </Marker>
          );
        }
      });
    }

    if (filters.ships && ships?.features) {
      ships.features.slice(0, 100).forEach((s, i) => {
        const [lon, lat] = s.geometry?.coordinates || [];
        if (lat && lon) {
          markers.push(
            <Marker key={`sh-${i}`} coordinate={{ latitude: lat, longitude: lon }}
              onPress={() => setSelectedEvent({ type: 'ship', data: s.properties, coordinate: { latitude: lat, longitude: lon } })}>
              <View style={[styles.marker, { backgroundColor: 'transparent' }]}>
                <Text style={{ fontSize: 18 }}>⚓</Text>
              </View>
            </Marker>
          );
        }
      });
    }

    return markers;
  };

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={region}
        onRegionChangeComplete={onRegionChange}
        showsUserLocation={true}
        showsMyLocationButton={true}
      >
        {renderMarkers()}
      </MapView>

      <FilterPanel filters={filters} onToggle={toggleFilter} />

      <SOSButton />

      {selectedEvent && (
        <DetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} navigation={navigation} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { width, height: Dimensions.get('window').height },
  marker: {
    width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#fff',
  },
  markerText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
});
