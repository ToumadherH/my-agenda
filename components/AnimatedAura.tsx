import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

export const AnimatedAura: React.FC = () => {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Gentle scale pulse
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.06,
          duration: 3500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 3500,
          useNativeDriver: true,
        }),
      ])
    );

    // Continuous slow orbit rotation
    const rotate = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 24000,
        useNativeDriver: true,
      })
    );

    pulse.start();
    rotate.start();

    return () => {
      pulse.stop();
      rotate.stop();
    };
  }, [pulseAnim, rotateAnim]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      {/* Background Soft Glow Aura */}
      <View style={styles.glow} />

      {/* Orbit ring rotating */}
      <Animated.View style={[styles.orbitContainer, { transform: [{ rotate: spin }] }]}>
        <Svg width="200" height="200" viewBox="0 0 200 200" fill="none">
          <Circle
            cx="100"
            cy="100"
            r="82"
            stroke="#E8A1B5"
            strokeDasharray="4 8"
            strokeWidth="1"
            opacity={0.4}
          />
          <Circle cx="100" cy="18" r="3" fill="#E8A1B5" opacity={0.6} />
          <Circle cx="155" cy="145" r="2.5" fill="#E8A1B5" opacity={0.5} />
          <Circle cx="45" cy="130" r="2" fill="#E8A1B5" opacity={0.5} />
        </Svg>
      </Animated.View>

      {/* Pulsing Organic Soft Pebble */}
      <Animated.View style={[styles.pebbleContainer, { transform: [{ scale: pulseAnim }] }]}>
        <Svg width="200" height="200" viewBox="0 0 200 200" fill="none">
          <Defs>
            <LinearGradient id="softPinkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#F8E1E8" stopOpacity={0.9} />
              <Stop offset="100%" stopColor="#E8A1B5" stopOpacity={0.5} />
            </LinearGradient>
          </Defs>
          <Path
            d="M100 25 C145 20, 180 55, 175 100 C170 148, 138 178, 95 175 C52 172, 22 140, 25 95 C28 48, 55 30, 100 25 Z"
            fill="url(#softPinkGrad)"
          />
        </Svg>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginVertical: 12,
  },
  glow: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#F8E1E8',
    opacity: 0.6,
  },
  orbitContainer: {
    position: 'absolute',
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pebbleContainer: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default AnimatedAura;
