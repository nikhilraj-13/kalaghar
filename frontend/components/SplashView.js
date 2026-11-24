import React from 'react';
import { View, Image, StyleSheet } from 'react-native';

const SPLASH_IMAGE = require('../assets/images/splash.png');

export function SplashView() {
  return (
    <View style={styles.container}>
      <Image
        source={SPLASH_IMAGE}
        style={styles.image}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FBF6EE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
