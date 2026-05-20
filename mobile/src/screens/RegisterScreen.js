import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, ScrollView, Image, Dimensions, KeyboardAvoidingView, Platform } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Mail, Lock, User, Phone, AlertCircle, ArrowRight, Home, ShieldCheck } from 'lucide-react-native';
import { BASE_URL } from '../api/client';
import { BlurView } from 'expo-blur';

const { width, height } = Dimensions.get('window');

const RegisterScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirm_password: '',
    phone: '',
    role: 'tenant',
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleRegister = async () => {
    const { name, email, password, confirm_password, phone } = formData;
    if (!name || !email || !password || !phone) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (password !== confirm_password) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    setLoading(true);
    const result = await register(formData);
    setLoading(false);
    if (!result.success) {
      Alert.alert('Registration Failed', result.error);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Background Watermark */}
        <View style={styles.watermarkContainer}>
          <Image 
            source={{ uri: `${BASE_URL}assets/Capstone_logo.png` }} 
            style={styles.watermark}
            resizeMode="contain"
          />
        </View>

        {/* Decorative blobs */}
        <View style={styles.blob1} />
        <View style={styles.blob2} />
        
        <View style={styles.content}>
          <BlurView intensity={20} style={styles.card}>
            <View style={styles.header}>
              <View style={styles.iconContainer}>
                <UserPlus size={32} color="#fff" />
              </View>
              <Text style={styles.title}>JOIN KAB-HOME</Text>
              <Text style={styles.subtitle}>FIND YOUR PERFECT HOME TODAY</Text>
            </View>

            {/* Role Selection */}
            <View style={styles.roleContainer}>
              <TouchableOpacity 
                style={[styles.roleButton, formData.role === 'tenant' && styles.roleButtonActive]}
                onPress={() => setFormData({...formData, role: 'tenant'})}
                activeOpacity={0.8}
              >
                <View style={[styles.roleIcon, formData.role === 'tenant' && styles.roleIconActive]}>
                  <Home size={20} color={formData.role === 'tenant' ? '#2563eb' : '#94a3b8'} />
                </View>
                <Text style={[styles.roleText, formData.role === 'tenant' && styles.roleTextActive]}>RENTER</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.roleButton, formData.role === 'landlord' && styles.roleButtonActive]}
                onPress={() => setFormData({...formData, role: 'landlord'})}
                activeOpacity={0.8}
              >
                <View style={[styles.roleIcon, formData.role === 'landlord' && styles.roleIconActive]}>
                  <ShieldCheck size={20} color={formData.role === 'landlord' ? '#2563eb' : '#94a3b8'} />
                </View>
                <Text style={[styles.roleText, formData.role === 'landlord' && styles.roleTextActive]}>LANDLORD</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>FULL NAME</Text>
                <View style={styles.inputContainer}>
                  <User size={18} color="#94a3b8" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="John Doe"
                    placeholderTextColor="#cbd5e1"
                    value={formData.name}
                    onChangeText={(val) => setFormData({...formData, name: val})}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>EMAIL ADDRESS</Text>
                <View style={styles.inputContainer}>
                  <Mail size={18} color="#94a3b8" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="name@example.com"
                    placeholderTextColor="#cbd5e1"
                    value={formData.email}
                    onChangeText={(val) => setFormData({...formData, email: val})}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>PHONE NUMBER</Text>
                <View style={styles.inputContainer}>
                  <Phone size={18} color="#94a3b8" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="09123456789"
                    placeholderTextColor="#cbd5e1"
                    value={formData.phone}
                    onChangeText={(val) => setFormData({...formData, phone: val})}
                    keyboardType="phone-pad"
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>PASSWORD</Text>
                <View style={styles.inputContainer}>
                  <Lock size={18} color="#94a3b8" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="••••••••"
                    placeholderTextColor="#cbd5e1"
                    value={formData.password}
                    onChangeText={(val) => setFormData({...formData, password: val})}
                    secureTextEntry
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>CONFIRM PASSWORD</Text>
                <View style={styles.inputContainer}>
                  <Lock size={18} color="#94a3b8" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="••••••••"
                    placeholderTextColor="#cbd5e1"
                    value={formData.confirm_password}
                    onChangeText={(val) => setFormData({...formData, confirm_password: val})}
                    secureTextEntry
                  />
                </View>
              </View>
              
              <TouchableOpacity 
                style={[styles.button, loading && styles.buttonDisabled]} 
                onPress={handleRegister}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <View style={styles.buttonInner}>
                    <Text style={styles.buttonText}>CREATE ACCOUNT</Text>
                    <ArrowRight size={18} color="#fff" />
                  </View>
                )}
              </TouchableOpacity>
              
              <View style={styles.footer}>
                <View style={styles.divider} />
                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                  <Text style={styles.linkText}>
                    ALREADY HAVE AN ACCOUNT? <Text style={styles.linkTextAccent}>SIGN IN</Text>
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </BlurView>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    paddingVertical: 40,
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
  blob1: {
    position: 'absolute',
    top: 0,
    right: -width * 0.2,
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    backgroundColor: 'rgba(37, 99, 235, 0.05)',
    zIndex: -1,
  },
  blob2: {
    position: 'absolute',
    bottom: 0,
    left: -width * 0.2,
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    backgroundColor: 'rgba(79, 70, 229, 0.05)',
    zIndex: -1,
  },
  content: {
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    borderRadius: 40,
    padding: 24,
    borderWidth: 1,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.05,
    shadowRadius: 50,
    elevation: 10,
    overflow: 'hidden',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 32,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  title: {
    fontSize: 36,
    fontWeight: '900',
    color: '#1e293b',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 3,
  },
  roleContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
    marginTop: 10,
  },
  roleButton: {
    flex: 1,
    height: 120,
    backgroundColor: '#f8fafc',
    borderRadius: 32,
    justifyContent: 'center',    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#f1f5f9',
    gap: 12,
  },
  roleButtonActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  roleIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  roleIconActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  roleText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  roleTextActive: {
    color: '#fff',
  },
  form: {
    gap: 24,
  },
  inputGroup: {
    gap: 12,
  },
  label: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: 'row',    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 20,
    paddingHorizontal: 20,
    height: 64,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  inputIcon: {
    marginRight: 16,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
  },
  button: {
    height: 72,
    backgroundColor: '#2563eb',
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',    marginTop: 12,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 8,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  footer: {
    marginTop: 40,
    alignItems: 'center',
    paddingBottom: 40,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#f1f5f9',
    marginBottom: 40,
  },
  linkText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  linkTextAccent: {
    color: '#2563eb',
    textDecorationLine: 'underline',
  },
});

export default RegisterScreen;
