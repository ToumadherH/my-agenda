import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Calendar, Eye, EyeOff, Lock } from 'lucide-react-native';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';
import Layout from '../constants/Layout';
import { useAuth } from '../contexts/AuthContext';

// Zod Validation Schemas
const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const signupSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(8, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords must match',
    path: ['confirmPassword'],
  });

type LoginFormData = z.infer<typeof loginSchema>;
type SignupFormData = z.infer<typeof signupSchema>;

export default function AuthScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [activeTab, setActiveTab] = useState<'signup' | 'login'>('signup');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const { login, register } = useAuth();

  useEffect(() => {
    if (params.tab === 'login') {
      setActiveTab('login');
    } else if (params.tab === 'signup') {
      setActiveTab('signup');
    }
  }, [params.tab]);

  // Login Form
  const {
    control: loginControl,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  // Signup Form
  const {
    control: signupControl,
    handleSubmit: handleSignupSubmit,
    formState: { errors: signupErrors },
  } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const onLogin = async (data: LoginFormData) => {
    setAuthError(null);
    setIsSubmitting(true);
    const result = await login(data.email, data.password);
    setIsSubmitting(false);

    if (result.success) {
      router.replace('/(tabs)');
    } else {
      setAuthError(result.error || 'Login failed');
    }
  };

  const onSignup = async (data: SignupFormData) => {
    setAuthError(null);
    setIsSubmitting(true);
    const result = await register(data.name, data.email, data.password);
    setIsSubmitting(false);

    if (result.success) {
      router.replace('/(tabs)');
    } else {
      setAuthError(result.error || 'Registration failed');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardContainer}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Brand Header */}
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <Calendar size={24} color={Colors.primary} />
            </View>
            <Text style={Typography.displayBrand}>MyAgenda</Text>
            <Text style={styles.headerSubtitle}>
              Intentional planning for mindful days
            </Text>
          </View>

          {/* Segmented Control Switcher */}
          <View style={styles.segmentedControl}>
            <TouchableOpacity
              style={[
                styles.segmentButton,
                activeTab === 'signup' && styles.segmentButtonActive,
              ]}
              onPress={() => {
                setActiveTab('signup');
                setAuthError(null);
              }}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  Typography.labelLg,
                  activeTab === 'signup'
                    ? styles.segmentTextActive
                    : styles.segmentTextInactive,
                ]}
              >
                Sign Up
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.segmentButton,
                activeTab === 'login' && styles.segmentButtonActive,
              ]}
              onPress={() => {
                setActiveTab('login');
                setAuthError(null);
              }}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  Typography.labelLg,
                  activeTab === 'login'
                    ? styles.segmentTextActive
                    : styles.segmentTextInactive,
                ]}
              >
                Log In
              </Text>
            </TouchableOpacity>
          </View>

          {/* Error Banner */}
          {authError && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{authError}</Text>
            </View>
          )}

          {/* Form Views */}
          {activeTab === 'signup' ? (
            /* Sign Up Panel */
            <View style={styles.formPanel}>
              {/* Name */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Full Name</Text>
                <Controller
                  control={signupControl}
                  name="name"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={styles.input}
                      placeholder="e.g. Sarah Jenkins"
                      placeholderTextColor={Colors.outline}
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      autoCapitalize="words"
                    />
                  )}
                />
                {signupErrors.name && (
                  <Text style={styles.fieldError}>{signupErrors.name.message}</Text>
                )}
              </View>

              {/* Email */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Email Address</Text>
                <Controller
                  control={signupControl}
                  name="email"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={styles.input}
                      placeholder="e.g. sarah@example.com"
                      placeholderTextColor={Colors.outline}
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  )}
                />
                {signupErrors.email && (
                  <Text style={styles.fieldError}>{signupErrors.email.message}</Text>
                )}
              </View>

              {/* Password */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Password</Text>
                <View style={styles.inputWrapper}>
                  <Controller
                    control={signupControl}
                    name="password"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <TextInput
                        style={[styles.input, styles.inputWithIcon]}
                        placeholder="At least 8 characters"
                        placeholderTextColor={Colors.outline}
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                      />
                    )}
                  />
                  <TouchableOpacity
                    style={styles.eyeIcon}
                    onPress={() => setShowPassword(!showPassword)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    {showPassword ? (
                      <EyeOff size={18} color={Colors.outline} />
                    ) : (
                      <Eye size={18} color={Colors.outline} />
                    )}
                  </TouchableOpacity>
                </View>
                {signupErrors.password && (
                  <Text style={styles.fieldError}>
                    {signupErrors.password.message}
                  </Text>
                )}
              </View>

              {/* Confirm Password */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Confirm Password</Text>
                <View style={styles.inputWrapper}>
                  <Controller
                    control={signupControl}
                    name="confirmPassword"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <TextInput
                        style={[styles.input, styles.inputWithIcon]}
                        placeholder="Re-enter your password"
                        placeholderTextColor={Colors.outline}
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        secureTextEntry={!showConfirmPassword}
                        autoCapitalize="none"
                      />
                    )}
                  />
                  <TouchableOpacity
                    style={styles.eyeIcon}
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} color={Colors.outline} />
                    ) : (
                      <Eye size={18} color={Colors.outline} />
                    )}
                  </TouchableOpacity>
                </View>
                {signupErrors.confirmPassword && (
                  <Text style={styles.fieldError}>
                    {signupErrors.confirmPassword.message}
                  </Text>
                )}
                <Text style={styles.helperText}>
                  • Passwords must match and contain at least 8 characters
                </Text>
              </View>

              {/* Submit CTA */}
              <TouchableOpacity
                style={styles.submitBtn}
                onPress={() => handleSignupSubmit(onSignup)()}
                disabled={isSubmitting}
                activeOpacity={0.88}
              >
                {isSubmitting ? (
                  <ActivityIndicator color={Colors.onPrimary} />
                ) : (
                  <Text style={styles.submitBtnText}>Create Account</Text>
                )}
              </TouchableOpacity>

              {/* Alternate switch */}
              <View style={styles.switchRow}>
                <Text style={Typography.bodyMd}>Already have an account?</Text>
                <TouchableOpacity
                  onPress={() => {
                    setActiveTab('login');
                    setAuthError(null);
                  }}
                >
                  <Text style={styles.switchLink}>Log In</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            /* Log In Panel */
            <View style={styles.formPanel}>
              {/* Email */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Email Address</Text>
                <Controller
                  control={loginControl}
                  name="email"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      style={styles.input}
                      placeholder="e.g. sarah@example.com"
                      placeholderTextColor={Colors.outline}
                      value={value}
                      onBlur={onBlur}
                      onChangeText={onChange}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  )}
                />
                {loginErrors.email && (
                  <Text style={styles.fieldError}>{loginErrors.email.message}</Text>
                )}
              </View>

              {/* Password */}
              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.fieldLabel}>Password</Text>
                  <TouchableOpacity
                    onPress={() =>
                      Alert.alert(
                        'Password Recovery',
                        'A reset link will be sent to your registered email address.'
                      )
                    }
                  >
                    <Text style={styles.forgotLink}>Forgot Password?</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.inputWrapper}>
                  <Controller
                    control={loginControl}
                    name="password"
                    render={({ field: { onChange, onBlur, value } }) => (
                      <TextInput
                        style={[styles.input, styles.inputWithIcon]}
                        placeholder="Enter your password"
                        placeholderTextColor={Colors.outline}
                        value={value}
                        onBlur={onBlur}
                        onChangeText={onChange}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                      />
                    )}
                  />
                  <TouchableOpacity
                    style={styles.eyeIcon}
                    onPress={() => setShowPassword(!showPassword)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    {showPassword ? (
                      <EyeOff size={18} color={Colors.outline} />
                    ) : (
                      <Eye size={18} color={Colors.outline} />
                    )}
                  </TouchableOpacity>
                </View>
                {loginErrors.password && (
                  <Text style={styles.fieldError}>
                    {loginErrors.password.message}
                  </Text>
                )}
              </View>

              {/* Submit CTA */}
              <TouchableOpacity
                style={styles.submitBtn}
                onPress={() => handleLoginSubmit(onLogin)()}
                disabled={isSubmitting}
                activeOpacity={0.88}
              >
                {isSubmitting ? (
                  <ActivityIndicator color={Colors.onPrimary} />
                ) : (
                  <Text style={styles.submitBtnText}>Log In</Text>
                )}
              </TouchableOpacity>

              {/* Alternate switch */}
              <View style={styles.switchRow}>
                <Text style={Typography.bodyMd}>Don't have an account?</Text>
                <TouchableOpacity
                  onPress={() => {
                    setActiveTab('signup');
                    setAuthError(null);
                  }}
                >
                  <Text style={styles.switchLink}>Sign Up</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Privacy & Encryption Note Card */}
          <View style={styles.trustCard}>
            <View style={styles.trustIconCircle}>
              <Lock size={16} color={Colors.primary} />
            </View>
            <View style={styles.trustTextCol}>
              <Text style={styles.trustTitle}>End-to-End Encrypted Agendas</Text>
              <Text style={styles.trustSubtitle}>
                Your focus blocks, reflections, and schedules stay strictly private to
                your verified devices.
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Layout.Spacing.margin,
    paddingVertical: Layout.Spacing.lg,
  },
  header: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: Layout.Spacing.lg,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Layout.Spacing.sm,
    ...Layout.Shadows.subtle,
  },
  headerSubtitle: {
    ...Typography.bodySm,
    color: Colors.secondary,
    marginTop: 4,
    letterSpacing: 0.3,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceContainer,
    borderRadius: Layout.BorderRadius.lg,
    padding: 4,
    marginBottom: Layout.Spacing.lg,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Layout.BorderRadius.md,
  },
  segmentButtonActive: {
    backgroundColor: Colors.primaryContainer,
    ...Layout.Shadows.subtle,
  },
  segmentTextActive: {
    color: Colors.onPrimary,
    fontWeight: '700',
  },
  segmentTextInactive: {
    color: Colors.secondary,
  },
  errorBanner: {
    backgroundColor: Colors.errorContainer,
    borderRadius: Layout.BorderRadius.md,
    padding: Layout.Spacing.sm,
    marginBottom: Layout.Spacing.md,
  },
  errorBannerText: {
    ...Typography.bodySm,
    color: Colors.onErrorContainer,
    textAlign: 'center',
  },
  formPanel: {
    gap: Layout.Spacing.md,
  },
  fieldGroup: {
    gap: 4,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldLabel: {
    ...Typography.labelMd,
    color: Colors.secondary,
  },
  forgotLink: {
    ...Typography.labelMd,
    color: Colors.primary,
  },
  inputWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    backgroundColor: Colors.surfaceContainerLowest,
    color: Colors.onSurface,
    ...Typography.bodyMd,
    borderRadius: Layout.BorderRadius.lg,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    ...Layout.Shadows.subtle,
  },
  inputWithIcon: {
    paddingRight: 44,
  },
  eyeIcon: {
    position: 'absolute',
    right: 14,
  },
  fieldError: {
    ...Typography.bodySm,
    color: Colors.error,
    marginTop: 2,
  },
  helperText: {
    ...Typography.bodySm,
    color: Colors.outline,
    marginTop: 4,
  },
  submitBtn: {
    height: 50,
    borderRadius: Layout.BorderRadius.lg,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Layout.Spacing.xs,
    ...Layout.Shadows.subtle,
  },
  submitBtnText: {
    ...Typography.labelLg,
    color: Colors.onPrimary,
    fontWeight: '700',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: Layout.Spacing.xs,
  },
  switchLink: {
    ...Typography.labelLg,
    color: Colors.primary,
    fontWeight: '700',
  },
  trustCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: Layout.BorderRadius.lg,
    padding: Layout.Spacing.md,
    marginTop: Layout.Spacing.xl,
    gap: Layout.Spacing.sm,
    ...Layout.Shadows.subtle,
  },
  trustIconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  trustTextCol: {
    flex: 1,
  },
  trustTitle: {
    ...Typography.labelMd,
    color: Colors.onSurface,
    fontWeight: '700',
  },
  trustSubtitle: {
    ...Typography.bodySm,
    color: Colors.secondary,
    marginTop: 2,
    lineHeight: 18,
  },
});
