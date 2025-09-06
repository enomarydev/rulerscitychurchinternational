import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { router } from 'expo-router';

const { width, height } = Dimensions.get('window');

const SplashScreen = () => {
  const handleSignUp = () => {
    // Navigate to sign up screen
    router.push('/auth/signup');
  };

  const handleLogin = () => {
    // Navigate to login screen
    router.push('/auth/login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      {/* Logo Section */}
      <View style={styles.logoSection}>
        <View style={styles.logoContainer}>
          <View style={styles.logoIconContainer}>
            <View style={styles.logoIconBackground}>
              <LinearGradient
                colors={['#7C3AED', '#8B5CF6']}
                style={styles.logoIcon}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              />
            </View>
          </View>
          <View style={styles.logoTextContainer}>
            <Text style={styles.logoText}>Silent </Text>
            <Text style={styles.logoTextSecond}>Moon</Text>
          </View>
        </View>
      </View>

      {/* Illustration Section */}
      <View style={styles.illustrationSection}>
        <View style={styles.illustrationContainer}>
          {/* Background decorative elements */}
          <View style={styles.backgroundElements}>
            {/* Floor lamp */}
            <View style={styles.lamp}>
              <View style={styles.lampBase} />
              <View style={styles.lampPole} />
              <View style={styles.lampShade} />
            </View>

            {/* Plant pot */}
            <View style={styles.plantContainer}>
              <View style={styles.pot} />
              <View style={styles.plantLeaf1} />
              <View style={styles.plantLeaf2} />
              <View style={styles.plantLeaf3} />
            </View>

            {/* Side shelf */}
            <View style={styles.shelf}>
              <View style={styles.shelfTop} />
              <View style={styles.shelfMiddle} />
              <View style={styles.shelfBottom} />
              <View style={styles.shelfItem1} />
              <View style={styles.shelfItem2} />
            </View>
          </View>

          {/* Main chair and person illustration */}
          <View style={styles.mainIllustration}>
            {/* Chair */}
            <View style={styles.chairContainer}>
              <LinearGradient
                colors={['#6366F1', '#8B5CF6']}
                style={styles.chairSeat}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              />
              <View style={styles.chairBack} />
              <View style={styles.chairLegLeft} />
              <View style={styles.chairLegRight} />
            </View>

            {/* Person */}
            <View style={styles.person}>
              <View style={styles.personHead} />
              <View style={styles.personHair} />
              <View style={styles.personBody} />
              <View style={styles.personArmLeft} />
              <View style={styles.personArmRight} />
              <View style={styles.personLegLeft} />
              <View style={styles.personLegRight} />
              <View style={styles.device} />
            </View>
          </View>
        </View>
      </View>

      {/* Content Section */}
      <View style={styles.contentSection}>
        <Text style={styles.mainHeading}>We are what we do</Text>
        <Text style={styles.description}>
          Thousand of people are using silent moon{'\n'}for smalls meditation
        </Text>
      </View>

      {/* Action Section */}
      <View style={styles.actionSection}>
        <TouchableOpacity style={styles.signUpButton} onPress={handleSignUp}>
          <LinearGradient
            colors={['#8B5CF6', '#7C3AED']}
            style={styles.signUpButtonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.signUpButtonText}>SIGN UP</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.loginSection}>
          <Text style={styles.loginText}>ALREADY HAVE AN ACCOUNT? </Text>
          <TouchableOpacity onPress={handleLogin}>
            <Text style={styles.loginLink}>LOG IN</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  logoSection: {
    paddingTop: 50,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoIconContainer: {
    marginRight: 8,
  },
  logoIconBackground: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoIcon: {
    width: 24,
    height: 24,
    borderRadius: 6,
    transform: [{ rotate: '45deg' }],
  },
  logoTextContainer: {
    flexDirection: 'row',
  },
  logoText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1F2937',
  },
  logoTextSecond: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1F2937',
  },
  illustrationSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 40,
  },
  illustrationContainer: {
    width: width * 0.8,
    height: 280,
    position: 'relative',
  },
  backgroundElements: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  // Lamp styles
  lamp: {
    position: 'absolute',
    left: 20,
    top: 20,
    width: 40,
    height: 120,
  },
  lampBase: {
    position: 'absolute',
    bottom: 0,
    left: '50%',
    marginLeft: -8,
    width: 16,
    height: 8,
    backgroundColor: '#F3E8A0',
    borderRadius: 8,
  },
  lampPole: {
    position: 'absolute',
    bottom: 8,
    left: '50%',
    marginLeft: -1,
    width: 2,
    height: 80,
    backgroundColor: '#F3E8A0',
  },
  lampShade: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 40,
    height: 32,
    backgroundColor: '#F3E8A0',
    borderRadius: 20,
  },
  // Plant styles
  plantContainer: {
    position: 'absolute',
    left: 30,
    bottom: 20,
    width: 50,
    height: 80,
  },
  pot: {
    position: 'absolute',
    bottom: 0,
    left: '50%',
    marginLeft: -15,
    width: 30,
    height: 25,
    backgroundColor: '#F3E8A0',
    borderRadius: 15,
  },
  plantLeaf1: {
    position: 'absolute',
    bottom: 20,
    left: 5,
    width: 20,
    height: 35,
    backgroundColor: '#10B981',
    borderRadius: 20,
    transform: [{ rotate: '-15deg' }],
  },
  plantLeaf2: {
    position: 'absolute',
    bottom: 25,
    left: 15,
    width: 18,
    height: 40,
    backgroundColor: '#059669',
    borderRadius: 18,
  },
  plantLeaf3: {
    position: 'absolute',
    bottom: 20,
    right: 5,
    width: 20,
    height: 35,
    backgroundColor: '#10B981',
    borderRadius: 20,
    transform: [{ rotate: '15deg' }],
  },
  // Shelf styles
  shelf: {
    position: 'absolute',
    right: 20,
    bottom: 40,
    width: 60,
    height: 80,
  },
  shelfTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 60,
    height: 8,
    backgroundColor: '#F3E8A0',
    borderRadius: 4,
  },
  shelfMiddle: {
    position: 'absolute',
    top: 30,
    left: 0,
    width: 60,
    height: 8,
    backgroundColor: '#F3E8A0',
    borderRadius: 4,
  },
  shelfBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 60,
    height: 8,
    backgroundColor: '#F3E8A0',
    borderRadius: 4,
  },
  shelfItem1: {
    position: 'absolute',
    top: 10,
    left: 10,
    width: 12,
    height: 12,
    backgroundColor: '#FED7AA',
    borderRadius: 6,
  },
  shelfItem2: {
    position: 'absolute',
    top: 40,
    right: 10,
    width: 15,
    height: 20,
    backgroundColor: '#FED7AA',
    borderRadius: 8,
  },
  // Main illustration
  mainIllustration: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    transform: [{ translateX: -80 }, { translateY: -70 }],
    width: 160,
    height: 140,
  },
  chairContainer: {
    position: 'absolute',
    bottom: 0,
    left: 20,
    width: 120,
    height: 100,
  },
  chairSeat: {
    width: 120,
    height: 70,
    borderRadius: 25,
    position: 'absolute',
    bottom: 15,
  },
  chairBack: {
    width: 80,
    height: 60,
    backgroundColor: '#6366F1',
    borderRadius: 40,
    position: 'absolute',
    top: 0,
    left: 20,
  },
  chairLegLeft: {
    width: 6,
    height: 15,
    backgroundColor: '#1F2937',
    position: 'absolute',
    bottom: 0,
    left: 20,
  },
  chairLegRight: {
    width: 6,
    height: 15,
    backgroundColor: '#1F2937',
    position: 'absolute',
    bottom: 0,
    right: 20,
  },
  // Person
  person: {
    position: 'absolute',
    top: 10,
    left: 40,
    width: 80,
    height: 90,
  },
  personHead: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FBBF24',
    position: 'absolute',
    top: 0,
    left: 25,
  },
  personHair: {
    width: 35,
    height: 20,
    borderRadius: 18,
    backgroundColor: '#374151',
    position: 'absolute',
    top: -5,
    left: 22,
  },
  personBody: {
    width: 45,
    height: 35,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    position: 'absolute',
    top: 25,
    left: 18,
  },
  personArmLeft: {
    width: 25,
    height: 15,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    position: 'absolute',
    top: 30,
    left: 8,
    transform: [{ rotate: '-10deg' }],
  },
  personArmRight: {
    width: 30,
    height: 15,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    position: 'absolute',
    top: 32,
    right: 5,
    transform: [{ rotate: '20deg' }],
  },
  personLegLeft: {
    width: 20,
    height: 25,
    backgroundColor: '#3B82F6',
    borderRadius: 10,
    position: 'absolute',
    bottom: 0,
    left: 15,
  },
  personLegRight: {
    width: 20,
    height: 25,
    backgroundColor: '#3B82F6',
    borderRadius: 10,
    position: 'absolute',
    bottom: 0,
    right: 15,
  },
  device: {
    width: 18,
    height: 12,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    position: 'absolute',
    top: 38,
    right: 0,
  },
  contentSection: {
    paddingHorizontal: 40,
    alignItems: 'center',
    marginBottom: 50,
  },
  mainHeading: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 36,
  },
  description: {
    fontSize: 16,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 24,
  },
  actionSection: {
    paddingHorizontal: 40,
    paddingBottom: 40,
  },
  signUpButton: {
    marginBottom: 20,
  },
  signUpButtonGradient: {
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  signUpButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 2,
  },
  loginSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    fontSize: 14,
    color: '#9CA3AF',
    fontWeight: '500',
  },
  loginLink: {
    fontSize: 14,
    color: '#8B5CF6',
    fontWeight: '600',
  },
});

export default SplashScreen;
