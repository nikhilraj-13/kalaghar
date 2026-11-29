import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Keyboard,
  Platform,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, FONT, STATUS_META } from '../constants/theme';
import { BASE } from '../constants/config';
import { getCraftArt } from '../data/craftArt';

const ScrollToInputContext = createContext(null);

export function Btn({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  textStyle,
}) {
  const isDisabled = disabled || loading;
  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';
  const isInk = variant === 'ink';

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      disabled={isDisabled}
      onPress={onPress}
      style={[
        styles.btn,
        isPrimary && styles.btnPrimary,
        isPrimary && isDisabled && styles.btnPrimaryDisabled,
        variant === 'secondary' && styles.btnSecondary,
        isDanger && styles.btnDanger,
        isInk && styles.btnInk,
        !isPrimary && isDisabled && styles.btnDisabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={isPrimary || isDanger || isInk ? '#FFFFFF' : C.primary}
        />
      ) : (
        <Text
          style={[
            styles.btnText,
            (isPrimary || isDanger || isInk) && styles.btnTextPrimary,
            variant === 'secondary' && styles.btnTextSecondary,
            textStyle,
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

export function Field({
  label,
  rightLabel,
  onPressRightLabel,
  value,
  onChangeText,
  placeholder,
  error,
  multiline = false,
  keyboardType,
  secureTextEntry = false,
  autoCapitalize = 'sentences',
  maxLength,
  style,
}) {
  const [hidden, setHidden] = useState(secureTextEntry);
  const scrollFocused = useContext(ScrollToInputContext);

  return (
    <View style={[styles.fieldWrap, style]}>
      {label || rightLabel ? (
        <View style={styles.labelRow}>
          {label ? <Text style={styles.label}>{label}</Text> : <View />}
          {rightLabel ? (
            onPressRightLabel ? (
              <TouchableOpacity onPress={onPressRightLabel}>
                <Text style={styles.rightLink}>{rightLabel}</Text>
              </TouchableOpacity>
            ) : (
              <Text style={styles.rightCounter}>{rightLabel}</Text>
            )
          ) : null}
        </View>
      ) : null}

      <View
        style={[
          styles.inputBox,
          multiline && styles.inputBoxMultiline,
          error ? styles.inputError : null,
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={C.muted}
          multiline={multiline}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry ? hidden : false}
          autoCapitalize={autoCapitalize}
          maxLength={maxLength}
          onFocus={(e) => {
            scrollFocused?.(e.target);
          }}
          style={[styles.input, multiline && styles.inputMultiline]}
        />
        {secureTextEntry ? (
          <TouchableOpacity
            onPress={() => setHidden((v) => !v)}
            style={styles.eyeBtn}
          >
            <Ionicons
              name={hidden ? 'eye-outline' : 'eye-off-outline'}
              size={18}
              color={C.muted}
            />
          </TouchableOpacity>
        ) : null}
      </View>

      {error ? (
        <View style={styles.fieldErrRow}>
          <Ionicons name="alert-circle-outline" size={14} color={C.error} />
          <Text style={styles.fieldError}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

export function Chip({ label, selected = false, onPress, style }) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        styles.chip,
        selected ? styles.chipSelected : styles.chipUnselected,
        style,
      ]}
    >
      <Text
        style={[
          styles.chipText,
          selected ? styles.chipTextSelected : styles.chipTextUnselected,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export function VerifiedBadge() {
  return (
    <View style={styles.verifiedBadge}>
      <Ionicons name="checkmark-circle" size={14} color={C.sageDeep} />
      <Text style={styles.verifiedText}>Verified handmade</Text>
    </View>
  );
}

export function Art({ category, image: remoteUrl, size = 'md', dimmed = false, style }) {
  const [imgFailed, setImgFailed] = useState(false);
  const { image: fallbackImage, meta } = getCraftArt(category);
  const heights = { sm: 66, md: 138, lg: 280 };
  const fontSizes = { sm: 30, md: 52, lg: 92 };
  const radius = size === 'lg' ? 0 : size === 'sm' ? 12 : 14;

  const isUrl =
    typeof remoteUrl === 'string' &&
    (remoteUrl.startsWith('http') || remoteUrl.startsWith('/uploads/'));
  const hasRemote = isUrl && !imgFailed;
  const resolvedUri =
    hasRemote && remoteUrl.startsWith('/') ? `${BASE}${remoteUrl}` : remoteUrl;
  const source = hasRemote ? { uri: resolvedUri } : fallbackImage;

  return (
    <View
      style={[
        styles.artTile,
        {
          backgroundColor: meta.bg,
          height: heights[size] || 138,
          borderRadius: radius,
        },
        size === 'sm' && { width: 66 },
        style,
      ]}
    >
      {source ? (
        <Image
          source={source}
          style={[styles.artImage, { borderRadius: radius }]}
          resizeMode="cover"
          onError={() => {
            if (hasRemote) setImgFailed(true);
          }}
        />
      ) : (
        <Text style={{ fontSize: fontSizes[size] || 52 }}>{meta.emoji}</Text>
      )}
      {dimmed ? <View style={styles.dimOverlay} /> : null}
    </View>
  );
}

export function Empty({
  icon = '🏺',
  title,
  subtitle,
  actionLabel,
  onAction,
}) {
  return (
    <View style={styles.emptyCard}>
      <View style={styles.emptyVisual}>
        <Text style={styles.emptyIcon}>{icon}</Text>
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle ? <Text style={styles.emptySub}>{subtitle}</Text> : null}
      {actionLabel && onAction ? (
        <Btn
          title={actionLabel}
          onPress={onAction}
          variant="primary"
          style={styles.emptyBtn}
        />
      ) : null}
    </View>
  );
}

export function Spin({ label = 'Loading...' }) {
  return (
    <View style={styles.spinWrap}>
      <ActivityIndicator size="large" color={C.primary} />
      {label ? <Text style={styles.spinText}>{label}</Text> : null}
    </View>
  );
}

export function Err({ message, onRetry }) {
  if (!message) return null;
  return (
    <View style={styles.errBox}>
      <Ionicons name="alert-circle-outline" size={18} color={C.error} />
      <Text style={styles.errText}>{message}</Text>
      {onRetry ? (
        <TouchableOpacity onPress={onRetry} style={styles.errRetryBtn}>
          <Text style={styles.errRetryText}>Retry</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function Status({ status }) {
  const meta = STATUS_META[status] || STATUS_META.Placed;
  return (
    <View
      style={[
        styles.statusPill,
        { backgroundColor: meta.bg, borderColor: meta.border },
      ]}
    >
      <Text style={[styles.statusText, { color: meta.fg }]}>{status}</Text>
    </View>
  );
}

/**
 * Shrinks screen bottom padding by the exact overlap with the soft keyboard and scrolls focused inputs into view.
 */
export function KeyboardScreen({ children, scrollRef, style }) {
  const wrapRef = useRef(null);
  const kbTopRef = useRef(null);
  const [kbPadding, setKbPadding] = useState(0);

  const syncOverlap = useCallback(() => {
    if (Platform.OS === 'web') return;
    if (kbTopRef.current == null || !wrapRef.current?.measureInWindow) {
      setKbPadding(0);
      return;
    }
    wrapRef.current.measureInWindow((_x, y, _w, height) => {
      if (kbTopRef.current == null) return;
      const overlap = Math.max(0, Math.round(y + height - kbTopRef.current));
      setKbPadding((prev) => (Math.abs(prev - overlap) > 2 ? overlap : prev));
    });
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web') return undefined;
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (e) => {
      const screenY = e?.endCoordinates?.screenY;
      if (typeof screenY === 'number') {
        kbTopRef.current = screenY;
        syncOverlap();
      }
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      kbTopRef.current = null;
      setKbPadding(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [syncOverlap]);

  const scrollFocused = useCallback(
    (target) => {
      if (Platform.OS === 'web' || !scrollRef?.current || !target) return;
      requestAnimationFrame(() => {
        const responder =
          scrollRef.current?.getScrollResponder?.() || scrollRef.current;
        if (responder?.scrollResponderScrollNativeHandleToKeyboard) {
          responder.scrollResponderScrollNativeHandleToKeyboard(target, 96, true);
        }
      });
    },
    [scrollRef]
  );

  useEffect(() => {
    if (kbPadding <= 0) return;
    scrollFocused(TextInput.State?.currentlyFocusedInput?.());
  }, [kbPadding, scrollFocused]);

  return (
    <ScrollToInputContext.Provider value={scrollFocused}>
      <View
        ref={wrapRef}
        onLayout={() => {
          if (kbTopRef.current != null) syncOverlap();
        }}
        style={[{ flex: 1, backgroundColor: C.bg }, style, kbPadding > 0 && { paddingBottom: kbPadding }]}
      >
        {children}
      </View>
    </ScrollToInputContext.Provider>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  btnPrimary: {
    backgroundColor: C.primary,
  },
  btnPrimaryDisabled: {
    backgroundColor: C.primaryDisabled,
  },
  btnSecondary: {
    backgroundColor: C.card,
    borderWidth: 1.5,
    borderColor: C.primary,
  },
  btnDanger: {
    backgroundColor: C.error,
  },
  btnInk: {
    backgroundColor: C.ink,
  },
  btnDisabled: {
    opacity: 0.55,
  },
  btnText: {
    fontFamily: FONT.bold,
    fontSize: 15,
    letterSpacing: 0.1,
  },
  btnTextPrimary: {
    color: '#FFFFFF',
  },
  btnTextSecondary: {
    color: C.primary,
  },
  fieldWrap: {
    marginBottom: 14,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    fontFamily: FONT.semibold,
    fontSize: 13,
    color: C.ink,
  },
  rightLink: {
    fontFamily: FONT.semibold,
    fontSize: 12,
    color: C.primary,
  },
  rightCounter: {
    fontFamily: FONT.body,
    fontSize: 12,
    color: C.muted,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.card,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  inputBoxMultiline: {
    alignItems: 'flex-start',
  },
  input: {
    flex: 1,
    paddingVertical: 12,
    fontFamily: FONT.body,
    fontSize: 15,
    color: C.ink,
  },
  inputMultiline: {
    minHeight: 92,
    textAlignVertical: 'top',
  },
  eyeBtn: {
    paddingLeft: 8,
    paddingVertical: 8,
  },
  inputError: {
    borderColor: C.error,
  },
  fieldErrRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 5,
  },
  fieldError: {
    fontFamily: FONT.medium,
    fontSize: 12,
    color: C.error,
    flex: 1,
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderWidth: 1,
    marginRight: 8,
  },
  chipSelected: {
    backgroundColor: C.ink,
    borderColor: C.ink,
  },
  chipUnselected: {
    backgroundColor: C.card,
    borderColor: C.line,
  },
  chipText: {
    fontFamily: FONT.semibold,
    fontSize: 13,
  },
  chipTextSelected: {
    color: '#FFFFFF',
  },
  chipTextUnselected: {
    color: C.ink,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.sageTint,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
    alignSelf: 'flex-start',
  },
  verifiedText: {
    fontFamily: FONT.semibold,
    fontSize: 12,
    color: C.sageDeep,
  },
  artTile: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  artImage: {
    width: '100%',
    height: '100%',
  },
  dimOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(43, 33, 24, 0.35)',
  },
  emptyCard: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 24,
    marginTop: 24,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
  },
  emptyVisual: {
    width: 148,
    height: 148,
    borderRadius: 20,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
    overflow: 'hidden',
  },
  emptyIcon: {
    fontSize: 58,
  },
  emptyTitle: {
    fontFamily: FONT.displayBold,
    fontSize: 22,
    color: C.ink,
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySub: {
    fontFamily: FONT.body,
    fontSize: 14,
    color: C.muted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  emptyBtn: {
    width: '100%',
  },
  spinWrap: {
    flex: 1,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  spinText: {
    fontFamily: FONT.medium,
    marginTop: 10,
    fontSize: 14,
    color: C.muted,
  },
  errBox: {
    backgroundColor: C.primaryTint,
    borderColor: '#F2C1B8',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errText: {
    fontFamily: FONT.medium,
    color: C.error,
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
  errRetryBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: C.card,
  },
  errRetryText: {
    fontFamily: FONT.bold,
    color: C.primary,
    fontSize: 12,
  },
  statusPill: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontFamily: FONT.semibold,
    fontSize: 12,
  },
});
