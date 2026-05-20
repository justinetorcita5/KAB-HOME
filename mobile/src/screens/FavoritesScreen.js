import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, RefreshControl, Dimensions, Platform, Image } from 'react-native';
import { Heart, ArrowRight, Bookmark } from 'lucide-react-native';
import client, { BASE_URL } from '../api/client';
import ListingCard from '../components/ListingCard';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');

const FavoritesScreen = ({ navigation }) => {
  const isWeb = Platform.OS === 'web';
  const [numColumns, setNumColumns] = useState(isWeb && (Dimensions.get('window')?.width || 0) > 768 ? 2 : 1);

  useEffect(() => {
    const updateLayout = () => {
      setNumColumns(isWeb && Dimensions.get('window').width > 768 ? 2 : 1);
    };
    const subscription = Dimensions.addEventListener('change', updateLayout);
    return () => subscription.remove();
  }, [isWeb]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();

  const fetchFavorites = async (isRefreshing = false) => {
    if (isRefreshing) setRefreshing(true);
    try {
      const response = await client.get('api/get-favorites.php');
      if (response.data.success) {
        setFavorites(response.data.favorites);
      }
    } catch (error) {
      if (error.response?.status !== 401) {
        console.error('Error fetching favorites:', error);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchFavorites();
    });
    return unsubscribe;
  }, [navigation]);

  if (loading && !refreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.watermarkContainer}>
        <Image 
          source={{ uri: `${BASE_URL}assets/Capstone_logo.png` }} 
          style={styles.watermark}
          resizeMode="contain"
        />
      </View>
      <View style={styles.header}>
        <Text style={styles.headerSubtitle}>YOUR SAVED HOMES</Text>
        <Text style={styles.headerTitle}>Favorites</Text>
      </View>

      <FlatList
        key={numColumns}
        numColumns={numColumns}
        data={favorites}
        renderItem={({ item }) => (
          <View style={[styles.cardWrapper, numColumns > 1 && { width: '50%' }]}>
            <ListingCard 
              listing={item} 
              onPress={() => navigation.navigate('ListingDetail', { listingId: item.id })}
            />
          </View>
        )}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => fetchFavorites(true)} color="#2563eb" />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIconContainer}>
              <Heart size={48} color="#cbd5e1" fill="#cbd5e1" opacity={0.3} />
            </View>
            <Text style={styles.emptyTitle}>NO FAVORITES YET</Text>
            <Text style={styles.emptyText}>Tap the heart icon on any listing to save it here for quick access later.</Text>
            <TouchableOpacity 
              style={styles.browseBtn}
              onPress={() => navigation.navigate('Home')}
            >
              <Text style={styles.browseBtnText}>START BROWSING</Text>
              <ArrowRight size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  watermarkContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.1,
    zIndex: -1,
  },
  watermark: {
    width: width * 1.5,
    height: width * 1.5,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#fff',
  },
  headerSubtitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#1e293b',
    textTransform: 'uppercase',
    letterSpacing: -1,
  },
  listContent: {
    paddingBottom: 40,
  },
  cardWrapper: {
    paddingHorizontal: 24,
  },
  empty: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 48,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 2,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1e293b',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
    fontWeight: '600',
  },
  browseBtn: {
    backgroundColor: '#2563eb',
    height: 64,
    paddingHorizontal: 32,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  browseBtnText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 12,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});

export default FavoritesScreen;
