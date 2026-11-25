import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';
import { C, FONT } from '../constants/theme';
import { CRAFT_IMAGES } from '../data/craftArt';
import { DEMO_ACCOUNTS } from '../data/marketplace';
import { validateAuth } from '../utils/validation';
import { Btn, Field, Chip, Err } from '../components/ui';

export default function AuthScreen() {
  const { login } = useApp();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('buyer');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  function switchMode(nextMode) {
    setMode(nextMode);
    setErrors({});
    setServerError('');
  }

  async function handleSubmit() {
    if (busy) return;
    setServerError('');
    const nextErrors = validateAuth({ mode, name, email, password });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setBusy(true);
    try {
      const endpoint =
        mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login'
          ? { email: email.trim().toLowerCase(), password }
          : {
              name: name.trim(),
              email: email.trim().toLowerCase(),
              password,
              role,
            };

      const data = await api(endpoint, { method: 'POST', body: payload });
      await login({ token: data.token, user: data.user });
    } catch (err) {
      setServerError(err.message || 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  }

  function fillDemo(demoEmail) {
    setMode('login');
    setEmail(demoEmail);
    setPassword('artisan123');
    setErrors({});
    setServerError('');
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        <LinearGradient
          colors={[C.primary, C.primaryDeep, C.gold]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroBand}
        >
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Ionicons name="sparkles-outline" size={20} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.brandTitle}>Kalaghar</Text>
              <Text style={styles.brandSub}>Made by hand. Bought direct.</Text>
            </View>
          </View>

          <View style={styles.heroFrame}>
            <Image
              source={CRAFT_IMAGES.authHero}
              style={styles.heroImage}
              resizeMode="cover"
            />
          </View>
        </LinearGradient>

        <View style={styles.sheet}>
          <View style={styles.card}>
            <Text style={styles.heading}>
              {mode === 'login' ? 'Welcome back' : 'Create an account'}
            </Text>
            <Text style={styles.subheading}>
              {mode === 'login'
                ? 'Log in to explore verified handmade crafts from Indian artisans.'
                : 'Buy direct from makers or list your handmade crafts.'}
            </Text>

            <Err message={serverError} />

            {mode === 'register' ? (
              <>
                <Text style={styles.roleLabel}>I am joining as</Text>
                <View style={styles.segmentWrap}>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => setRole('buyer')}
                    style={[
                      styles.segmentBtn,
                      role === 'buyer' && styles.segmentBtnActive,
                    ]}
                  >
                    <Ionicons
                      name="bag-handle-outline"
                      size={15}
                      color={role === 'buyer' ? '#FFFFFF' : C.muted}
                    />
                    <Text
                      style={[
                        styles.segmentText,
                        role === 'buyer' && styles.segmentTextActive,
                      ]}
                    >
                      I want to buy
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => setRole('seller')}
                    style={[
                      styles.segmentBtn,
                      role === 'seller' && styles.segmentBtnActive,
                    ]}
                  >
                    <Ionicons
                      name="storefront-outline"
                      size={15}
                      color={role === 'seller' ? '#FFFFFF' : C.muted}
                    />
                    <Text
                      style={[
                        styles.segmentText,
                        role === 'seller' && styles.segmentTextActive,
                      ]}
                    >
                      I'm an artisan
                    </Text>
                  </TouchableOpacity>
                </View>

                <Field
                  label={
                    role === 'seller' ? 'Full name & craft town' : 'Full name'
                  }
                  value={name}
                  onChangeText={setName}
                  placeholder={
                    role === 'seller'
                      ? 'Meera Devi, Kutch'
                      : 'Ananya Sharma'
                  }
                  error={errors.name}
                />
              </>
            ) : null}

            <Field
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="ananya@example.in"
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email}
            />

            <Field
              label="Password"
              rightLabel={mode === 'login' ? 'Forgot password?' : undefined}
              onPressRightLabel={
                mode === 'login'
                  ? () =>
                      Alert.alert(
                        'Demo accounts',
                        'Use buyer@kalaghar.app or meera@kalaghar.app with password artisan123.'
                      )
                  : undefined
              }
              value={password}
              onChangeText={setPassword}
              placeholder={
                mode === 'login'
                  ? 'Enter your password'
                  : 'At least 6 characters'
              }
              secureTextEntry
              autoCapitalize="none"
              error={errors.password}
            />

            <Btn
              title={mode === 'login' ? 'Log In' : 'Create account'}
              onPress={handleSubmit}
              loading={busy}
              disabled={busy}
              style={styles.submitBtn}
            />

            <View style={styles.switchRow}>
              <Text style={styles.switchMute}>
                {mode === 'login'
                  ? 'New here?'
                  : 'Already have an account?'}{' '}
              </Text>
              <TouchableOpacity
                onPress={() =>
                  switchMode(mode === 'login' ? 'register' : 'login')
                }
              >
                <Text style={styles.switchLink}>
                  {mode === 'login' ? 'Create an account' : 'Log in'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.demoBar}>
            <Text style={styles.demoTitle}>
              Quick demo login (password: artisan123)
            </Text>
            <View style={styles.demoChips}>
              {DEMO_ACCOUNTS.map((demo) => (
                <Chip
                  key={demo.email}
                  label={demo.label}
                  selected={email === demo.email}
                  onPress={() => fillDemo(demo.email)}
                />
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: C.bg },
  screen: { flex: 1, backgroundColor: C.bg },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 28,
  },
  heroBand: {
    paddingTop: 48,
    paddingHorizontal: 18,
    paddingBottom: 38,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: {
    fontFamily: FONT.displayBold,
    fontSize: 26,
    color: '#FFFFFF',
    lineHeight: 30,
  },
  brandSub: {
    fontFamily: FONT.body,
    fontSize: 13,
    color: '#FFEEDA',
  },
  heroFrame: {
    backgroundColor: C.card,
    borderRadius: 18,
    padding: 5,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  heroImage: {
    width: '100%',
    height: 158,
    borderRadius: 14,
  },
  sheet: {
    backgroundColor: C.bg,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    marginTop: -20,
    paddingHorizontal: 16,
    paddingTop: 18,
  },
  card: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: C.line,
  },
  heading: {
    fontFamily: FONT.displayBold,
    fontSize: 24,
    color: C.ink,
    marginBottom: 6,
  },
  subheading: {
    fontFamily: FONT.body,
    fontSize: 14,
    color: C.muted,
    lineHeight: 20,
    marginBottom: 18,
  },
  roleLabel: {
    fontFamily: FONT.semibold,
    fontSize: 13,
    color: C.ink,
    marginBottom: 8,
  },
  segmentWrap: {
    flexDirection: 'row',
    backgroundColor: C.bg,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 16,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 11,
  },
  segmentBtnActive: {
    backgroundColor: C.ink,
  },
  segmentText: {
    fontFamily: FONT.semibold,
    fontSize: 13,
    color: C.muted,
  },
  segmentTextActive: {
    color: '#FFFFFF',
  },
  submitBtn: {
    marginTop: 4,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  switchMute: {
    fontFamily: FONT.body,
    fontSize: 13,
    color: C.muted,
  },
  switchLink: {
    fontFamily: FONT.bold,
    fontSize: 13,
    color: C.primary,
  },
  demoBar: {
    marginTop: 16,
    paddingHorizontal: 4,
  },
  demoTitle: {
    fontFamily: FONT.medium,
    fontSize: 12,
    color: C.muted,
    marginBottom: 8,
    textAlign: 'center',
  },
  demoChips: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
});
