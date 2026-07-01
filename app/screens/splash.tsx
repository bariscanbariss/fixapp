import { useNavigation, StackActions } from '@react-navigation/native';
import React, { useEffect, useRef } from 'react';
import { StatusBar, StyleSheet, Animated, ImageBackground, Dimensions } from 'react-native';
import BangooLogo from '../../bangooui/bangoo_logo.svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const Splash = () => {
  const navigation = useNavigation();

  // Animation values
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade in animation
    Animated.timing(opacity, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    // Smooth breathing animation for logo
    const createBreathingAnimation = (animValue: Animated.Value) => {
      return Animated.loop(
        Animated.sequence([
          Animated.timing(animValue, {
            toValue: 1.08,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(animValue, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      );
    };

    // Start animation
    createBreathingAnimation(scale).start();

    // Navigate after delay
    setTimeout(() => {
      navigation.dispatch(StackActions.replace('Main'));
    }, 2500);
  }, [navigation, scale, opacity]);

  // Logo size - 3x larger
  const logoWidth = SCREEN_WIDTH * 0.85;
  const logoHeight = logoWidth * 0.9;

  return (
    <>
      <StatusBar
        barStyle="light-content"
        translucent={true}
        backgroundColor="transparent"
      />
      <ImageBackground
        source={require('../../assets/images/bango-splash-bg.png')}
        style={styles.container}
        resizeMode="cover"
      >
        <Animated.View style={{ transform: [{ scale }], opacity }}>
          <BangooLogo width={logoWidth} height={logoHeight} />
        </Animated.View>
      </ImageBackground>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#9865e8',
  },
});

export default Splash;
