import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Toast from 'react-native-toast-message';
import { z } from 'zod';
import {
  authCardEnter,
  authFooterEnter,
} from '@/components/auth/authAnimations';
import { AuthBrandHeader } from '@/components/auth/AuthBrandHeader';
import { AuthErrorBanner } from '@/components/auth/AuthErrorBanner';
import { AuthGlassCard } from '@/components/auth/AuthGlassCard';
import { AuthPasswordInput } from '@/components/auth/AuthPasswordInput';
import { AuthScreenShell } from '@/components/auth/AuthScreenShell';
import { useAuthScrollOnFocus } from '@/components/auth/AuthScrollContext';
import { authFormStyles as styles } from '@/components/auth/authFormStyles';
import { Button } from '@/components/ui/Button';
import { SPACING } from '@/constants/theme';
import { changePinRequest } from '@/services/auth.service';
import { getApiErrorMessage } from '@/utils/getApiErrorMessage';

const schema = z
  .object({
    currentPin: z.string().regex(/^\d{6}$/, 'Enter your current 6-digit PIN'),
    newPin: z.string().regex(/^\d{6}$/, 'Enter a 6-digit PIN'),
    confirmPin: z.string().regex(/^\d{6}$/, 'Enter a 6-digit PIN'),
  })
  .refine((data) => data.newPin === data.confirmPin, {
    message: 'PINs do not match',
    path: ['confirmPin'],
  });

type Form = z.infer<typeof schema>;

export default function ChangePinScreen() {
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);

  const { control, handleSubmit, formState } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: {
      currentPin: '',
      newPin: '',
      confirmPin: '',
    },
  });

  const scrollForNew = useAuthScrollOnFocus(140);
  const scrollForConfirm = useAuthScrollOnFocus(220);

  const onSubmit = handleSubmit(async (values) => {
    setErr(null);
    try {
      await changePinRequest({
        currentPin: values.currentPin,
        newPin: values.newPin,
      });
      Toast.show({ type: 'success', text1: 'PIN changed' });
      router.back();
    } catch (e: unknown) {
      setErr(getApiErrorMessage(e, 'Could not change PIN'));
    }
  });

  return (
    <AuthScreenShell centered>
      <AuthBrandHeader subtitle="Change your PIN" />

      {err ? <AuthErrorBanner message={err} /> : null}

      <Animated.View entering={authCardEnter}>
        <AuthGlassCard>
          <View style={{ marginTop: -SPACING.sm }}>
            <Controller
              control={control}
              name="currentPin"
              render={({ field, fieldState }) => (
                <AuthPasswordInput
                  label="Current PIN"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  placeholder="Your current 6-digit PIN"
                  keyboardType="number-pad"
                  maxLength={6}
                  autoComplete="password"
                  textContentType="password"
                  error={fieldState.error?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="newPin"
              render={({ field, fieldState }) => (
                <AuthPasswordInput
                  label="New PIN"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  onFocus={scrollForNew}
                  placeholder="New 6-digit PIN"
                  keyboardType="number-pad"
                  maxLength={6}
                  autoComplete="password-new"
                  textContentType="newPassword"
                  error={fieldState.error?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="confirmPin"
              render={({ field, fieldState }) => (
                <AuthPasswordInput
                  label="Confirm new PIN"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  onFocus={scrollForConfirm}
                  placeholder="Re-enter new 6-digit PIN"
                  keyboardType="number-pad"
                  maxLength={6}
                  autoComplete="password-new"
                  textContentType="newPassword"
                  error={fieldState.error?.message}
                />
              )}
            />

            <View style={{ marginTop: 8 }}>
              <Button
                title="Change PIN"
                onPress={onSubmit}
                loading={formState.isSubmitting}
              />
            </View>
          </View>
        </AuthGlassCard>
      </Animated.View>

      <Animated.View entering={authFooterEnter}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.footerLink}>Cancel</Text>
        </Pressable>
      </Animated.View>
    </AuthScreenShell>
  );
}
