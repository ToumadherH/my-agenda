import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  Camera,
  Edit2,
  CheckCircle2,
  User as UserIcon,
  Lock,
  Shield,
  Bell,
  RefreshCw,
  Palette,
  Info,
  LogOut,
  ChevronRight,
} from 'lucide-react-native';
import Colors from '../constants/Colors';
import Typography from '../constants/Typography';
import Layout from '../constants/Layout';
import ModalSheet from '../components/ModalSheet';
import { useAuth } from '../contexts/AuthContext';
import * as userService from '../services/userService';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, updateProfile, updatePreferences } = useAuth();

  // Preferences local switch states
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    user?.preferences.notifications ?? true
  );
  const [calendarSyncEnabled, setCalendarSyncEnabled] = useState(
    user?.preferences.calendarSync ?? true
  );

  // Edit Profile Modal states
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name || 'Sarah Jenkins');
  const [emailInput, setEmailInput] = useState(user?.email || 'sarah.jenkins@example.com');

  // Change Password Modal states
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmNewPasswordInput, setConfirmNewPasswordInput] = useState('');

  const handleToggleNotifications = async (val: boolean) => {
    setNotificationsEnabled(val);
    await updatePreferences({ notifications: val });
  };

  const handleToggleCalendarSync = async (val: boolean) => {
    setCalendarSyncEnabled(val);
    await updatePreferences({ calendarSync: val });
  };

  const handleSaveProfile = async () => {
    if (!nameInput.trim() || !emailInput.trim()) {
      Alert.alert('Required', 'Please fill in both name and email.');
      return;
    }
    const res = await updateProfile(nameInput.trim(), emailInput.trim());
    if (res.success) {
      setProfileModalVisible(false);
      Alert.alert('Success', 'Profile updated successfully.');
    } else {
      Alert.alert('Error', res.error || 'Failed to update profile.');
    }
  };

  const handleSavePassword = async () => {
    if (newPasswordInput.length < 8) {
      Alert.alert('Invalid', 'Password must be at least 8 characters.');
      return;
    }
    if (newPasswordInput !== confirmNewPasswordInput) {
      Alert.alert('Mismatch', 'Passwords do not match.');
      return;
    }
    if (user) {
      await userService.updateUserPassword(user.id, newPasswordInput);
      setPasswordModalVisible(false);
      setNewPasswordInput('');
      setConfirmNewPasswordInput('');
      Alert.alert('Success', 'Password updated successfully.');
    }
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out of MyAgenda?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/welcome');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* Top Profile Header */}
      <View style={styles.topNav}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ChevronLeft size={22} color={Colors.onSurface} />
        </TouchableOpacity>

        <Text style={Typography.headlineSm}>Profile</Text>

        <View style={styles.avatarBubble}>
          <Text style={styles.avatarBubbleText}>{user?.avatarInitials || 'SJ'}</Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Brand Logotype */}
        <View style={styles.brandTitleContainer}>
          <Text style={Typography.displayBrand}>MyAgenda</Text>
        </View>

        {/* User Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarLargeText}>
              {user?.avatarInitials || 'SJ'}
            </Text>
            <TouchableOpacity
              style={styles.cameraBadge}
              onPress={() =>
                Alert.alert(
                  'Profile Picture',
                  'Photo upload will connect to camera / photo library.'
                )
              }
              activeOpacity={0.8}
            >
              <Camera size={14} color={Colors.onPrimary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.userName}>{user?.name || 'Sarah Jenkins'}</Text>
          <Text style={styles.userEmail}>
            {user?.email || 'sarah.jenkins@example.com'}
          </Text>

          <View style={styles.proSubscriberPill}>
            <Text style={styles.proSubscriberText}>PRO SUBSCRIBER</Text>
          </View>

          <TouchableOpacity
            style={styles.editProfileBtn}
            onPress={() => {
              setNameInput(user?.name || '');
              setEmailInput(user?.email || '');
              setProfileModalVisible(true);
            }}
            activeOpacity={0.8}
          >
            <Edit2 size={15} color={Colors.secondary} />
            <Text style={styles.editProfileBtnText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Productivity Insights */}
        <View style={styles.insightsCard}>
          <View style={styles.insightsLeft}>
            <View style={styles.insightIconCircle}>
              <CheckCircle2 size={20} color={Colors.primary} />
            </View>
            <View>
              <Text style={styles.insightTitle}>Weekly Flow</Text>
              <Text style={styles.insightSub}>42 mindful tasks completed</Text>
            </View>
          </View>
          <Text style={styles.flowPercentage}>94%</Text>
        </View>

        {/* Settings Group 1: Account & Security */}
        <View style={styles.sectionHeader}>
          <Text style={Typography.labelCaps}>ACCOUNT & SECURITY</Text>
        </View>
        <View style={styles.groupedCard}>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => {
              setNameInput(user?.name || '');
              setEmailInput(user?.email || '');
              setProfileModalVisible(true);
            }}
            activeOpacity={0.7}
          >
            <View style={styles.settingRowLeft}>
              <View style={styles.settingIconBox}>
                <UserIcon size={18} color={Colors.secondary} />
              </View>
              <View>
                <Text style={styles.settingTitle}>Personal Information</Text>
                <Text style={styles.settingSubtitle}>Name, Email</Text>
              </View>
            </View>
            <ChevronRight size={18} color={Colors.outline} />
          </TouchableOpacity>

          <View style={styles.rowDivider} />

          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setPasswordModalVisible(true)}
            activeOpacity={0.7}
          >
            <View style={styles.settingRowLeft}>
              <View style={styles.settingIconBox}>
                <Lock size={18} color={Colors.secondary} />
              </View>
              <View>
                <Text style={styles.settingTitle}>Password & Security</Text>
                <Text style={styles.settingSubtitle}>Update your password</Text>
              </View>
            </View>
            <ChevronRight size={18} color={Colors.outline} />
          </TouchableOpacity>

          <View style={styles.rowDivider} />

          <View style={styles.settingRow}>
            <View style={styles.settingRowLeft}>
              <View style={styles.settingIconBox}>
                <Shield size={18} color={Colors.secondary} />
              </View>
              <View>
                <Text style={styles.settingTitle}>Data & Privacy</Text>
                <Text style={styles.settingSubtitle}>
                  End-to-End Encryption active
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Settings Group 2: Preferences & Workflow */}
        <View style={styles.sectionHeader}>
          <Text style={Typography.labelCaps}>PREFERENCES & WORKFLOW</Text>
        </View>
        <View style={styles.groupedCard}>
          {/* Notifications Toggle */}
          <View style={styles.settingRow}>
            <View style={styles.settingRowLeft}>
              <View style={styles.settingIconBox}>
                <Bell size={18} color={Colors.secondary} />
              </View>
              <View>
                <Text style={styles.settingTitle}>Notifications</Text>
                <Text style={styles.settingSubtitle}>
                  Daily morning summary & reminders
                </Text>
              </View>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={handleToggleNotifications}
              trackColor={{ false: Colors.surfaceDim, true: Colors.primary }}
              thumbColor={Colors.onPrimary}
            />
          </View>

          <View style={styles.rowDivider} />

          {/* Calendar Sync Toggle */}
          <View style={styles.settingRow}>
            <View style={styles.settingRowLeft}>
              <View style={styles.settingIconBox}>
                <RefreshCw size={18} color={Colors.secondary} />
              </View>
              <View>
                <Text style={styles.settingTitle}>Calendar Sync</Text>
                <Text style={styles.settingSubtitle}>
                  Google & Apple Calendar linked
                </Text>
              </View>
            </View>
            <Switch
              value={calendarSyncEnabled}
              onValueChange={handleToggleCalendarSync}
              trackColor={{ false: Colors.surfaceDim, true: Colors.primary }}
              thumbColor={Colors.onPrimary}
            />
          </View>

          <View style={styles.rowDivider} />

          {/* Theme Preferences */}
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() =>
              Alert.alert(
                'Theme Preferences',
                'MyAgenda is currently calibrated to Baby-Pink & Light porcelain.'
              )
            }
            activeOpacity={0.7}
          >
            <View style={styles.settingRowLeft}>
              <View style={styles.settingIconBox}>
                <Palette size={18} color={Colors.secondary} />
              </View>
              <View>
                <Text style={styles.settingTitle}>Theme Preferences</Text>
                <Text style={styles.settingSubtitle}>Baby-Pink · Light Mode</Text>
              </View>
            </View>
            <ChevronRight size={18} color={Colors.outline} />
          </TouchableOpacity>
        </View>

        {/* Application Info & Danger Zone */}
        <View style={styles.groupedCard}>
          <TouchableOpacity
            style={styles.settingRow}
            onPress={() =>
              Alert.alert(
                'About MyAgenda',
                'Version 2.4.0\nEngineered for mindful personal productivity and tactile agency.'
              )
            }
            activeOpacity={0.7}
          >
            <View style={styles.settingRowLeft}>
              <View style={styles.settingIconBox}>
                <Info size={18} color={Colors.secondary} />
              </View>
              <View>
                <Text style={styles.settingTitle}>About MyAgenda</Text>
                <Text style={styles.settingSubtitle}>
                  Version 2.4.0 · Mindful Productivity
                </Text>
              </View>
            </View>
            <ChevronRight size={18} color={Colors.outline} />
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          activeOpacity={0.88}
        >
          <LogOut size={18} color={Colors.primary} />
          <Text style={styles.logoutBtnText}>Log Out</Text>
        </TouchableOpacity>

        {/* Footer Brand Line */}
        <Text style={styles.footerBrand}>DESIGNED FOR MINDFUL AGENCY</Text>
      </ScrollView>

      {/* Edit Profile Modal Sheet */}
      <ModalSheet
        visible={profileModalVisible}
        onClose={() => setProfileModalVisible(false)}
        title="Edit Profile"
      >
        <View style={styles.modalForm}>
          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>FULL NAME</Text>
            <TextInput
              style={styles.modalInput}
              value={nameInput}
              onChangeText={setNameInput}
              placeholder="Full Name"
              placeholderTextColor={Colors.outline}
            />
          </View>

          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>EMAIL ADDRESS</Text>
            <TextInput
              style={styles.modalInput}
              value={emailInput}
              onChangeText={setEmailInput}
              placeholder="Email Address"
              placeholderTextColor={Colors.outline}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.modalActionButtons}>
            <TouchableOpacity
              style={styles.modalCancelBtn}
              onPress={() => setProfileModalVisible(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalSaveBtn}
              onPress={handleSaveProfile}
            >
              <Text style={styles.modalSaveText}>Save Changes</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ModalSheet>

      {/* Change Password Modal Sheet */}
      <ModalSheet
        visible={passwordModalVisible}
        onClose={() => setPasswordModalVisible(false)}
        title="Change Password"
      >
        <View style={styles.modalForm}>
          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>NEW PASSWORD</Text>
            <TextInput
              style={styles.modalInput}
              value={newPasswordInput}
              onChangeText={setNewPasswordInput}
              placeholder="At least 8 characters"
              placeholderTextColor={Colors.outline}
              secureTextEntry
            />
          </View>

          <View style={styles.modalField}>
            <Text style={styles.modalLabel}>CONFIRM NEW PASSWORD</Text>
            <TextInput
              style={styles.modalInput}
              value={confirmNewPasswordInput}
              onChangeText={setConfirmNewPasswordInput}
              placeholder="Re-enter new password"
              placeholderTextColor={Colors.outline}
              secureTextEntry
            />
          </View>

          <View style={styles.modalActionButtons}>
            <TouchableOpacity
              style={styles.modalCancelBtn}
              onPress={() => setPasswordModalVisible(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalSaveBtn}
              onPress={handleSavePassword}
            >
              <Text style={styles.modalSaveText}>Update Password</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ModalSheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  topNav: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Layout.Spacing.margin,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderSubtle,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBubbleText: {
    ...Typography.labelMd,
    color: Colors.onPrimary,
    fontWeight: '700',
  },
  scrollContent: {
    paddingHorizontal: Layout.Spacing.margin,
    paddingBottom: Layout.Spacing.xl * 1.5,
  },
  brandTitleContainer: {
    alignItems: 'center',
    paddingVertical: Layout.Spacing.sm,
  },
  profileCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Layout.BorderRadius.lg,
    padding: Layout.Spacing.lg,
    alignItems: 'center',
    marginBottom: Layout.Spacing.md,
    ...Layout.Shadows.subtle,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: Layout.Spacing.sm,
  },
  avatarLargeText: {
    ...Typography.headlineMd,
    color: Colors.onSecondaryContainer,
    fontWeight: '700',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.surfaceContainerLowest,
  },
  userName: {
    ...Typography.headlineSm,
    color: Colors.onSurface,
  },
  userEmail: {
    ...Typography.bodySm,
    color: Colors.secondary,
    marginTop: 2,
  },
  proSubscriberPill: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: Layout.BorderRadius.full,
    backgroundColor: Colors.surfaceContainer,
    marginTop: Layout.Spacing.sm,
  },
  proSubscriberText: {
    ...Typography.labelCaps,
    color: Colors.onSecondaryContainer,
    letterSpacing: 1.2,
  },
  editProfileBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Layout.BorderRadius.md,
    backgroundColor: Colors.surfaceContainerLow,
    marginTop: Layout.Spacing.md,
  },
  editProfileBtnText: {
    ...Typography.labelMd,
    color: Colors.onSurface,
  },
  insightsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: Layout.BorderRadius.lg,
    padding: Layout.Spacing.md,
    marginBottom: Layout.Spacing.md,
  },
  insightsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  insightIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surfaceContainerHighest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightTitle: {
    ...Typography.labelLg,
    color: Colors.onSurface,
  },
  insightSub: {
    ...Typography.bodySm,
    color: Colors.secondary,
  },
  flowPercentage: {
    ...Typography.headlineSm,
    color: Colors.primary,
    fontWeight: '700',
  },
  sectionHeader: {
    paddingHorizontal: 4,
    marginBottom: 6,
    marginTop: Layout.Spacing.sm,
  },
  groupedCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Layout.BorderRadius.lg,
    overflow: 'hidden',
    marginBottom: Layout.Spacing.md,
    ...Layout.Shadows.subtle,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Layout.Spacing.md,
    paddingVertical: 14,
  },
  settingRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceContainerLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingTitle: {
    ...Typography.bodyMd,
    fontWeight: '600',
    color: Colors.onSurface,
  },
  settingSubtitle: {
    ...Typography.bodySm,
    color: Colors.secondary,
  },
  rowDivider: {
    height: 1,
    backgroundColor: Colors.surfaceContainer,
    marginHorizontal: Layout.Spacing.md,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: Layout.BorderRadius.lg,
    backgroundColor: Colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: Colors.borderSubtle,
    marginTop: Layout.Spacing.xs,
    ...Layout.Shadows.subtle,
  },
  logoutBtnText: {
    ...Typography.headlineSm,
    color: Colors.primary,
    fontWeight: '600',
  },
  footerBrand: {
    ...Typography.labelCaps,
    textAlign: 'center',
    color: Colors.outline,
    marginTop: Layout.Spacing.lg,
    letterSpacing: 1.5,
  },
  // Modal Sheet Form Styles
  modalForm: {
    gap: Layout.Spacing.md,
  },
  modalField: {
    gap: 4,
  },
  modalLabel: {
    ...Typography.labelCaps,
    color: Colors.outline,
  },
  modalInput: {
    backgroundColor: Colors.surfaceContainerLow,
    color: Colors.onSurface,
    ...Typography.bodyMd,
    borderRadius: Layout.BorderRadius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  modalActionButtons: {
    flexDirection: 'row',
    gap: Layout.Spacing.sm,
    marginTop: Layout.Spacing.sm,
  },
  modalCancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: Layout.BorderRadius.md,
    backgroundColor: Colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    ...Typography.labelLg,
    color: Colors.secondary,
  },
  modalSaveBtn: {
    flex: 1,
    height: 46,
    borderRadius: Layout.BorderRadius.md,
    backgroundColor: Colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    ...Layout.Shadows.subtle,
  },
  modalSaveText: {
    ...Typography.labelLg,
    color: Colors.onPrimary,
    fontWeight: '700',
  },
});
