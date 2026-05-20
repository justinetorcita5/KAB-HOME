import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { MapPin, Star, Heart, CheckCircle2 } from 'lucide-react-native';
import { BASE_URL } from '../api/client';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

const ListingCard = ({ listing, onPress }) => {
  const isFav = false; // Later from context
  const isApartment = listing.type === 'apartment';
  const themeColor = isApartment ? ['#e11d48', '#be123c'] : ['#2563eb', '#1e40af'];

  const decodeHTMLEntities = (text) => {
    if (!text) return '';
    const entities = {
      '&#039;': "'",
      '&quot;': '"',
      '&amp;': '&',
      '&lt;': '<',
      '&gt;': '>',
      '&#39;': "'"
    };
    return text.replace(/&#?\w+;/g, (match) => entities[match] || match);
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      {/* Colorful Header Section */}
      <LinearGradient colors={themeColor} style={styles.header}>
        <View style={styles.patternOverlay} />
        
        <Text style={styles.headerTitle} numberOfLines={2}>
          {decodeHTMLEntities(listing.title)}
        </Text>
        
        {/* Badges Overlay */}
        <View style={styles.badgesContainer}>
          {listing.is_featured == 1 && (
            <BlurView intensity={20} style={styles.badgeFeatured}>
              <Star size={10} color="#fff" fill="#fff" />
              <Text style={styles.badgeText}>FEATURED</Text>
            </BlurView>
          )}
          {listing.is_new && (
            <View style={styles.badgeNew}>
              <Text style={styles.badgeText}>NEW</Text>
            </View>
          )}
        </View>

        {/* Favorite Button */}
        <TouchableOpacity style={styles.favBtn}>
          <BlurView intensity={20} style={styles.favBtnBlur}>
            <Heart size={16} color={isFav ? '#ef4444' : '#ffffffb3'} fill={isFav ? '#ef4444' : 'transparent'} />
          </BlurView>
        </TouchableOpacity>

        {/* Low Slots Alert */}
        {listing.available_slots <= 2 && listing.available_slots > 0 && (
          <View style={styles.alertBadge}>
            <Text style={styles.alertText}>🔥 Only {listing.available_slots} slot{listing.available_slots > 1 ? 's' : ''} left!</Text>
          </View>
        )}
      </LinearGradient>

      {/* Content Section */}
      <View style={styles.content}>
        <View style={styles.metaRow}>
          <View style={[styles.typeBadge, { borderColor: isApartment ? '#fb7185' : '#60a5fa', backgroundColor: isApartment ? '#fff1f2' : '#eff6ff' }]}>
            <Text style={[styles.typeText, { color: isApartment ? '#e11d48' : '#2563eb' }]}>
              {listing.type?.replace('_', ' ')}
            </Text>
          </View>
          {listing.landlord_verified && (
            <View style={styles.verifiedBadge}>
              <CheckCircle2 size={12} color="#2563eb" fill="#2563eb" />
              <Text style={styles.verifiedText}>VERIFIED</Text>
            </View>
          )}
        </View>

        <Text style={styles.title} numberOfLines={1}>
          {decodeHTMLEntities(listing.title)} - {listing.barangay}
        </Text>

        <View style={styles.location}>
          <MapPin size={14} color="#3b82f6" />
          <Text style={styles.locationText}>{listing.barangay}</Text>
        </View>
        
        {/* Price and Rating */}
        <View style={styles.footer}>
          <View>
            <Text style={styles.price}>
              ₱{(listing.price_min || 0).toLocaleString()}
            </Text>
            <Text style={styles.period}>
              / MONTH • {listing.available_slots} SLOTS LEFT
            </Text>
          </View>
          
          <View style={styles.ratingContainer}>
            <View style={styles.stars}>
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  size={10} 
                  color={i < Math.floor(listing.avg_rating || 5) ? '#f59e0b' : '#e2e8f0'} 
                  fill={i < Math.floor(listing.avg_rating || 5) ? '#f59e0b' : 'transparent'} 
                />
              ))}
            </View>
            <Text style={styles.ratingText}>{listing.avg_rating || '5.0'}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    marginBottom: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#f1f5f9',
    elevation: 4,
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  header: {
    height: 160,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  patternOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.1,
    backgroundColor: '#fff', // Simplified pattern
  },
  headerTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '900',
    textAlign: 'center',
    zIndex: 10,
  },
  badgesContainer: {
    position: 'absolute',
    top: 12,
    left: 12,
    gap: 6,
    zIndex: 20,
  },
  badgeFeatured: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  badgeNew: {
    backgroundColor: '#22c55e',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
  },
  badgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  favBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 20,
  },
  favBtnBlur: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  alertBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: '#ef4444',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 100,
    zIndex: 20,
  },
  alertText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '900',
  },
  content: {
    padding: 20,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  typeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 100,
    borderWidth: 1,
  },
  typeText: {
    fontSize: 9,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedText: {
    color: '#2563eb',
    fontSize: 10,
    fontWeight: '900',
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1e293b',
    marginBottom: 4,
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 20,
  },
  locationText: {
    color: '#64748b',
    fontSize: 14,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  price: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0f172a',
  },
  period: {
    fontSize: 9,
    color: '#94a3b8',
    fontWeight: '900',
    letterSpacing: 1,
    marginTop: 4,
  },
  ratingContainer: {
    alignItems: 'flex-end',
  },
  stars: {
    flexDirection: 'row',
    gap: 2,
    marginBottom: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#1e293b',
  },
});

export default ListingCard;
