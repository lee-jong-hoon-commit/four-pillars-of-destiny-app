import { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";

interface PillarView {
  label: string;
  hanja: string;
}

interface BasicSajuResponse {
  pillars: {
    year: PillarView;
    month: PillarView;
    day: PillarView;
    hour: PillarView | null;
  };
  interpretation: string;
}

const API_BASE = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:4000";

export default function App() {
  const [year, setYear] = useState("1990");
  const [month, setMonth] = useState("1");
  const [day, setDay] = useState("1");
  const [hour, setHour] = useState("12");
  const [minute, setMinute] = useState("0");
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<BasicSajuResponse | null>(null);

  async function handleSubmit() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`${API_BASE}/saju/basic`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          year: Number(year),
          month: Number(month),
          day: Number(day),
          hour: Number(hour),
          minute: Number(minute),
          timeUnknown,
        }),
      });
      if (!res.ok) throw new Error(`서버 오류 (${res.status})`);
      setResult(await res.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <StatusBar style="light" />
      <Text style={styles.title}>사주풀이</Text>

      <View style={styles.form}>
        <View style={styles.row}>
          <LabeledInput label="년" value={year} onChangeText={setYear} />
          <LabeledInput label="월" value={month} onChangeText={setMonth} />
          <LabeledInput label="일" value={day} onChangeText={setDay} />
        </View>
        <View style={styles.row}>
          <LabeledInput label="시" value={hour} onChangeText={setHour} editable={!timeUnknown} />
          <LabeledInput label="분" value={minute} onChangeText={setMinute} editable={!timeUnknown} />
          <View style={styles.field}>
            <Text style={styles.label}>시간 모름</Text>
            <Switch value={timeUnknown} onValueChange={setTimeUnknown} />
          </View>
        </View>
        <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>사주풀이 보기</Text>}
        </TouchableOpacity>
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      {result && (
        <>
          <View style={styles.pillars}>
            {(["year", "month", "day", "hour"] as const).map((key) => {
              const pillar = result.pillars[key];
              return (
                <View style={styles.pillarCard} key={key}>
                  <Text style={styles.pillarName}>
                    {key === "year" ? "년주" : key === "month" ? "월주" : key === "day" ? "일주" : "시주"}
                  </Text>
                  <Text style={styles.pillarLabel}>{pillar ? pillar.label : "모름"}</Text>
                  <Text style={styles.pillarHanja}>{pillar ? pillar.hanja : "-"}</Text>
                </View>
              );
            })}
          </View>
          <View style={styles.interpretation}>
            <Text style={styles.interpretationText}>{result.interpretation}</Text>
          </View>
        </>
      )}
    </ScrollView>
  );
}

function LabeledInput({
  label,
  value,
  onChangeText,
  editable = true,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  editable?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        keyboardType="number-pad"
        editable={editable}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0f0f12" },
  content: { padding: 20, paddingTop: 60, paddingBottom: 60 },
  title: { fontSize: 24, color: "#f2f2f5", marginBottom: 20, fontWeight: "600" },
  form: { backgroundColor: "#1a1a1f", borderRadius: 12, padding: 16, gap: 10 },
  row: { flexDirection: "row", gap: 8 },
  field: { flex: 1, gap: 4 },
  label: { fontSize: 12, color: "#b3b3bb" },
  input: {
    backgroundColor: "#0f0f12",
    borderWidth: 1,
    borderColor: "#33333b",
    borderRadius: 8,
    padding: 10,
    color: "#f2f2f5",
  },
  button: {
    marginTop: 8,
    backgroundColor: "#6d5bff",
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
  },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  error: { color: "#ff8080", marginTop: 10 },
  pillars: { flexDirection: "row", gap: 8, marginTop: 20 },
  pillarCard: { flex: 1, backgroundColor: "#1a1a1f", borderRadius: 10, padding: 10, alignItems: "center" },
  pillarName: { fontSize: 11, color: "#b3b3bb" },
  pillarLabel: { fontSize: 18, color: "#f2f2f5", marginVertical: 4 },
  pillarHanja: { fontSize: 12, color: "#8a8a94" },
  interpretation: { backgroundColor: "#1a1a1f", borderRadius: 12, padding: 16, marginTop: 16 },
  interpretationText: { color: "#f2f2f5", lineHeight: 22 },
});
