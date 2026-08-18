import { Ionicons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';
import { authFormStyles as styles } from '@/components/auth/authFormStyles';
import { colors } from '@/constants/colors';
import { RADIUS } from '@/constants/theme';

type Props = Pick<
  TextInputProps,
  'onFocus' | 'onSubmitEditing' | 'returnKeyType' | 'autoFocus'
> & {
  value: string;
  onChangeText: (text: string) => void;
  onBlur?: () => void;
  error?: string;
  label: string;
  length?: number;
};

/**
 * Segmented PIN entry: `length` boxes driven by a single hidden number-pad
 * input. Digits are masked with a dot and can be revealed with the eye toggle.
 * Autofill is intentionally disabled — the iOS password/OTP overlay fights the
 * segmented boxes.
 */
export function PinBoxInput({
  value,
  onChangeText,
  onBlur,
  onFocus,
  error,
  label,
  length = 6,
  autoFocus,
  onSubmitEditing,
  returnKeyType,
}: Props) {
  const inputRef = useRef<TextInput>(null);
  const [focused, setFocused] = useState(false);
  const [reveal, setReveal] = useState(false);

  const handleChange = (text: string) => {
    onChangeText(text.replace(/\D/g, '').slice(0, length));
  };

  const focus = () => inputRef.current?.focus();

  return (
    <>
      <Text style={styles.label}>{label}</Text>
      <View style={local.wrap}>
        <Pressable
          onPress={focus}
          style={local.boxes}
          accessibilityRole="none">
          {Array.from({ length }).map((_, i) => {
            const char = value[i];
            const filled = i < value.length;
            const isCaret = focused && i === value.length;
            return (
              <View
                key={i}
                style={[
                  local.box,
                  (isCaret || filled) && local.boxActive,
                  error ? local.boxError : null,
                ]}>
                <Text style={local.boxChar}>
                  {char ? (reveal ? char : '•') : ''}
                </Text>
              </View>
            );
          })}
        </Pressable>

        <Pressable
          onPress={() => setReveal((v) => !v)}
          hitSlop={10}
          style={local.eyeBtn}
          accessibilityRole="button"
          accessibilityLabel={reveal ? 'Hide PIN' : 'Show PIN'}>
          <Ionicons
            name={reveal ? 'eye-off-outline' : 'eye-outline'}
            size={22}
            color={colors.mediumGray}
          />
        </Pressable>

        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={handleChange}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
          style={local.hidden}
          keyboardType="number-pad"
          maxLength={length}
          caretHidden
          autoFocus={autoFocus}
          onSubmitEditing={onSubmitEditing}
          returnKeyType={returnKeyType}
          autoComplete="off"
          textContentType="none"
          importantForAutofill="no"
          accessibilityLabel={label}
        />
      </View>
      {error ? <Text style={styles.fieldErr}>{error}</Text> : null}
    </>
  );
}

const local = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  boxes: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  box: {
    flex: 1,
    maxWidth: 48,
    aspectRatio: 1,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.12)',
    borderRadius: RADIUS.md,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: {
    borderColor: colors.primary,
  },
  boxError: {
    borderColor: colors.error,
  },
  boxChar: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.darkGray,
  },
  eyeBtn: {
    paddingLeft: 4,
    paddingVertical: 12,
  },
  hidden: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    opacity: 0,
    // Touch-transparent: the boxes Pressable focuses the input programmatically,
    // so the input must not intercept taps meant for the eye toggle.
    pointerEvents: 'none',
  },
});
