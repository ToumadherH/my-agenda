import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowRight } from 'lucide-react-native';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';
import Layout from '../constants/Layout';
import AnimatedAura from '../components/AnimatedAura';

export default function WelcomeScreen() {
  const router = useRouter();

  const handleGetStarted = () => {
    router.push({ pathname: '/auth', params: { tab: 'signup' } });
  };

  const handleLogIn = () => {
    router.push({ pathname: '/auth', params: { tab: 'login' } });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Subtle Ambient Glow */}
        <View style={styles.ambientTopGlow} />
        <View style={styles.ambientBottomGlow} />

        {/* Top Header */}
        <View style={styles.header}>
          <View style={styles.badge}>
            <View style={styles.badgePulseDot} />
            <Text style={styles.badgeText}>MINDFUL RHYTHM</Text>
          </View>
          <Text style={Typography.displayBrandLarge}>MyAgenda</Text>
        </View>

        {/* Centerpiece Visual & Minimalist Statement */}
        <View style={styles.centerSection}>
          <AnimatedAura />

          <View style={styles.statementBox}>
            <Text style={styles.tagline}>A little space for your everyday.</Text>
            <Text style={styles.subtitle}>Organize your days, your way.</Text>
          </View>

          {/* Micro Cadence 3-Dot Geometric Bar */}
          <View style={styles.cadenceBar}>
            <View style={styles.cadencePillActive} />
            <View style={styles.cadenceDot} />
            <View style={styles.cadenceDot} />
          </View>
        </View>

        {/* Bottom Interactive Zone */}
        <View style={styles.footer}>
          {/* Primary CTA */}
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleGetStarted}
            activeOpacity={0.88}
          >
            <Text style={styles.primaryButtonText}>Get Started</Text>
            <ArrowRight size={18} color={Colors.onPrimary} style={styles.btnIcon} />
          </TouchableOpacity>

          {/* Secondary CTA */}
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleLogIn}
            activeOpacity={0.88}
          >
            <Text style={styles.secondaryButtonText}>Log In</Text>
          </TouchableOpacity>

          {/* Architectural Footer Caption */}
          <Text style={styles.footerCaption}>
            Tactile Simplicity • Private by Design
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  container: {
    flex: 1,
    paddingHorizontal: Layout.Spacing.margin,
    justifyContent: 'space-between',
    paddingVertical: Layout.Spacing.md,
    position: 'relative',
    overflow: 'hidden',
  },
  ambientTopGlow: {
    position: 'absolute',
    top: -50,
    alignSelf: 'center',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: '#FFD9E2',
    opacity: 0.35,
  },
  ambientBottomGlow: {
    position: 'absolute',
    bottom: 40,
    right: -40,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#F4DDE4',
    opacity: 0.45,
  },
  header: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: Layout.Spacing.lg,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Layout.BorderRadius.full,
    backgroundColor: Colors.surfaceContainer,
    marginBottom: Layout.Spacing.sm,
  },
  badgePulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
  badgeText: {
    ...Typography.labelCaps,
    color: Colors.onSurfaceVariant,
    letterSpacing: 1.2,
  },
  centerSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 'auto',
  },
  statementBox: {
    alignItems: 'center',
    marginTop: Layout.Spacing.md,
    paddingHorizontal: Layout.Spacing.sm,
  },
  tagline: {
    ...Typography.headlineSm,
    color: Colors.onSurface,
    textAlign: 'center',
    fontWeight: '700',
  },
  subtitle: {
    ...Typography.bodyMd,
    color: Colors.secondary,
    textAlign: 'center',
    marginTop: 6,
  },
  cadenceBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Layout.Spacing.lg,
    opacity: 0.75,
  },
  cadencePillActive: {
    width: 24,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.primaryContainer,
  },
  cadenceDot: {
    width: 6,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.outlineVariant,
  },
  footer: {
    width: '100%',
    gap: Layout.Spacing.sm,
    paddingBottom: Layout.Spacing.sm,
  },
  primaryButton: {
    height: 50,
    borderRadius: Layout.BorderRadius.lg,
    backgroundColor: Colors.primaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...Layout.Shadows.subtle,
  },
  primaryButtonText: {
    ...Typography.labelLg,
    color: Colors.onPrimary,
    fontWeight: '700',
  },
  btnIcon: {
    marginLeft: 6,
  },
  secondaryButton: {
    height: 50,
    borderRadius: Layout.BorderRadius.lg,
    backgroundColor: Colors.surfaceContainerLowest,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    ...Layout.Shadows.subtle,
  },
  secondaryButtonText: {
    ...Typography.labelLg,
    color: Colors.secondary,
    fontWeight: '600',
  },
  footerCaption: {
    ...Typography.labelCaps,
    textAlign: 'center',
    color: Colors.outline,
    marginTop: Layout.Spacing.xs,
    letterSpacing: 1.5,
  },
});
