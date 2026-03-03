import React, { useState, useRef, useEffect } from 'react';
import { View, TouchableOpacity, TextInput, Keyboard, StyleSheet } from 'react-native';
import Text from '@components/common/text';
import Button from '@components/common/button';
import { CommonActions, useNavigation, useRoute } from '@react-navigation/native';
import MaterialIcon from '@react-native-vector-icons/material-design-icons';
import Icon from '@react-native-vector-icons/ant-design';
import { useCustomer } from '@data/customer-context';
import { useFavorites } from '@data/favorites-context';
import { useColors } from '@styles/hooks';

const OTP_LENGTH = 6;

const EnterOTP = () => {
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(120);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigation = useNavigation();
  const route = useRoute();
  const colors = useColors();
  const { register: registerCustomer } = useCustomer();
  const { syncFavoritesWithBackend } = useFavorites();

  const inputRefs = useRef<(TextInput | null)[]>(Array(OTP_LENGTH).fill(null));

  const email = route.params?.email || '';
  const password = route.params?.password || '';
  const firstName = route.params?.firstName || 'User';
  const lastName = route.params?.lastName || 'Name';
  const verificationCode = route.params?.verificationCode || '';
  const source = route.params?.source || 'forgot-password';

  useEffect(() => {
    // Focus first input on mount
    setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 300);

    // Timer countdown
    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleOtpChange = (value: string, index: number) => {
    setError('');

    if (value.length > 1) {
      // If pasted, split and fill all fields
      const values = value.replace(/[^0-9]/g, '').split('').slice(0, OTP_LENGTH);
      const newOtp = [...otp];
      values.forEach((val, i) => {
        if (index + i < OTP_LENGTH) {
          newOtp[index + i] = val;
        }
      });
      setOtp(newOtp);
      const lastIndex = Math.min(index + values.length, OTP_LENGTH - 1);
      inputRefs.current[lastIndex]?.focus();
      return;
    }

    // Only accept numbers
    if (value && !/^[0-9]$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus next input
    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      const newOtp = [...otp];
      newOtp[index - 1] = '';
      setOtp(newOtp);
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async () => {
    const otpCode = otp.join('');

    if (otpCode.length !== OTP_LENGTH) {
      setError('Lütfen 6 haneli doğrulama kodunu eksiksiz giriniz.');
      return;
    }

    try {
      Keyboard.dismiss();
      setLoading(true);

      if (source === 'register') {
        // Verify the code
        if (otpCode === verificationCode) {
          setSuccess(true);

          // Proceed with actual registration
          await registerCustomer(email, password, firstName, lastName);
          await syncFavoritesWithBackend();

          // Short delay to show success state
          await new Promise((resolve) => setTimeout(resolve, 800));

          // Navigate to home
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [
                {
                  name: 'Main',
                  state: {
                    routes: [{ name: 'Home' }],
                  },
                },
              ],
            }),
          );
        } else {
          setError('Doğrulama kodu hatalı. Lütfen tekrar deneyiniz.');
          setOtp(Array(OTP_LENGTH).fill(''));
          inputRefs.current[0]?.focus();
        }
      } else {
        // For forgot password flow
        navigation.navigate('ChangePassword', { email, otp: otpCode });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Doğrulama başarısız oldu. Lütfen tekrar deneyiniz.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = () => {
    setTimer(120);
    setError('');
    setOtp(Array(OTP_LENGTH).fill(''));
    inputRefs.current[0]?.focus();
    // In a real app, this would call the API to resend the code
    console.log('Resending verification code to:', email);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const isComplete = otp.every((d) => d !== '');

  // Mask email for display
  const maskedEmail = email
    ? email.replace(/(.{2})(.*)(@.*)/, (_: string, start: string, middle: string, end: string) => {
        return start + '*'.repeat(Math.min(middle.length, 6)) + end;
      })
    : '';

  return (
    <View className="flex-1 bg-white p-safe">
      {/* Back Button */}
      <View className="px-6 pt-4">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="w-10 h-10 items-center justify-center"
        >
          <MaterialIcon name="arrow-left" size={24} color={colors.content} />
        </TouchableOpacity>
      </View>

      <View className="flex-1 px-6 pt-6">
        {/* Header */}
        <View className="mb-6">
          <Text className="text-3xl font-content-bold text-gray-900 mb-3">
            E-posta Doğrulama
          </Text>
          <Text className="text-base text-gray-500 leading-6">
            <Text style={{ fontWeight: '600', color: '#374151' }}>{maskedEmail}</Text>
            {' '}adresine gönderilen 6 haneli doğrulama kodunu giriniz.
          </Text>
        </View>

        {/* Email Icon */}
        <View style={styles.emailIconContainer}>
          <MaterialIcon name="email-outline" size={40} color="#9865e8" />
        </View>

        {/* Error Message */}
        {error ? (
          <View style={styles.errorBox}>
            <MaterialIcon name="alert-circle-outline" size={18} color="#dc2626" />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Success Message */}
        {success ? (
          <View style={styles.successBox}>
            <MaterialIcon name="check-circle-outline" size={18} color="#16a34a" />
            <Text style={styles.successText}>Doğrulama başarılı! Yönlendiriliyorsunuz...</Text>
          </View>
        ) : null}

        {/* OTP Input - 6 digits */}
        <View style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <View
              key={index}
              style={[
                styles.otpBox,
                digit
                  ? { borderColor: '#9865e8', backgroundColor: '#f3f0ff' }
                  : { borderColor: '#d1d5db', backgroundColor: '#fff' },
                success && { borderColor: '#16a34a', backgroundColor: '#f0fdf4' },
              ]}
            >
              <TextInput
                ref={(ref) => { inputRefs.current[index] = ref; }}
                value={digit}
                onChangeText={(value) => handleOtpChange(value, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                keyboardType="number-pad"
                maxLength={1}
                style={styles.otpInput}
                selectTextOnFocus
                editable={!success}
              />
            </View>
          ))}
        </View>

        {/* Timer & Resend */}
        <View style={styles.timerContainer}>
          {timer > 0 ? (
            <Text style={styles.timerText}>
              Yeni kod gönder{' '}
              <Text style={styles.timerHighlight}>{formatTime(timer)}</Text>
            </Text>
          ) : (
            <TouchableOpacity onPress={handleResend}>
              <Text style={styles.resendText}>Kodu Tekrar Gönder</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Verify Button */}
        <Button
          onPress={handleSubmit}
          loading={loading}
          disabled={!isComplete || success}
          title={
            success
              ? 'Doğrulandı!'
              : loading
                ? 'Doğrulanıyor...'
                : source === 'register'
                  ? 'Doğrula ve Kayıt Ol'
                  : 'Doğrula ve Devam Et'
          }
        />

        {/* Help text */}
        <View style={styles.helpContainer}>
          <MaterialIcon name="information-outline" size={16} color="#9ca3af" />
          <Text style={styles.helpText}>
            Kod gelmedi mi? Spam/gereksiz klasörünüzü kontrol ediniz.
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  emailIconContainer: {
    alignItems: 'center',
    marginBottom: 24,
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#f3f0ff',
    alignSelf: 'center',
    justifyContent: 'center',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    color: '#dc2626',
  },
  successBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  successText: {
    flex: 1,
    fontSize: 13,
    color: '#16a34a',
    fontWeight: '600',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 8,
  },
  otpBox: {
    flex: 1,
    aspectRatio: 1,
    maxWidth: 50,
    maxHeight: 50,
    borderWidth: 2,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpInput: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    textAlign: 'center',
    width: '100%',
    height: '100%',
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  timerText: {
    fontSize: 14,
    color: '#6b7280',
  },
  timerHighlight: {
    color: '#9865e8',
    fontWeight: '700',
  },
  resendText: {
    fontSize: 14,
    color: '#9865e8',
    fontWeight: '700',
  },
  helpContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    gap: 6,
  },
  helpText: {
    fontSize: 12,
    color: '#9ca3af',
  },
});

export default EnterOTP;
