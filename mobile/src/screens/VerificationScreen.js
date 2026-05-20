import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Dimensions, Platform } from 'react-native';
import { ChevronLeft, ShieldCheck, Camera, CheckCircle2, AlertCircle, Info } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import { BASE_URL } from '../api/client';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

const VerificationScreen = ({ navigation }) => {
  const { user } = useAuth();
  const isVerified = user?.is_verified == 1;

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
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color="#1e293b" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerSubtitle}>IDENTITY & SECURITY</Text>
          <Text style={styles.headerTitle}>Verification</Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.statusSection}>
          <LinearGradient
            colors={isVerified ? ['#059669', '#10b981'] : ['#2563eb', '#3b82f6']}
            style={styles.statusCard}
          >
            <View style={styles.statusIconBg}>
              {isVerified ? (
                <CheckCircle2 size={40} color="#fff" />
              ) : (
                <ShieldCheck size={40} color="#fff" />
              )}
            </View>
            <Text style={styles.statusTitle}>
              {isVerified ? 'ACCOUNT VERIFIED' : 'GET VERIFIED'}
            </Text>
            <Text style={styles.statusDesc}>
              {isVerified 
                ? 'Your identity has been verified. You have full access to KAB-HOME features.' 
                : 'Verify your identity to build trust and unlock premium features for your listings.'}
            </Text>
          </LinearGradient>
        </View>

        {!isVerified && (
          <View style={styles.stepsSection}>
            <Text style={styles.sectionTitle}>VERIFICATION STEPS</Text>
            
            <View style={styles.stepItem}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>1</Text>
              </View>
              <View style={styles.stepInfo}>
                <Text style={styles.stepTitle}>Valid ID Photo</Text>
                <Text style={styles.stepDescText}>Upload a clear photo of your Government ID (Driver's License, Passport, etc.)</Text>
              </View>
            </View>

            <View style={styles.stepItem}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>2</Text>
              </View>
              <View style={styles.stepInfo}>
                <Text style={styles.stepTitle}>Selfie Verification</Text>
                <Text style={styles.stepDescText}>Take a selfie holding your ID to confirm your identity.</Text>
              </View>
            </View>

            <View style={styles.stepItem}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>3</Text>
              </View>
              <View style={styles.stepInfo}>
                <Text style={styles.stepTitle}>Admin Review</Text>
                <Text style={styles.stepDescText}>Our team will review your documents within 24-48 hours.</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.uploadBtn}>
              <LinearGradient colors={['#2563eb', '#1e40af']} style={styles.uploadBtnInner}>
                <Camera size={20} color="#fff" />
                <Text style={styles.uploadBtnText}>START VERIFICATION</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {isVerified && (
          <View style={styles.verifiedInfo}>
            <View style={styles.infoRow}>
              <Info size={18} color="#94a3b8" />
              <Text style={styles.infoText}>Verified users get a badge on their profile and listings.</Text>
            </View>
            <View style={styles.infoRow}>
              <CheckCircle2 size={18} color="#059669" />
              <Text style={styles.infoText}>Increased trust from potential tenants and landlords.</Text>
            </View>
          </View>
        )}

        <View style={styles.helpSection}>
          <Text style={styles.helpTitle}>Need help with verification?</Text>
          <TouchableOpacity>
            <Text style={styles.helpLink}>Contact Support</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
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
  header: {
    padding: 24,
    paddingTop: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  headerSubtitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 2,
    marginBottom: 4,
    textAlign: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0f172a',
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  statusSection: {
    marginBottom: 32,
  },
  statusCard: {
    padding: 32,
    borderRadius: 40,
    alignItems: 'center',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 10,
  },
  statusIconBg: {
    width: 80,
    height: 80,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  statusTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 2,
    marginBottom: 12,
  },
  statusDesc: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '500',
  },
  stepsSection: {
    gap: 24,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 2,
    marginBottom: 8,
    marginLeft: 4,
  },
  stepItem: {
    flexDirection: 'row',
    gap: 16,
    backgroundColor: '#f8fafc',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepNumberText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
  },
  stepInfo: {
    flex: 1,
    gap: 4,
  },
  stepTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#1e293b',
  },
  stepDescText: {
    fontSize: 12,
    color: '#64748b',
    lineHeight: 18,
    fontWeight: '500',
  },
  uploadBtn: {
    marginTop: 8,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  uploadBtnInner: {
    height: 60,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  uploadBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2,
  },
  verifiedInfo: {
    gap: 16,
    backgroundColor: '#f0fdf4',
    padding: 24,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#dcfce7',
  },
  infoRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#166534',
    fontWeight: '600',
    lineHeight: 20,
  },
  helpSection: {
    marginTop: 40,
    alignItems: 'center',
    gap: 8,
  },
  helpTitle: {
    fontSize: 13,
    color: '#94a3b8',
    fontWeight: '600',
  },
  helpLink: {
    fontSize: 13,
    color: '#2563eb',
    fontWeight: '900',
    textDecorationLine: 'underline',
  },
});

export default VerificationScreen;
