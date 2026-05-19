import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, FlatList, ActivityIndicator, Image, Dimensions, Platform, ScrollView } from 'react-native';
import { WebView } from 'react-native-webview';
import { 
  Search, 
  MapPin, 
  ChevronDown, 
  SlidersHorizontal, 
  Navigation, 
  Crosshair, 
  Map as MapIcon, 
  ChevronLeft, 
  ArrowRight, 
  Star,
  Layers
} from 'lucide-react-native';
import client, { BASE_URL } from '../api/client';

const { width, height } = Dimensions.get('window');

const KABANKALAN_COORDS = [9.9836, 122.8136];

const TYPE_COLORS = {
  boarding_house: '#2563eb',
  apartment:      '#7c3aed',
  bedspace:       '#059669',
};

const MapFinderScreen = ({ navigation }) => {
  const webViewRef = useRef(null);
  const [barangays, setBarangays] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    barangay_id: '',
    sort: 'newest',
    price_min: '',
    price_max: '',
    gender: 'any',
  });

  useEffect(() => {
    const fetchBarangays = async () => {
      try {
        const res = await client.get('api/get-home-data.php');
        if (res.data.success) setBarangays(res.data.barangays);
      } catch (err) {
        console.error('Failed to load barangays:', err);
      }
    };
    fetchBarangays();
  }, []);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    try {
      let query = `?sort=${filters.sort}`;
      if (filters.search) query += `&search=${filters.search}`;
      if (filters.barangay_id) query += `&barangay_id=${filters.barangay_id}`;
      if (filters.price_min) query += `&price_min=${filters.price_min}`;
      if (filters.price_max) query += `&price_max=${filters.price_max}`;
      if (filters.gender !== 'any') query += `&gender=${filters.gender}`;

      const res = await client.get(`api/get-listings.php${query}`);
      if (res.data.success) {
        setListings(res.data.listings);
        updateMapMarkers(res.data.listings);
      }
    } catch (err) {
      console.error('Fetch listings error:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchListings();
    }, 500);
    return () => clearTimeout(timer);
  }, [fetchListings]);

  const updateMapMarkers = (listingsData) => {
    if (!webViewRef.current) return;
    const js = `window.updateMarkers(${JSON.stringify(listingsData)});`;
    webViewRef.current.injectJavaScript(js);
  };

  const handleGeolocate = () => {
    if (!webViewRef.current) return;
    webViewRef.current.injectJavaScript(`window.map.setView([${KABANKALAN_COORDS}], 15);`);
  };

  const getImageUrl = (path) => {
    if (!path) return 'https://via.placeholder.com/150';
    if (path.startsWith('http')) return path;
    if (path.startsWith('/')) {
      const domain = BASE_URL.split('/').slice(0, 3).join('/');
      return domain + path;
    }
    return `${BASE_URL}assets/uploads/${path}`;
  };

  const mapHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        body { margin: 0; padding: 0; }
        #map { height: 100vh; width: 100vw; background: #f1f5f9; }
        .custom-marker {
          width: 24px;
          height: 24px;
          border: 3px solid white;
          border-radius: 50%;
          box-shadow: 0 2px 5px rgba(0,0,0,0.3);
        }
        .leaflet-popup-content-wrapper {
          border-radius: 16px;
          padding: 5px;
        }
        .popup-card {
          font-family: system-ui, -apple-system, sans-serif;
          width: 150px;
        }
        .popup-title {
          font-weight: 900;
          font-size: 12px;
          color: #1e293b;
          margin-bottom: 4px;
          text-transform: uppercase;
        }
        .popup-price {
          font-weight: 900;
          color: #2563eb;
          font-size: 11px;
        }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        var map = L.map('map', { zoomControl: false }).setView([${KABANKALAN_COORDS}], 13);
        window.map = map;
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap'
        }).addTo(map);

        var markers = L.layerGroup().addTo(map);

        window.updateMarkers = function(listings) {
          markers.clearLayers();
          listings.forEach(function(l) {
            if (!l.latitude || !l.longitude) return;
            
            var color = "${TYPE_COLORS.boarding_house}";
            if (l.type === 'apartment') color = "${TYPE_COLORS.apartment}";
            if (l.type === 'bedspace') color = "${TYPE_COLORS.bedspace}";

            var icon = L.divIcon({
              className: 'custom-marker',
              html: '<div style="width:100%;height:100%;background:' + color + ';border-radius:50%;"></div>',
              iconSize: [24, 24],
              iconAnchor: [12, 12]
            });

            var marker = L.marker([l.latitude, l.longitude], { icon: icon }).addTo(markers);
            
            var popupContent = '<div class="popup-card">' +
              '<div class="popup-title">' + l.title + '</div>' +
              '<div class="popup-price">₱' + l.price_min.toLocaleString() + '</div>' +
              '</div>';
            
            marker.bindPopup(popupContent);
            marker.on('click', function() {
              window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'marker_click', id: l.id }));
            });
          });
        };
      </script>
    </body>
    </html>
  `;

  const onMessage = (event) => {
    const data = JSON.parse(event.nativeEvent.data);
    if (data.type === 'marker_click') {
      navigation.navigate('ListingDetail', { listingId: data.id });
    }
  };

  const renderListingCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.listingCard}
      onPress={() => navigation.navigate('ListingDetail', { listingId: item.id })}
      activeOpacity={0.9}
    >
      <Image source={{ uri: getImageUrl(item.primary_image) }} style={styles.cardImage} />
      <View style={styles.cardInfo}>
        <View style={styles.cardHeader}>
          <View style={[styles.typeBadge, { backgroundColor: TYPE_COLORS[item.type] || '#64748b' }]}>
            <Text style={styles.typeText}>{item.type?.replace('_', ' ').toUpperCase()}</Text>
          </View>
          <View style={styles.ratingBox}>
            <Star size={10} color="#f59e0b" fill="#f59e0b" />
            <Text style={styles.ratingText}>{item.avg_rating || '5.0'}</Text>
          </View>
        </View>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.cardPrice}>₱{(item.price_min || 0).toLocaleString()} / mo</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Map View using WebView + Leaflet */}
      <View style={styles.mapContainer}>
        <WebView
          ref={webViewRef}
          originWhitelist={['*']}
          source={{ html: mapHtml }}
          style={styles.map}
          onMessage={onMessage}
          scrollEnabled={false}
        />
      </View>

      {/* Header Overlay */}
      <View style={styles.header}>
        <View style={styles.searchRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color="#1e293b" />
          </TouchableOpacity>
          <View style={styles.searchInner}>
            <Search size={18} color="#94a3b8" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search area..."
              value={filters.search}
              onChangeText={(val) => setFilters({...filters, search: val})}
            />
          </View>
          <TouchableOpacity style={styles.filterBtn}>
            <SlidersHorizontal size={20} color="#2563eb" />
          </TouchableOpacity>
        </View>

        <View style={styles.quickFilters}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            {barangays.map(b => (
              <TouchableOpacity 
                key={b.id} 
                style={[styles.filterChip, filters.barangay_id === b.id.toString() && styles.filterChipActive]}
                onPress={() => setFilters({...filters, barangay_id: filters.barangay_id === b.id.toString() ? '' : b.id.toString()})}
              >
                <Text style={[styles.filterChipText, filters.barangay_id === b.id.toString() && styles.filterChipTextActive]}>{b.name.toUpperCase()}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* Floating Controls */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlBtn} onPress={handleGeolocate}>
          <Navigation size={20} color="#1e293b" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.controlBtn}>
          <Layers size={20} color="#1e293b" />
        </TouchableOpacity>
      </View>

      {/* Listings Carousel */}
      <View style={styles.listingsPanel}>
        {loading ? (
          <ActivityIndicator color="#2563eb" style={styles.loader} />
        ) : (
          <FlatList
            horizontal
            data={listings}
            renderItem={renderListingCard}
            keyExtractor={item => item.id.toString()}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.listingsScroll}
            snapToInterval={width * 0.7 + 20}
            decelerationRate="fast"
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  mapContainer: {
    flex: 1,
    ...StyleSheet.absoluteFillObject,
  },
  map: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 60,
    paddingHorizontal: 20,
    zIndex: 10,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  backBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  searchInner: {
    flex: 1,
    height: 48,
    backgroundColor: '#fff',
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  quickFilters: {
    marginTop: 4,
  },
  filterScroll: {
    gap: 8,
    paddingRight: 20,
  },
  filterChip: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  filterChipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  filterChipText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#64748b',
    letterSpacing: 1,
  },
  filterChipTextActive: {
    color: '#fff',
  },
  controls: {
    position: 'absolute',
    right: 20,
    top: height * 0.3,
    gap: 12,
  },
  controlBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  listingsPanel: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: 40,
  },
  listingsScroll: {
    paddingHorizontal: 20,
    gap: 16,
  },
  listingCard: {
    width: width * 0.7,
    backgroundColor: '#fff',
    borderRadius: 24,
    overflow: 'hidden',
    flexDirection: 'row',
    padding: 12,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  cardImage: {
    width: 100,
    height: 100,
    borderRadius: 16,
  },
  cardInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeText: {
    color: '#fff',
    fontSize: 8,
    fontWeight: '900',
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#1e293b',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#1e293b',
    marginBottom: 4,
  },
  cardPrice: {
    fontSize: 13,
    fontWeight: '900',
    color: '#2563eb',
  },
  loader: {
    marginBottom: 20,
  },
});

export default MapFinderScreen;
