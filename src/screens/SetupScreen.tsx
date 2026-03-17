import React, { useRef, useEffect, useState } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  Animated, KeyboardAvoidingView, Platform,
} from 'react-native'

interface Props {
  onStart: (name: string) => void
}

export default function SetupScreen({ onStart }: Props) {
  const [name, setName] = useState('')
  const fadeAnim = useRef(new Animated.Value(0)).current
  const floatAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }).start()
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -6, duration: 1800, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 1800, useNativeDriver: true }),
      ])
    ).start()
  }, [])

  return (
    <KeyboardAvoidingView style={s.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Animated.View style={[s.card, { opacity: fadeAnim }]}>
        {/* Logo */}
        <Animated.View style={[s.logoRow, { transform: [{ translateY: floatAnim }] }]}>
          <View style={s.logoIcon}>
            <Text style={s.logoSymbol}>✦</Text>
          </View>
          <Text style={s.logoText}>NeuralSync<Text style={s.logoSup}>AI</Text></Text>
        </Animated.View>

        <Text style={s.tagline}>Next-gen cognitive device optimizer</Text>
        <View style={s.divider} />

        <Text style={s.label}>DEVICE IDENTIFIER</Text>
        <TextInput
          style={s.input}
          placeholder="Enter device name…"
          placeholderTextColor="#4b5563"
          value={name}
          onChangeText={setName}
          onSubmitEditing={() => name.trim() && onStart(name.trim())}
          autoFocus
        />

        <TouchableOpacity
          style={[s.btn, !name.trim() && { opacity: 0.5 }]}
          onPress={() => name.trim() && onStart(name.trim())}
          disabled={!name.trim()}
        >
          <Text style={s.btnText}>Initialize Sync  →</Text>
        </TouchableOpacity>

        <Text style={s.footer}>v2.4.1 · Quantum Encrypted · P2P Network</Text>
      </Animated.View>
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#030308', alignItems: 'center', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 380, backgroundColor: 'rgba(13,13,26,0.97)', borderWidth: 1, borderColor: '#1a1a3e', borderRadius: 24, padding: 32 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  logoIcon: { width: 36, height: 36, backgroundColor: '#4338ca', borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  logoSymbol: { color: '#fff', fontSize: 18, fontWeight: '700' },
  logoText: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  logoSup: { fontSize: 12, color: '#6366f1' },
  tagline: { fontSize: 12, color: '#4b5563', marginBottom: 20 },
  divider: { height: 1, backgroundColor: '#1f2937', marginBottom: 20 },
  label: { fontSize: 10, color: '#4b5563', letterSpacing: 2, marginBottom: 8, textTransform: 'uppercase' },
  input: { width: '100%', padding: 13, borderRadius: 12, borderWidth: 1, borderColor: '#1f2937', backgroundColor: '#0a0a18', color: '#e2e8f0', fontSize: 14, marginBottom: 12 },
  btn: { width: '100%', padding: 14, backgroundColor: '#4338ca', borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  footer: { fontSize: 10, color: '#374151', textAlign: 'center', marginTop: 16 },
})
