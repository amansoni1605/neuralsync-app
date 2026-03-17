import React, { useEffect, useRef, useState } from 'react'
import { View, Text, StyleSheet, Animated, ScrollView } from 'react-native'

const FACTS = [
  { icon: '🧠', label: 'IQ Equivalent', value: '142', unit: 'pts', color: '#818cf8', desc: 'Top 2% cognitive profile detected' },
  { icon: '⚡', label: 'Sync Speed', value: '99.8', unit: '%', color: '#22d3ee', desc: 'Near-perfect neural handshake' },
  { icon: '🔥', label: 'Energy Index', value: '97.3', unit: '%', color: '#f59e0b', desc: 'Exceptional device resonance' },
  { icon: '🛡️', label: 'Security Score', value: '100', unit: '%', color: '#4ade80', desc: 'Quantum-grade encryption active' },
  { icon: '🌐', label: 'Network Rank', value: 'S+', unit: '', color: '#f472b6', desc: 'Elite tier connection established' },
  { icon: '✦', label: 'Neural Match', value: '98.4', unit: '%', color: '#a78bfa', desc: 'Rare cognitive signature identified' },
]

const MESSAGES = ['🎉 Outstanding Results!', '🚀 You\'re Extraordinary!', '⭐ Elite Profile Detected!', '🏆 Top-Tier Performance!']

export default function ReadyScreen() {
  const [msgIndex, setMsgIndex] = useState(0)
  const [visibleFacts, setVisibleFacts] = useState(0)
  const fadeAnim = useRef(new Animated.Value(0)).current
  const floatAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start()
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: -5, duration: 1800, useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 1800, useNativeDriver: true }),
      ])
    ).start()
    FACTS.forEach((_, i) => setTimeout(() => setVisibleFacts(i + 1), 600 + i * 350))
    const id = setInterval(() => setMsgIndex(m => (m + 1) % MESSAGES.length), 2500)
    return () => clearInterval(id)
  }, [])

  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <Animated.View style={[s.card, { opacity: fadeAnim }]}>
        <View style={s.topBar}>
          <Text style={s.brand}>✦ NeuralSync AI</Text>
          <Text style={s.active}>● ACTIVE</Text>
        </View>

        {/* Celebration */}
        <View style={s.celebBox}>
          <Animated.Text style={[s.celebEmoji, { transform: [{ translateY: floatAnim }] }]}>🎊</Animated.Text>
          <Text style={s.celebTitle} key={msgIndex}>{MESSAGES[msgIndex]}</Text>
          <Text style={s.celebSub}>Your device has been fully optimized</Text>
          <View style={s.celebBadge}><Text style={s.celebBadgeText}>NEURAL RANK: S+</Text></View>
        </View>

        {/* Stats grid */}
        <View style={s.factsGrid}>
          {FACTS.map((f, i) => (
            <Animated.View
              key={i}
              style={[
                s.factCard,
                { borderColor: i < visibleFacts ? f.color + '44' : '#0f0f2a', opacity: i < visibleFacts ? 1 : 0 },
              ]}
            >
              <Text style={{ fontSize: 20, marginBottom: 4 }}>{f.icon}</Text>
              <Text style={[s.factValue, { color: f.color }]}>{f.value}<Text style={s.factUnit}>{f.unit}</Text></Text>
              <Text style={s.factLabel}>{f.label}</Text>
              {i < visibleFacts && <Text style={[s.factDesc, { color: f.color + 'aa' }]}>{f.desc}</Text>}
            </Animated.View>
          ))}
        </View>

        <Text style={s.footer}>Quantum-encrypted · All systems nominal</Text>
      </Animated.View>
    </ScrollView>
  )
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#030308' },
  content: { alignItems: 'center', padding: 16, paddingBottom: 40 },
  card: { width: '100%', maxWidth: 380, backgroundColor: 'rgba(10,10,22,0.97)', borderWidth: 1, borderColor: '#1e1b4b', borderRadius: 24, padding: 24 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  brand: { fontSize: 12, color: '#6366f1', fontWeight: '700', letterSpacing: 1 },
  active: { fontSize: 10, color: '#4ade80', fontWeight: '700', letterSpacing: 1 },
  celebBox: { alignItems: 'center', marginBottom: 20, padding: 20, backgroundColor: '#0d0d2a', borderRadius: 16, borderWidth: 1, borderColor: '#312e81' },
  celebEmoji: { fontSize: 44, marginBottom: 10 },
  celebTitle: { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 6, textAlign: 'center' },
  celebSub: { fontSize: 12, color: '#6b7280', marginBottom: 12 },
  celebBadge: { backgroundColor: '#4338ca', paddingHorizontal: 16, paddingVertical: 4, borderRadius: 20 },
  celebBadgeText: { color: '#fff', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  factsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  factCard: { width: '30%', flex: 1, minWidth: '30%', backgroundColor: '#060612', borderWidth: 1, borderRadius: 12, padding: 10, alignItems: 'center' },
  factValue: { fontSize: 20, fontWeight: '800', lineHeight: 24 },
  factUnit: { fontSize: 10 },
  factLabel: { fontSize: 9, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 2, textAlign: 'center' },
  factDesc: { fontSize: 9, marginTop: 4, lineHeight: 13, textAlign: 'center' },
  footer: { fontSize: 10, color: '#1f2937', textAlign: 'center' },
})
