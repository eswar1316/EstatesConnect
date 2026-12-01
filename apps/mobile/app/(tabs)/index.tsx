import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  PUBLIC_REGISTRATION_ROLES,
  type HealthStatus,
} from "@estatesconnect/shared";

import { isMobileClerkConfigured, mobileEnv } from "@/config/env";
import { mobileApiClient } from "@/services/apiClient";

export default function HomeScreen() {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);

  const checkHealth = async () => {
    setErrorText(null);
    try {
      const data = await mobileApiClient.getHealth();
      setHealth(data);
    } catch (error) {
      setHealth(null);
      setErrorText(
        error instanceof Error ? error.message : "Backend unreachable",
      );
    }
  };

  useEffect(() => {
    void checkHealth();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>EstatesConnect Mobile</Text>
        <Text style={styles.subtitle}>
          Phase 0 Foundation • Android &amp; iOS (Expo Router)
        </Text>
        <Text style={styles.meta}>
          Clerk Auth:{" "}
          {isMobileClerkConfigured()
            ? "Configured"
            : "Awaiting EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY"}
        </Text>
        <Text style={styles.meta}>
          Public roles: {PUBLIC_REGISTRATION_ROLES.join(", ")}
        </Text>
        <Text style={styles.meta}>API: {mobileEnv.apiBaseUrl}</Text>
        <Text style={styles.meta}>
          Backend:{" "}
          {health
            ? `${health.status} (DB: ${health.database})`
            : (errorText ?? "Checking...")}
        </Text>
        <Pressable style={styles.button} onPress={() => void checkHealth()}>
          <Text style={styles.buttonText}>Check Backend Health</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    padding: 20,
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0F172A",
  },
  subtitle: {
    fontSize: 14,
    color: "#475569",
    marginBottom: 8,
  },
  meta: {
    fontSize: 13,
    color: "#334155",
  },
  button: {
    marginTop: 12,
    backgroundColor: "#113F96",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },
});
