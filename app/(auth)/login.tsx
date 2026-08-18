import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Pressable, Text } from 'react-native';
import Animated from 'react-native-reanimated';
import { z } from 'zod';
import { authFooterEnter } from '@/components/auth/authAnimations';
import { AuthBrandHeader } from '@/components/auth/AuthBrandHeader';
import { AuthErrorBanner } from '@/components/auth/AuthErrorBanner';
import { AuthPhonePasswordForm } from '@/components/auth/AuthPhonePasswordForm';
import { AuthScreenShell } from '@/components/auth/AuthScreenShell';
import { authFormStyles as styles } from '@/components/auth/authFormStyles';
import { useAuthStore } from '@/store/authStore';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';
import {
  isValidIndianPhone,
  normalizeIndianPhone,
} from '@/utils/validateIndianPhone';

const schema = z.object({
  phone: z
    .string()
    .min(10, 'Enter a valid mobile number')
    .refine(isValidIndianPhone, 'Enter a valid 10-digit Indian mobile'),
  password: z.string().regex(/^\d{6}$/, 'Enter your 6-digit PIN'),
});

type Form = z.infer<typeof schema>;

export default function LoginScreen() {
  const router = useRouter();
  const { phone } = useLocalSearchParams<{ phone?: string }>();
  const login = useAuthStore((s) => s.login);
  const [err, setErr] = useState<string | null>(null);

  const { control, handleSubmit, formState } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: {
      phone: typeof phone === 'string' ? phone : '',
      password: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setErr(null);
    try {
      await login(normalizeIndianPhone(values.phone), values.password);
      router.replace('/(tabs)/home');
    } catch (e: unknown) {
      setErr(getApiErrorMessage(e, 'Login failed'));
    }
  });

  return (
    <AuthScreenShell centered>
      <AuthBrandHeader />

      {err ? <AuthErrorBanner message={err} /> : null}

      <AuthPhonePasswordForm
        control={control}
        phoneName="phone"
        passwordName="password"
        submitLabel="Sign in"
        onSubmit={onSubmit}
        loading={formState.isSubmitting}
      />

      <Animated.View entering={authFooterEnter}>
        <Pressable onPress={() => router.push('/(auth)/forgot-password')}>
          <Text style={styles.footerLink}>Forgot password?</Text>
        </Pressable>

        <Text style={styles.footerMuted}>New dealer?</Text>
        <Pressable onPress={() => router.push('/(auth)/sign-up')}>
          <Text style={styles.footerLink}>Create an account</Text>
        </Pressable>
      </Animated.View>
    </AuthScreenShell>
  );
}
