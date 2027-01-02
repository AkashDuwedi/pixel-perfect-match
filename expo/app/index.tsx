import { Redirect } from "expo-router";
import { useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, type TextInputInstance, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { RegisterMark } from "@/components/RegisterMark";
import { ErrorState } from "@/components/States";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { todayWeekday } from "@/lib/format";
import { readable } from "@/lib/layout";
import { useAppSession } from "@/lib/session";
import { space } from "@/lib/theme";

export default function SignInScreen() {
  const { status, notice, signIn, signOut, retry } = useAppSession();
  const insets = useSafeAreaInsets();
  const passwordRef = useRef<TextInputInstance>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (status === "ready") return <Redirect href="/overview" />;

  const submit = async () => {
    if (busy) return;
    if (!email.trim() || !password) {
      setProblem("Enter your email and password.");
      return;
    }
    setBusy(true);
    setProblem(null);
    const result = await signIn(email, password);
    setBusy(false);
    if (result) setProblem(result);
  };

  const message = problem ?? notice;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingTop: insets.top + space.group,
          paddingBottom: insets.bottom + space.group,
          paddingHorizontal: space.margin,
        }}
      >
        <View style={readable} className="gap-group">
          <View className="gap-item">
            <RegisterMark cells={6} ticked={Math.min(todayWeekday(), 6)} />
            <Text className="text-4xl font-bold text-foreground">Vedaalay</Text>
            <Text className="text-muted-foreground">
              Sign in with the email and password from your school.
            </Text>
          </View>

          {status === "loading" ? (
            <View className="gap-item" accessibilityLabel="Loading your account">
              <View className="min-h-[48px] rounded-control bg-muted" />
              <View className="min-h-[48px] rounded-control bg-muted" />
              <View className="min-h-[48px] rounded-control bg-muted" />
            </View>
          ) : status === "error" ? (
            <View className="gap-item">
              <ErrorState message="Couldn't load your account details." onRetry={retry} />
              <Button variant="ghost" onPress={() => void signOut()}>
                Use a different account
              </Button>
            </View>
          ) : (
            <View className="gap-inset">
              <View className="gap-stack">
                <Text className="text-sm font-semibold">Email</Text>
                <Input
                  value={email}
                  onChangeText={setEmail}
                  placeholder="name@school.com"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  keyboardType="email-address"
                  textContentType="username"
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  accessibilityLabel="Email"
                  className="bg-card"
                />
              </View>
              <View className="gap-stack">
                <Text className="text-sm font-semibold">Password</Text>
                <Input
                  ref={passwordRef}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Your password"
                  secureTextEntry
                  autoCapitalize="none"
                  autoComplete="current-password"
                  textContentType="password"
                  returnKeyType="go"
                  onSubmitEditing={() => void submit()}
                  accessibilityLabel="Password"
                  className="bg-card"
                />
              </View>
              {message ? (
                <Text className="text-sm text-destructive" accessibilityRole="alert">
                  {message}
                </Text>
              ) : null}
              <Button onPress={() => void submit()} disabled={busy} className={busy ? "opacity-60" : undefined}>
                {busy ? "Signing in…" : "Sign in"}
              </Button>
              <Text variant="caption">
                Forgot your password? Ask your school admin to send you a new password link.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
